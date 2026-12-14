/**
 * E2E trezor + GDPR audit + denní souhrny událostí (1.20.0,
 * schéma 6). Návrh: navrh-plna-synchronizace-2026-12-14.md.
 *
 * Trezor: server drží jen ciphertext. Master klíč je uložený
 * zabalený (wrapped) samostatnou frází trezoru a recovery
 * kódem; frázi ani master klíč server nikdy neuvidí a bez nich
 * trezor neobnoví nikdo — ani administrátor. Server validuje
 * jen tvar, velikost a počet; payload (ciphertext, zabalené
 * klíče, párovací zprávy) se nikdy neloguje.
 *
 * Limity (rozhodnutí 14. 12. 2026): nejvýš 200 aktivních
 * záznamů, záznam nejvýš ~512 kB ciphertextu (dekódovaně),
 * celkem nejvýš 8 MB ciphertextu na účet.
 */
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { isValidDeviceId } from "./sync.mjs";

export const VAULT_LIMITS = {
  maxRecords: 200,
  // Tombstony se do limitu aktivních nepočítají, ale celkový
  // počet řádků stropujeme proti zneužití úložiště.
  maxRows: 400,
  maxCiphertextBytes: 512 * 1024,
  maxTotalBytes: 8 * 1024 * 1024,
  maxWrappedKeyChars: 8192,
  maxKdfParamsChars: 4096,
  maxPairingPayloadBytes: 12 * 1024,
  pairingDefaultTtlMinutes: 5,
  pairingMaxTtlMinutes: 15,
};

const RECORD_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const RECORD_TYPE_RE = /^[a-z][a-z0-9_-]{0,63}$/;

/**
 * Tabulky schématu 6 (idempotentní): vault_meta, vault_records
 * (tombstony deleted_at, ciphertext se při smazání maže),
 * vault_pairing (jednorázové zprávy s expirací), gdpr_audit
 * (bez obsahu, pseudonymní otisk subjektu, retence 3 roky),
 * event_daily_summaries (agregace events po 90 dnech) a
 * tickets.resolved_at (retence 12 měsíců po vyřízení; staré
 * vyřízené tickety dostanou resolved_at = created_at, přesnější
 * čas zpětně neznáme).
 */
export function createVaultTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS vault_meta (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      wrapped_key_passphrase TEXT NOT NULL,
      wrapped_key_recovery TEXT,
      kdf_params TEXT NOT NULL,
      vault_schema_version INTEGER NOT NULL,
      version INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS vault_records (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      record_id TEXT NOT NULL,
      record_type TEXT NOT NULL,
      ciphertext TEXT NOT NULL DEFAULT '',
      iv TEXT NOT NULL DEFAULT '',
      version INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL,
      deleted_at TEXT,
      PRIMARY KEY (user_id, record_id)
    );
    CREATE INDEX IF NOT EXISTS idx_vault_records_user ON vault_records(user_id);
    CREATE TABLE IF NOT EXISTS vault_pairing (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      payload TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      claimed_at TEXT,
      created_by TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_vault_pairing_user ON vault_pairing(user_id);
    CREATE TABLE IF NOT EXISTS gdpr_audit (
      id TEXT PRIMARY KEY,
      subject_ref TEXT NOT NULL,
      action TEXT NOT NULL,
      detail TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_gdpr_audit_created ON gdpr_audit(created_at);
    CREATE TABLE IF NOT EXISTS event_daily_summaries (
      day TEXT NOT NULL,
      type TEXT NOT NULL,
      scenario_id TEXT NOT NULL DEFAULT '',
      app_version TEXT NOT NULL DEFAULT '',
      source_referrer TEXT NOT NULL DEFAULT '',
      utm_source TEXT NOT NULL DEFAULT '',
      count INTEGER NOT NULL,
      PRIMARY KEY (day, type, scenario_id, app_version, source_referrer, utm_source)
    );
  `);
  const hasTickets = db
    .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'tickets'")
    .get();
  if (hasTickets) {
    try {
      db.exec("ALTER TABLE tickets ADD COLUMN resolved_at TEXT");
    } catch {
      // Sloupec už existuje — migrace proběhla dřív.
    }
    db.exec(
      "UPDATE tickets SET resolved_at = created_at WHERE status = 'resolved' AND resolved_at IS NULL",
    );
  }
}

/** Smaže celý trezor uživatele; vrací počty (pro audit bez obsahu). */
export function deleteVaultData(db, userId) {
  const counts = { records: 0, pairing: 0, meta: 0 };
  for (const [key, table] of [
    ["records", "vault_records"],
    ["pairing", "vault_pairing"],
    ["meta", "vault_meta"],
  ]) {
    try {
      counts[key] = Number(
        db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId).changes,
      );
    } catch {
      counts[key] = 0; // Tabulka v izolovaném testu chybí.
    }
  }
  return counts;
}

// ── Validace tvaru (server obsah číst neumí) ─────────────────────

/** Base64 (standardní i url-safe) -> počet dekódovaných bajtů, nebo -1. */
export function base64DecodedBytes(value) {
  if (typeof value !== "string" || value.length === 0) return -1;
  if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(value)) return -1;
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  if (normalized.length % 4 === 1) return -1;
  try {
    const buf = Buffer.from(normalized, "base64");
    // Zpětné zakódování musí sedět (bez paddingu), jinak vstup
    // obsahoval znaky, které dekodér tiše zahodil.
    const roundtrip = buf.toString("base64").replace(/=+$/, "");
    if (roundtrip !== normalized.replace(/=+$/, "")) return -1;
    return buf.length;
  } catch {
    return -1;
  }
}

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/** Validace PUT /api/vault/meta. Vrací chybu, nebo null. */
export function validateVaultMeta(body) {
  if (!isPlainObject(body)) return "Tělo požadavku musí být JSON objekt.";
  if (!isValidDeviceId(body.deviceId)) return "Neplatné id zařízení.";
  if (!Number.isInteger(body.baseVersion) || body.baseVersion < 0) {
    return "baseVersion musí být celé číslo >= 0.";
  }
  if (!Number.isInteger(body.vaultSchemaVersion) || body.vaultSchemaVersion < 1 || body.vaultSchemaVersion > 100) {
    return "Neplatná verze schématu trezoru.";
  }
  const wrapped = base64DecodedBytes(body.wrappedKeyPassphrase);
  if (wrapped <= 0 || body.wrappedKeyPassphrase.length > VAULT_LIMITS.maxWrappedKeyChars) {
    return "wrappedKeyPassphrase musí být base64 ciphertext zabaleného klíče.";
  }
  if (body.wrappedKeyRecovery !== undefined && body.wrappedKeyRecovery !== null) {
    const rec = base64DecodedBytes(body.wrappedKeyRecovery);
    if (rec <= 0 || body.wrappedKeyRecovery.length > VAULT_LIMITS.maxWrappedKeyChars) {
      return "wrappedKeyRecovery musí být base64, nebo null.";
    }
  }
  if (!isPlainObject(body.kdfParams)) return "kdfParams musí být objekt parametrů KDF.";
  const kdfJson = JSON.stringify(body.kdfParams);
  if (kdfJson.length > VAULT_LIMITS.maxKdfParamsChars) return "kdfParams jsou příliš velké.";
  const keys = Object.keys(body.kdfParams);
  if (keys.length > 20) return "kdfParams mají příliš mnoho klíčů.";
  for (const key of keys) {
    const v = body.kdfParams[key];
    if (key.length > 64) return "Neplatný klíč v kdfParams.";
    if (typeof v === "string") {
      if (v.length > 512) return "Hodnota v kdfParams je příliš dlouhá.";
    } else if (typeof v === "number") {
      if (!Number.isFinite(v)) return "Neplatné číslo v kdfParams.";
    } else if (typeof v !== "boolean") {
      return "kdfParams smí obsahovat jen řetězce, čísla a boolean.";
    }
  }
  return null;
}

/** Validace PUT /api/vault/records/:id. Vrací chybu, nebo null. */
export function validateVaultRecord(recordId, body) {
  if (typeof recordId !== "string" || !RECORD_ID_RE.test(recordId)) {
    return "Neplatné id záznamu trezoru.";
  }
  if (!isPlainObject(body)) return "Tělo požadavku musí být JSON objekt.";
  if (!isValidDeviceId(body.deviceId)) return "Neplatné id zařízení.";
  if (!Number.isInteger(body.baseVersion) || body.baseVersion < 0) {
    return "baseVersion musí být celé číslo >= 0.";
  }
  if (typeof body.recordType !== "string" || !RECORD_TYPE_RE.test(body.recordType)) {
    return "Neplatný typ záznamu trezoru.";
  }
  const ctBytes = base64DecodedBytes(body.ciphertext);
  if (ctBytes <= 0) return "ciphertext musí být neprázdný base64.";
  if (ctBytes > VAULT_LIMITS.maxCiphertextBytes) {
    return "Záznam trezoru je příliš velký (nejvýš ~512 kB ciphertextu).";
  }
  const ivBytes = base64DecodedBytes(body.iv);
  if (ivBytes <= 0 || ivBytes > 32) return "iv musí být base64 o délce nejvýš 32 bajtů.";
  return null;
}

/** Validace POST /api/vault/pairing. Vrací chybu, nebo null. */
export function validateVaultPairing(body) {
  if (!isPlainObject(body)) return "Tělo požadavku musí být JSON objekt.";
  if (!isValidDeviceId(body.deviceId)) return "Neplatné id zařízení.";
  const bytes = base64DecodedBytes(body.payload);
  if (bytes <= 0) return "payload párování musí být neprázdný base64 ciphertext.";
  if (bytes > VAULT_LIMITS.maxPairingPayloadBytes) return "Párovací zpráva je příliš velká.";
  if (body.ttlMinutes !== undefined) {
    if (
      !Number.isInteger(body.ttlMinutes) ||
      body.ttlMinutes < 1 ||
      body.ttlMinutes > VAULT_LIMITS.pairingMaxTtlMinutes
    ) {
      return `ttlMinutes musí být celé číslo 1–${VAULT_LIMITS.pairingMaxTtlMinutes}.`;
    }
  }
  return null;
}

export function newPairingId() {
  return `SYN-SAM-PAIRING-${randomUUID()}`;
}

// ── GDPR audit bez obsahu ────────────────────────────────────────
//
// subject_ref je pseudonymní otisk HMAC-SHA256(klíč, userId|email).
// Klíč: env GDPR_AUDIT_SECRET, jinak VISITOR_HASH_SECRET, jinak
// náhodný klíč uložený v tabulce meta (slabší: záloha DB pak
// obsahuje i klíč — pro produkci nastavit GDPR_AUDIT_SECRET
// v .env mimo DB). Po smazání účtu zůstane jen otisk, ze
// kterého e-mail ani id zpětně nezjistí, kdo nemá klíč.

function gdprAuditSecret(db) {
  const envSecret = process.env.GDPR_AUDIT_SECRET || process.env.VISITOR_HASH_SECRET;
  if (envSecret) return envSecret;
  try {
    db.exec("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)");
    const row = db.prepare("SELECT value FROM meta WHERE key = 'gdpr_audit_secret'").get();
    if (row) return row.value;
    const secret = randomBytes(32).toString("hex");
    db.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES ('gdpr_audit_secret', ?)").run(secret);
    return db.prepare("SELECT value FROM meta WHERE key = 'gdpr_audit_secret'").get().value;
  } catch {
    return "gdpr-audit-fallback";
  }
}

export function gdprSubjectRef(db, userId, email) {
  return createHmac("sha256", gdprAuditSecret(db))
    .update(`${userId}|${String(email ?? "").trim().toLowerCase()}`)
    .digest("hex");
}

/**
 * Záznam o vyřízení práva subjektu (export, smazání účtu,
 * odvolání souhlasu): jen akce, čas, pseudonymní otisk a
 * počty — nikdy obsah dat. Retence 3 roky (purgeExpired).
 * Selhání auditu nesmí shodit samotnou akci, ale u smazání
 * účtu se volá před výmazem a chyba se propaguje volajícímu
 * podle `strict`.
 */
export function logGdprAudit(db, userId, email, action, detail = null, strict = false) {
  try {
    db.prepare(
      "INSERT INTO gdpr_audit (id, subject_ref, action, detail, created_at) VALUES (?, ?, ?, ?, ?)",
    ).run(
      `SYN-SAM-GDPR-${randomUUID()}`,
      gdprSubjectRef(db, userId, email),
      String(action).slice(0, 64),
      detail === null ? null : String(detail).slice(0, 200),
      new Date().toISOString(),
    );
    return true;
  } catch (err) {
    if (strict) throw err;
    return false;
  }
}
