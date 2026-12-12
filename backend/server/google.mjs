/**
 * Přihlášení přes Google (OAuth 2.0 + OpenID Connect).
 *
 * Zapíná se jen přes env: GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET
 * (vytvoří Jiří v Google Cloud Console jako OAuth client typu
 * Web application). Bez nich je funkce vypnutá: status vrací
 * enabled:false a klient tlačítko vůbec neukáže.
 *
 * Volitelné env:
 *   GOOGLE_REDIRECT_URI  výchozí
 *     https://zachranar.tatovacesta.cz/api/auth/google/callback
 *     (musí přesně sedět s URI zadanou v Google Cloud)
 *   GOOGLE_AUTH_URL / GOOGLE_TOKEN_URL / GOOGLE_JWKS_URL /
 *   GOOGLE_ISSUERS — jen pro testy (přepíšou oficiální adresy).
 *
 * Tok: start (state + nonce + PKCE S256, uložené jen jako otisky,
 * platnost 10 minut) → Google → callback → výměna kódu se secretem
 * → ověření ID tokenu (RS256 proti Google JWKS, iss, aud, exp,
 * nonce, email_verified) → jednorázový přihlašovací kód pro
 * klienta (platnost 2 minuty), session token se do URL nikdy
 * nedostane. Google tokeny se neukládají — stačí ověřená identita
 * (sub + e-mail) pro přihlášení rodiče.
 */
import { randomBytes, createHash, createPublicKey, createVerify } from "node:crypto";

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? "";
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET ?? "";
export const GOOGLE_REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI ??
  "https://zachranar.tatovacesta.cz/api/auth/google/callback";
const GOOGLE_AUTH_URL = process.env.GOOGLE_AUTH_URL ?? "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = process.env.GOOGLE_TOKEN_URL ?? "https://oauth2.googleapis.com/token";
const GOOGLE_JWKS_URL = process.env.GOOGLE_JWKS_URL ?? "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_ISSUERS = (process.env.GOOGLE_ISSUERS ?? "https://accounts.google.com,accounts.google.com")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

export function googleEnabled() {
  return Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
}

export function createGoogleTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS google_accounts (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      google_sub TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS google_oauth_states (
      state_hash TEXT PRIMARY KEY,
      nonce TEXT NOT NULL,
      code_verifier TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS google_login_codes (
      code_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Migrace souhlasu s podmínkami (UCET-027): verze podmínek, se
  // kterou rodič souhlasil před přesměrováním na Google. Bez ní
  // callback nový účet nezaloží (jen přihlásí existující).
  try {
    db.exec("ALTER TABLE google_oauth_states ADD COLUMN terms_version TEXT");
  } catch {
    // Sloupec už existuje — migrace proběhla dřív.
  }
}

const hash = (v) => createHash("sha256").update(v).digest("hex");
const expiry = (ms) => new Date(Date.now() + ms).toISOString().slice(0, 19).replace("T", " ");

/**
 * Začátek přihlášení: uloží state/nonce/PKCE a vrátí Google URL.
 * termsVersion (UCET-027) je verze podmínek, se kterou rodič
 * výslovně souhlasil v registraci před přesměrováním; volající
 * (server.mjs) sem pustí jen aktuální verzi, jinak null.
 */
export function startGoogleLogin(db, termsVersion = null) {
  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const codeVerifier = randomBytes(32).toString("base64url");
  const codeChallenge = createHash("sha256").update(codeVerifier).digest("base64url");
  db.prepare(
    "INSERT INTO google_oauth_states (state_hash, nonce, code_verifier, expires_at, terms_version) VALUES (?, ?, ?, ?, ?)",
  ).run(hash(state), nonce, codeVerifier, expiry(10 * 60 * 1000), termsVersion);
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    access_type: "online",
    prompt: "select_account",
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/** Jednorázové spotřebování state; vrací { nonce, codeVerifier, termsVersion } nebo null. */
export function consumeGoogleState(db, state) {
  if (typeof state !== "string" || !state) return null;
  const row = db
    .prepare(
      "SELECT nonce, code_verifier AS codeVerifier, terms_version AS termsVersion FROM google_oauth_states WHERE state_hash = ? AND expires_at > datetime('now')",
    )
    .get(hash(state));
  db.prepare("DELETE FROM google_oauth_states WHERE state_hash = ?").run(hash(state));
  return row ?? null;
}

/** Výměna autorizačního kódu za tokeny (se secret + PKCE verifier). */
export async function exchangeGoogleCode({ code, codeVerifier }) {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: GOOGLE_CLIENT_ID,
    client_secret: GOOGLE_CLIENT_SECRET,
    redirect_uri: GOOGLE_REDIRECT_URI,
    code_verifier: codeVerifier,
  });
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res.ok) throw new Error(`Google token: HTTP ${res.status}`);
  return res.json();
}

/**
 * Ověření Google ID tokenu: RS256 proti JWKS, iss, aud, exp, nonce,
 * email_verified. Fail closed. Vrací { sub, email }.
 */
export async function verifyGoogleIdToken(idToken, { nonce }) {
  const parts = String(idToken).split(".");
  if (parts.length !== 3) throw new Error("Neplatný Google ID token");
  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8"));
  const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  if (header.alg !== "RS256" || !header.kid) throw new Error("Google ID token nemá RS256 podpis");
  const jwks = await (await fetch(GOOGLE_JWKS_URL)).json();
  const jwk = (jwks.keys ?? []).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error("Klíč Google ID tokenu není v JWKS");
  const key = createPublicKey({ key: jwk, format: "jwk" });
  const verifier = createVerify("RSA-SHA256");
  verifier.update(`${headerB64}.${payloadB64}`);
  if (!verifier.verify(key, Buffer.from(signatureB64, "base64url"))) {
    throw new Error("Podpis Google ID tokenu nesouhlasí");
  }
  if (!GOOGLE_ISSUERS.includes(payload.iss)) throw new Error("Špatný vydavatel Google ID tokenu");
  if (payload.aud !== GOOGLE_CLIENT_ID) throw new Error("Špatné audience Google ID tokenu");
  if (typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) {
    throw new Error("Google ID token vypršel");
  }
  if (nonce && payload.nonce !== nonce) throw new Error("Špatné nonce Google ID tokenu");
  if (!payload.sub || !payload.email) throw new Error("Google ID token nemá identitu");
  if (payload.email_verified !== true && payload.email_verified !== "true") {
    throw new Error("E-mail Google účtu není ověřený");
  }
  return { sub: String(payload.sub), email: String(payload.email).trim().toLowerCase() };
}

/** Jednorázový kód pro klienta po callbacku (2 minuty, v DB jen otisk). */
export function createGoogleLoginCode(db, userId) {
  const code = randomBytes(32).toString("base64url");
  db.prepare("INSERT INTO google_login_codes (code_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hash(code),
    userId,
    expiry(2 * 60 * 1000),
  );
  return code;
}

export function consumeGoogleLoginCode(db, code) {
  if (typeof code !== "string" || !code) return null;
  const row = db
    .prepare(
      "SELECT user_id AS userId FROM google_login_codes WHERE code_hash = ? AND expires_at > datetime('now')",
    )
    .get(hash(code));
  db.prepare("DELETE FROM google_login_codes WHERE code_hash = ?").run(hash(code));
  return row?.userId ?? null;
}
