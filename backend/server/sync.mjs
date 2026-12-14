/**
 * Synchronizace dat rodiče mezi zařízeními (1.18.22).
 *
 * Dva nezávislé souhlasy zákonného zástupce:
 *  - server_ai    — serverový AI hovor (dřívější consents.server_storage,
 *                   migrace: stávající souhlas se stává server_ai),
 *  - sync_storage — vlastní opt-in pro ukládání synchronizovaných
 *                   dokumentů (profily, pokrok, odznaky, vlastní
 *                   situace, nastavení) na serveru.
 * Bez sync_storage souhlasu se sync dokumenty neukládají ani
 * nečtou; odvolání souhlasu všechny sync dokumenty uživatele
 * okamžitě maže. Každé udělení i odvolání se zapisuje do
 * consent_records (důkaz souhlasu: kdo, co, kdy, verze textu).
 *
 * Dokumenty jsou per uživatel a per doc_key, s verzí pro
 * optimistické zamykání (baseVersion -> 409 při konfliktu).
 * Payload se nikdy neloguje a citlivé klíče (API klíče, PIN,
 * tokeny, hesla) se v něm nikdy nepřijmou — ty patří jen do
 * zařízení, ne na server.
 */
import { randomUUID } from "node:crypto";

export const CONSENT_KINDS = ["server_ai", "sync_storage", "vault_storage"];
export const SYNC_DOC_KEYS = [
  "profiles",
  "progress",
  "badges",
  "custom_scenarios",
  "settings",
  "coloring",
  "ui_state",
];
/** Dokumenty rozšířené synchronizace (1.20.0) — řídí je přepínač extendedSync. */
export const EXTENDED_SYNC_DOC_KEYS = ["coloring", "ui_state"];

const UUID_RE = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
export const DEVICE_ID_RE = new RegExp(`^SYN-SAM-DEVICE-${UUID_RE}$`);
const PROFILE_ID_RE = new RegExp(`^SYN-SAM-PROFILE-${UUID_RE}$`);
const SCENARIO_ID_RE = new RegExp(`^SYN-SAM-SCENARIO-${UUID_RE}$`);

export function isValidDeviceId(value) {
  return typeof value === "string" && DEVICE_ID_RE.test(value);
}

/** Stabilní id nového sync dokumentu (vzniká při prvním uložení). */
export function newSyncDocumentId() {
  return `SYN-SAM-DOCUMENT-${randomUUID()}`;
}

/**
 * Tabulky synchronizace + souhlasů (idempotentní migrace):
 *  - consents.sync_storage (nový sloupec, výchozí 0 = bez souhlasu),
 *  - consent_records (historie udělení/odvolání obou souhlasů),
 *  - sync_documents (synchronizované dokumenty).
 * Stávající consents.server_storage = 1 se migruje na záznam
 * server_ai v consent_records (consent_version NULL — verze
 * původního textu se zpětně nevymýšlí), jen pokud pro uživatele
 * ještě žádný server_ai záznam neexistuje.
 */
const CONSENT_RECORDS_DDL = (name) => `
    CREATE TABLE ${name} (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK (kind IN ('server_ai', 'sync_storage', 'vault_storage')),
      granted INTEGER NOT NULL CHECK (granted IN (0, 1)),
      consent_version TEXT,
      created_at TEXT NOT NULL,
      language TEXT,
      country TEXT,
      actor_role TEXT,
      parental_declaration INTEGER
    )`;
const SYNC_DOCUMENTS_DDL = (name) => `
    CREATE TABLE ${name} (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      doc_key TEXT NOT NULL CHECK (doc_key IN
        ('profiles', 'progress', 'badges', 'custom_scenarios', 'settings',
         'coloring', 'ui_state')),
      doc_id TEXT NOT NULL UNIQUE,
      payload TEXT NOT NULL,
      version INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL,
      PRIMARY KEY (user_id, doc_key)
    )`;

/**
 * Přestavba tabulky kvůli rozšíření CHECK omezení (SQLite neumí
 * CHECK měnit ALTERem): nová tabulka -> kopie dat -> DROP staré
 * -> RENAME, vše v transakci. Idempotentní: když DDL tabulky už
 * obsahuje `marker`, nedělá nic. Počty řádků se ověří před
 * commitem; nesoulad transakci zruší a data zůstanou ve staré
 * tabulce.
 */
function rebuildTableIfCheckLacks(db, table, marker, ddl, columns) {
  const row = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(table);
  if (!row || String(row.sql).includes(marker)) return false;
  const tmp = `${table}_v6_new`;
  db.exec("BEGIN");
  try {
    db.exec(`DROP TABLE IF EXISTS ${tmp}`);
    db.exec(ddl(tmp));
    const before = db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
    db.exec(`INSERT INTO ${tmp} (${columns}) SELECT ${columns} FROM ${table}`);
    const after = db.prepare(`SELECT COUNT(*) AS n FROM ${tmp}`).get().n;
    if (Number(after) !== Number(before)) {
      throw new Error(`Migrace ${table}: počet řádků nesedí (${before} -> ${after}).`);
    }
    db.exec(`DROP TABLE ${table}`);
    db.exec(`ALTER TABLE ${tmp} RENAME TO ${table}`);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return true;
}

export function createSyncTables(db) {
  for (const col of ["sync_storage", "vault_storage"]) {
    try {
      db.exec(`ALTER TABLE consents ADD COLUMN ${col} INTEGER NOT NULL DEFAULT 0`);
    } catch {
      // Sloupec už existuje — migrace proběhla dřív.
    }
  }
  // Schéma 6 (1.20.0): consent_records.kind o vault_storage a
  // sync_documents.doc_key o coloring/ui_state. Existující
  // tabulky z verze 5 se přestaví se zachováním dat, čerstvá DB
  // dostane rovnou nové DDL níže.
  rebuildTableIfCheckLacks(
    db, "consent_records", "vault_storage", CONSENT_RECORDS_DDL,
    "id, user_id, kind, granted, consent_version, created_at",
  );
  rebuildTableIfCheckLacks(
    db, "sync_documents", "coloring", SYNC_DOCUMENTS_DDL,
    "user_id, doc_key, doc_id, payload, version, updated_at, updated_by",
  );
  // Evidence souhlasu (čl. 7 odst. 1 GDPR: správce musí souhlas
  // doložit): jazyk textu, země (hranice 15 ČR / 16 SR), role
  // udělujícího a prohlášení zákonného zástupce. Staré záznamy
  // zůstávají NULL — evidence se zpětně nevymýšlí.
  for (const col of ["language", "country", "actor_role"]) {
    try { db.exec(`ALTER TABLE consent_records ADD COLUMN ${col} TEXT`); } catch { /* existuje / tabulka zatím není */ }
  }
  try { db.exec("ALTER TABLE consent_records ADD COLUMN parental_declaration INTEGER"); } catch { /* existuje / tabulka zatím není */ }
  db.exec(`
    ${CONSENT_RECORDS_DDL("IF NOT EXISTS consent_records")};
    CREATE INDEX IF NOT EXISTS idx_consent_records_user
      ON consent_records(user_id, kind, created_at);
    ${SYNC_DOCUMENTS_DDL("IF NOT EXISTS sync_documents")};
  `);
  // Migrace stávajícího server_storage souhlasu na server_ai záznam.
  const legacy = db
    .prepare(
      `SELECT c.user_id AS userId FROM consents c
        WHERE c.server_storage = 1
          AND NOT EXISTS (
            SELECT 1 FROM consent_records r
             WHERE r.user_id = c.user_id AND r.kind = 'server_ai')`,
    )
    .all();
  const insert = db.prepare(
    `INSERT INTO consent_records (id, user_id, kind, granted, consent_version, created_at)
     VALUES (?, ?, 'server_ai', 1, NULL, ?)`,
  );
  for (const row of legacy) {
    insert.run(`SYN-SAM-CONSENT-${randomUUID()}`, row.userId, new Date().toISOString());
  }
}

/** Aktuální stav souhlasů uživatele (server_ai, sync_storage, vault_storage). */
export function getConsentState(db, userId) {
  const cols = db.prepare("PRAGMA table_info(consents)").all().map((c) => c.name);
  const vaultCol = cols.includes("vault_storage") ? "vault_storage" : "0";
  const row = db
    .prepare(
      `SELECT server_storage AS ai, sync_storage AS sync, ${vaultCol} AS vault
         FROM consents WHERE user_id = ?`,
    )
    .get(userId);
  return {
    serverAi: row?.ai === 1,
    syncStorage: row?.sync === 1,
    vaultStorage: row?.vault === 1,
  };
}

/**
 * Zapíše udělení/odvolání souhlasu: aktuální stav do consents,
 * záznam do consent_records. Odvolání sync_storage zároveň
 * okamžitě maže všechny sync dokumenty uživatele. Vše v jedné
 * transakci, ať nevznikne stav „souhlas odvolaný, data zůstala".
 * Vrací nový stav obou souhlasů.
 */
export function setConsent(db, userId, kind, granted, consentVersion, evidence = {}) {
  const column =
    kind === "sync_storage"
      ? "sync_storage"
      : kind === "vault_storage"
        ? "vault_storage"
        : "server_storage";
  db.exec("BEGIN");
  try {
    db.prepare(
      `INSERT INTO consents (user_id, ${column}, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET ${column} = excluded.${column}, updated_at = datetime('now')`,
    ).run(userId, granted ? 1 : 0);
    const cols = db.prepare("PRAGMA table_info(consent_records)").all().map((c) => c.name);
    if (cols.includes("language")) {
      db.prepare(
        `INSERT INTO consent_records
           (id, user_id, kind, granted, consent_version, created_at,
            language, country, actor_role, parental_declaration)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        `SYN-SAM-CONSENT-${randomUUID()}`,
        userId,
        kind,
        granted ? 1 : 0,
        consentVersion ?? null,
        new Date().toISOString(),
        evidence.language ?? null,
        evidence.country ?? null,
        evidence.actorRole ?? null,
        evidence.parentalDeclaration === true ? 1 : evidence.parentalDeclaration === false ? 0 : null,
      );
    } else {
      db.prepare(
        `INSERT INTO consent_records (id, user_id, kind, granted, consent_version, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      ).run(
        `SYN-SAM-CONSENT-${randomUUID()}`,
        userId,
        kind,
        granted ? 1 : 0,
        consentVersion ?? null,
        new Date().toISOString(),
      );
    }
    if (kind === "sync_storage" && !granted) {
      // Všechny dokumenty vč. coloring/ui_state (1.20.0).
      db.prepare("DELETE FROM sync_documents WHERE user_id = ?").run(userId);
    }
    if (kind === "vault_storage" && !granted) {
      // Odvolání souhlasu s trezorem maže celý trezor okamžitě
      // ve stejné transakci (meta, záznamy vč. tombstonů,
      // párování). Tabulky můžou v izolovaném testu chybět.
      for (const table of ["vault_records", "vault_pairing", "vault_meta"]) {
        try {
          db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId);
        } catch {
          // Tabulka neexistuje — nic k mazání.
        }
      }
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return getConsentState(db, userId);
}

// ── Validace payloadu ─────────────────────────────────────────────
//
// Citlivé klíče se nesmí objevit nikde v payloadu (rekurzivně,
// case-insensitive, bez ohledu na podtržítka/pomlčky): API klíče
// (apiKey i *ApiKey), cloudflareAccountId, customBaseUrl, pin,
// session(s), token (i *Token), password (i *Password*), secret.
// Pozor: porovnání je na celý normalizovaný klíč, takže legitimní
// např. pinEnabled projde, ale pin ne.

const SENSITIVE_EXACT = new Set([
  "apikey",
  "cloudflareaccountid",
  "custombaseurl",
  "pin",
  "session",
  "sessions",
  "token",
  "password",
  "secret",
]);

function isSensitiveKey(key) {
  const normalized = key.toLowerCase().replace(/[_-]/g, "");
  if (SENSITIVE_EXACT.has(normalized)) return true;
  if (normalized.endsWith("apikey")) return true;
  if (normalized.endsWith("token")) return true;
  if (normalized.includes("password")) return true;
  return false;
}

const MAX_DEPTH = 12;
const MAX_NODES = 20000;
const MAX_STRING = 20000;
const MAX_KEYS = 200;
const MAX_ARRAY = 1000;

/** Rekurzivní kontrola tvaru, limitů a citlivých klíčů. */
function checkValue(value, depth, budget) {
  if (depth > MAX_DEPTH) return "Payload je příliš hluboce vnořený.";
  budget.nodes += 1;
  if (budget.nodes > MAX_NODES) return "Payload je příliš velký.";
  if (value === null || typeof value === "boolean") return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? null : "Payload obsahuje neplatné číslo.";
  }
  if (typeof value === "string") {
    return value.length > MAX_STRING ? "Řetězec v payloadu je příliš dlouhý." : null;
  }
  if (Array.isArray(value)) {
    if (value.length > MAX_ARRAY) return "Pole v payloadu je příliš dlouhé.";
    for (const item of value) {
      const err = checkValue(item, depth + 1, budget);
      if (err) return err;
    }
    return null;
  }
  if (typeof value === "object") {
    const keys = Object.keys(value);
    if (keys.length > MAX_KEYS) return "Objekt v payloadu má příliš mnoho klíčů.";
    for (const key of keys) {
      if (key.length > 200) return "Klíč v payloadu je příliš dlouhý.";
      if (isSensitiveKey(key)) {
        return "Payload obsahuje citlivý klíč, který se na server ukládat nesmí.";
      }
      const err = checkValue(value[key], depth + 1, budget);
      if (err) return err;
    }
    return null;
  }
  return "Payload obsahuje nepodporovanou hodnotu.";
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

const RECORD_LIMITS = { profiles: 50, custom_scenarios: 200 };
const RECORD_ID_RE = { profiles: PROFILE_ID_RE, custom_scenarios: SCENARIO_ID_RE };

/**
 * Validace payloadu podle doc_key. Vrací chybovou hlášku, nebo
 * null. Tvary:
 *  - profiles / custom_scenarios: { records: [...] }, id záznamu
 *    SYN-SAM-PROFILE-<uuid> / SYN-SAM-SCENARIO-<uuid>, tombstony
 *    (deletedAt) jsou povolené záznamy jako ostatní,
 *  - progress / badges: { byProfile: { <profileId>: {...} } },
 *  - settings: libovolný objekt.
 * Další klíče vedle records/byProfile (např. schemaVersion) jsou
 * povolené, procházejí stejnou rekurzivní kontrolou.
 */
export function validateSyncPayload(docKey, payload) {
  if (!SYNC_DOC_KEYS.includes(docKey)) return "Neznámý synchronizovaný dokument.";
  if (!isPlainObject(payload)) return "Payload musí být JSON objekt.";
  const shapeError = checkValue(payload, 0, { nodes: 0 });
  if (shapeError) return shapeError;

  if (docKey === "profiles" || docKey === "custom_scenarios") {
    const records = payload.records;
    if (!Array.isArray(records)) return "Payload musí obsahovat pole records.";
    if (records.length > RECORD_LIMITS[docKey]) return "Příliš mnoho záznamů v payloadu.";
    const seen = new Set();
    for (const record of records) {
      if (!isPlainObject(record)) return "Záznam v records musí být objekt.";
      if (typeof record.id !== "string" || !RECORD_ID_RE[docKey].test(record.id)) {
        return "Záznam v records má neplatné id.";
      }
      if (seen.has(record.id)) return "Payload obsahuje duplicitní id záznamu.";
      seen.add(record.id);
      if (
        record.deletedAt !== undefined &&
        record.deletedAt !== null &&
        typeof record.deletedAt !== "string" &&
        typeof record.deletedAt !== "number"
      ) {
        return "deletedAt záznamu musí být řetězec, číslo, nebo null.";
      }
    }
    return null;
  }

  if (docKey === "progress" || docKey === "badges") {
    const byProfile = payload.byProfile;
    if (!isPlainObject(byProfile)) return "Payload musí obsahovat objekt byProfile.";
    const profileIds = Object.keys(byProfile);
    if (profileIds.length > 50) return "Příliš mnoho profilů v payloadu.";
    for (const profileId of profileIds) {
      if (!PROFILE_ID_RE.test(profileId)) return "Klíč v byProfile má neplatné id profilu.";
      if (!isPlainObject(byProfile[profileId])) {
        return "Hodnota v byProfile musí být objekt.";
      }
    }
    return null;
  }

  if (docKey === "coloring") {
    // Rozdělané omalovánky (1.20.0): { pages: { <pageId>: {...} } }
    // nebo { records: [...] }. Tvar stránky drží klient; server
    // hlídá jen počet stránek/záznamů a obecná pravidla výše
    // (citlivé klíče, hloubka, délky). Limit těla 256 kB platí.
    if (payload.pages !== undefined) {
      if (!isPlainObject(payload.pages)) return "coloring.pages musí být objekt.";
      const pageIds = Object.keys(payload.pages);
      if (pageIds.length > 200) return "Příliš mnoho stránek omalovánek.";
      for (const pageId of pageIds) {
        if (pageId.length > 128 || !isPlainObject(payload.pages[pageId])) {
          return "Neplatná stránka omalovánek.";
        }
      }
      return null;
    }
    if (payload.records !== undefined) {
      if (!Array.isArray(payload.records) || payload.records.length > 200) {
        return "coloring.records musí být pole nejvýš 200 záznamů.";
      }
      return null;
    }
    return "coloring payload musí obsahovat pages nebo records.";
  }

  // settings / ui_state: objekt už ověřený výše.
  return null;
}

/** Historie souhlasů účtu vč. evidence (export čl. 15/20 GDPR). */
export function getConsentHistory(db, userId) {
  const cols = db.prepare("PRAGMA table_info(consent_records)").all().map((c) => c.name);
  const extra = cols.includes("language")
    ? ", language, country, actor_role AS actorRole, parental_declaration AS parentalDeclaration"
    : "";
  return db
    .prepare(
      `SELECT kind, granted, consent_version AS consentVersion, created_at AS createdAt${extra}
         FROM consent_records WHERE user_id = ? ORDER BY created_at, rowid`,
    )
    .all(userId)
    .map((r) => ({
      ...r,
      granted: r.granted === 1,
      ...(cols.includes("language")
        ? { parentalDeclaration: r.parentalDeclaration === null ? null : r.parentalDeclaration === 1 }
        : {}),
    }));
}
