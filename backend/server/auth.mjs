/**
 * Autentizace rodiče (1.16.0) — účty pro serverovou cestu.
 *
 * Účet zakládá jen rodič (dospělý), e-mail + heslo. Děti zůstávají
 * profily pod účtem, žádný dětský login. Heslo se ukládá jen jako
 * scrypt hash se solí (node:crypto), nikdy jako text. Session je
 * náhodný token (32 bajtů); v databázi je jen jeho SHA-256 otisk,
 * platnost 30 dnů. Reset hesla: token s platností 1 hodina, v DB
 * taky jen otisk. Žádné heslo, token ani klíč se nikdy neloguje.
 *
 * Ověření e-mailu (1.18.17, audit P1-3): registrace e-mailem a
 * heslem zakládá NEOVĚŘENÝ účet (email_verified_at = NULL).
 * Ověřovací token platí 24 hodin, v DB je jen jeho otisk a jde
 * použít jednou. Admin role (ADMIN_EMAILS i ruční povýšení) smí
 * mít jen ověřený účet — neověřený admin se při migraci/startu
 * sníží na usera i tehdy, když je poslední (bezpečnostní odebrání
 * nesmí blokovat ochrana posledního admina; nouzová cesta správy
 * je ADMIN_TOKEN a po ověření e-mailu se admin z ADMIN_EMAILS
 * vrátí automaticky).
 */
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";

/**
 * Verze podmínek užití, se kterou registrace vyžaduje výslovný
 * souhlas (UCET-027). Musí sedět s klientem (TERMS_VERSION
 * v serverAi.ts) a s textem podmínek; při změně podmínek se
 * zvedne na obou stranách současně.
 */
export const TERMS_VERSION = "podminky-2026-12-14";

export function createAuthTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS consents (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      server_storage INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS reset_tokens (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS email_verification_tokens (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_email_verification_user
      ON email_verification_tokens(user_id);
  `);
  // Migrace RBAC (1.18.15): role účtu. Starší databáze sloupec nemají;
  // všichni existující uživatelé začínají jako 'user', admin se udělí
  // přes ADMIN_EMAILS nebo správu rolí adminem.
  try {
    db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'");
  } catch {
    // Sloupec už existuje — migrace proběhla dřív.
  }
  db.exec("UPDATE users SET role = 'user' WHERE role IS NULL OR role NOT IN ('user', 'admin')");
  // Migrace ověření e-mailu (1.18.17): existující účty začínají jako
  // neověřené (email_verified_at = NULL), dokud vlastnictví schránky
  // neprokážou odkazem z e-mailu nebo přihlášením přes Google.
  // Výjimka: účet už propojený s Google (google_accounts) prošel při
  // propojení ověřením e-mailu u Googlu (email_verified v ID tokenu
  // a shoda adresy), takže se označí za ověřený rovnou.
  try {
    db.exec("ALTER TABLE users ADD COLUMN email_verified_at TEXT");
  } catch {
    // Sloupec už existuje — migrace proběhla dřív.
  }
  const hasGoogleAccounts = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'google_accounts'",
    )
    .get();
  if (hasGoogleAccounts) {
    db.exec(
      `UPDATE users SET email_verified_at = datetime('now')
        WHERE email_verified_at IS NULL
          AND id IN (SELECT user_id FROM google_accounts)`,
    );
  }
  // Migrace souhlasu s podmínkami (UCET-027): čas + verze podmínek,
  // se kterými rodič při registraci výslovně souhlasil. Existující
  // účty zůstávají NULL (souhlas se zpětně nevymýšlí).
  for (const col of ["terms_accepted_at", "terms_version", "parent_guardian_declared_at"]) {
    try {
      db.exec(`ALTER TABLE users ADD COLUMN ${col} TEXT`);
    } catch {
      // Sloupec už existuje — migrace proběhla dřív.
    }
  }
  // Bezpečnostní snížení (1.18.17): neověřený účet nesmí držet roli
  // admin — ani když je poslední. Ochrana posledního admina platí
  // jen pro ruční snížení ověřeného admina správcem, ne pro tohle.
  demoteUnverifiedAdmins(db);
}

/** Sníží všechny neověřené adminy na usera; vrací počet snížených. */
export function demoteUnverifiedAdmins(db) {
  return db
    .prepare(
      "UPDATE users SET role = 'user' WHERE role = 'admin' AND email_verified_at IS NULL",
    )
    .run().changes;
}

/** Role účtů (RBAC, 1.18.15): běžný rodič a administrátor. */
export const ROLES = ["user", "admin"];

export function normalizeRole(role) {
  return role === "admin" ? "admin" : "user";
}

/** Seznam e-mailů prvních adminů z env ADMIN_EMAILS (čárky/středníky/mezery). */
export function parseAdminEmails(value) {
  return String(value ?? "")
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes("@"));
}

/**
 * Povýší OVĚŘENÉ účty z ADMIN_EMAILS na admina (první admin bez
 * zásahu do DB). Neověřený účet se nepovýší nikdy (1.18.17) —
 * registrace na cizí/admin e-mail tak admina nedá. Odebrání
 * e-mailu z env roli samo neruší, to dělá správa rolí adminem
 * (výjimka: neověřený admin se snižuje bezpečnostně, viz výše).
 * Vrací počet povýšených účtů.
 */
export function ensureAdminRoles(db, adminEmails) {
  let promoted = 0;
  const stmt = db.prepare(
    "UPDATE users SET role = 'admin' WHERE email = ? AND role != 'admin' AND email_verified_at IS NOT NULL",
  );
  for (const email of adminEmails) promoted += stmt.run(email).changes;
  return promoted;
}

/** scrypt hash hesla ve tvaru "sůl:hash" (hex). */
export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  try {
    const [salt, hash] = String(stored).split(":");
    if (!salt || !hash) return false;
    const computed = scryptSync(password, salt, 64).toString("hex");
    const a = Buffer.from(computed, "hex");
    const b = Buffer.from(hash, "hex");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

/** Nová session (30 dnů); vrátí token, který se ukáže jen jednou — klientovi. */
export function createSession(db, userId) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hashToken(token),
    userId,
    expires,
  );
  return token;
}

/** Uživatel podle Bearer tokenu, nebo null (neplatný / vypršelý). */
export function getSessionUser(db, token) {
  if (!token || typeof token !== "string") return null;
  const row = db
    .prepare(
      `SELECT u.id AS id, u.email AS email, u.role AS role,
              u.email_verified_at AS emailVerifiedAt FROM sessions s
         JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ? AND s.expires_at > datetime('now')`,
    )
    .get(hashToken(token));
  return row
    ? {
        id: row.id,
        email: row.email,
        role: normalizeRole(row.role),
        emailVerified: row.emailVerifiedAt !== null,
      }
    : null;
}

export function deleteSession(db, token) {
  if (!token) return;
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

/**
 * Smaže účet i všechna jeho serverová data (sessiony, souhlasy
 * vč. consent_records, sync dokumenty, reset tokeny, ChatGPT
 * tokeny). FK kaskáda se nespoléhá na PRAGMA foreign_keys —
 * maže se explicitně.
 */
export function deleteUserData(db, userId) {
  // E-mail potřebujeme před výmazem kvůli anonymizaci licencí
  // vydaných na adresu účtu (1.20.0).
  const userRow = db.prepare("SELECT email FROM users WHERE id = ?").get(userId);
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM consents WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM reset_tokens WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM email_verification_tokens WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM chatgpt_tokens WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM oauth_states WHERE user_id = ?").run(userId);
  // Synchronizace a záznamy souhlasů (1.18.22); tabulky můžou
  // v testech chybět — proto try.
  for (const table of ["sync_documents", "consent_records", "volunteer_agreements", "volunteer_roles", "volunteer_training_records", "volunteer_identity_verifications"]) {
    try {
      db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId);
    } catch {
      // Tabulka neexistuje — nic k mazání.
    }
  }
  // Passkey a Google (tabulky můžou v testech chybět — proto try).
  for (const table of ["passkey_credentials", "passkey_challenges", "google_accounts", "google_login_codes"]) {
    try {
      db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId);
    } catch {
      // Tabulka neexistuje — nic k mazání.
    }
  }
  // E2E trezor (1.20.0): meta, záznamy vč. tombstonů, párování.
  for (const table of ["vault_records", "vault_pairing", "vault_meta"]) {
    try {
      db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId);
    } catch {
      // Tabulka neexistuje — nic k mazání.
    }
  }
  // Licence vydané na e-mail účtu: držitel se anonymizuje
  // (jméno i e-mail pryč), samotná licence zůstává pro evidenci
  // vydaných licencí bez vazby na osobu (1.20.0).
  if (userRow?.email) {
    try {
      db.prepare(
        `UPDATE licenses SET holder_name = '[smazáno]', holder_email = NULL
          WHERE lower(holder_email) = lower(?)`,
      ).run(userRow.email);
    } catch {
      // Tabulka licencí v izolovaném testu chybí.
    }
  }
  db.prepare("DELETE FROM users WHERE id = ?").run(userId);
}

/** E-mail jen v základním tvaru (ne plná validace RFC — stačí na účet rodiče). */
export function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Token pro reset hesla (1 hodina); vrátí token, který se ukáže
 * jen jednou. SEC-065 (1.18.21): nový požadavek ruší všechny
 * předchozí reset tokeny účtu, takže platí vždy jen poslední
 * odeslaný odkaz (stejně jako u ověřovacího tokenu). Po použití
 * endpoint maže všechny tokeny účtu — token je jednorázový.
 */
export function createResetToken(db, userId) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
  db.prepare("DELETE FROM reset_tokens WHERE user_id = ?").run(userId);
  db.prepare("INSERT INTO reset_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hashToken(token),
    userId,
    expires,
  );
  return token;
}

/** user_id podle reset tokenu, nebo null. */
export function getResetTokenUser(db, token) {
  if (!token || typeof token !== "string") return null;
  const row = db
    .prepare("SELECT user_id AS userId FROM reset_tokens WHERE token_hash = ? AND expires_at > datetime('now')")
    .get(hashToken(token));
  if (!row) {
    // Vypršelý token rovnou uklidit, ať v DB nezůstává použitelný
    // ani po posunu času / obnově zálohy.
    db.prepare(
      "DELETE FROM reset_tokens WHERE token_hash = ? AND expires_at <= datetime('now')",
    ).run(hashToken(token));
    return null;
  }
  return row.userId;
}

export function deleteResetToken(db, token) {
  if (!token) return;
  db.prepare("DELETE FROM reset_tokens WHERE token_hash = ?").run(hashToken(token));
}

/** Platnost ověřovacího odkazu (1.18.17): 24 hodin. */
export const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
/** Nejkratší odstup mezi dvěma ověřovacími e-maily na jeden účet. */
export const EMAIL_VERIFICATION_RESEND_COOLDOWN_MS = 60 * 1000;

/**
 * Nový ověřovací token (24 hodin); předchozí tokeny účtu se ruší,
 * takže platí vždy jen poslední odeslaný odkaz. Vrací token, který
 * se ukáže jen jednou — v e-mailu; v DB je jen jeho otisk.
 */
export function createEmailVerificationToken(db, userId) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
  db.prepare("DELETE FROM email_verification_tokens WHERE user_id = ?").run(userId);
  db.prepare(
    "INSERT INTO email_verification_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
  ).run(hashToken(token), userId, expires);
  return token;
}

/** Kdy byl pro účet naposledy vytvořený ověřovací token (ms epoch), nebo null. */
export function lastEmailVerificationTokenAt(db, userId) {
  const row = db
    .prepare(
      "SELECT MAX(created_at) AS createdAt FROM email_verification_tokens WHERE user_id = ?",
    )
    .get(userId);
  if (!row?.createdAt) return null;
  const ms = new Date(`${row.createdAt.replace(" ", "T")}Z`).getTime();
  return Number.isNaN(ms) ? null : ms;
}

/** Označí účet jako ověřený (první ověření; opakované čas nepřepisuje). */
export function markEmailVerified(db, userId) {
  db.prepare(
    "UPDATE users SET email_verified_at = datetime('now') WHERE id = ? AND email_verified_at IS NULL",
  ).run(userId);
  db.prepare("DELETE FROM email_verification_tokens WHERE user_id = ?").run(userId);
}

/**
 * Jednorázové spotřebování ověřovacího tokenu: platný token účet
 * ověří a sám se smaže (podruhé neplatí), neplatný/vypršelý vrací
 * null. Vrací { id, email, role } ověřeného účtu.
 */
export function consumeEmailVerificationToken(db, token) {
  if (!token || typeof token !== "string") return null;
  const row = db
    .prepare(
      `SELECT u.id AS id, u.email AS email, u.role AS role
         FROM email_verification_tokens t JOIN users u ON u.id = t.user_id
        WHERE t.token_hash = ? AND t.expires_at > datetime('now')`,
    )
    .get(hashToken(token));
  // Token se maže vždy, i vypršelý — jednorázovost a úklid v jednom.
  db.prepare("DELETE FROM email_verification_tokens WHERE token_hash = ?").run(hashToken(token));
  if (!row) return null;
  markEmailVerified(db, row.id);
  return { id: row.id, email: row.email, role: normalizeRole(row.role) };
}
