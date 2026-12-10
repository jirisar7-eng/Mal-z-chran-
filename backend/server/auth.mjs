/**
 * Autentizace rodiče (1.16.0) — účty pro serverovou cestu.
 *
 * Účet zakládá jen rodič (dospělý), e-mail + heslo. Děti zůstávají
 * profily pod účtem, žádný dětský login. Heslo se ukládá jen jako
 * scrypt hash se solí (node:crypto), nikdy jako text. Session je
 * náhodný token (32 bajtů); v databázi je jen jeho SHA-256 otisk,
 * platnost 30 dnů. Reset hesla: token s platností 1 hodina, v DB
 * taky jen otisk. Žádné heslo, token ani klíč se nikdy neloguje.
 */
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";

export function createAuthTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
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
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  `);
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
      `SELECT u.id AS id, u.email AS email FROM sessions s
         JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ? AND s.expires_at > datetime('now')`,
    )
    .get(hashToken(token));
  return row ? { id: row.id, email: row.email } : null;
}

export function deleteSession(db, token) {
  if (!token) return;
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

/** Smaže účet i všechna jeho serverová data (sessiony, souhlas, reset tokeny, ChatGPT tokeny). */
export function deleteUserData(db, userId) {
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM consents WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM reset_tokens WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM chatgpt_tokens WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM oauth_states WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM users WHERE id = ?").run(userId);
}

/** E-mail jen v základním tvaru (ne plná validace RFC — stačí na účet rodiče). */
export function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/** Token pro reset hesla (1 hodina); vrátí token, který se ukáže jen jednou. */
export function createResetToken(db, userId) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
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
  return row ? row.userId : null;
}

export function deleteResetToken(db, token) {
  if (!token) return;
  db.prepare("DELETE FROM reset_tokens WHERE token_hash = ?").run(hashToken(token));
}
