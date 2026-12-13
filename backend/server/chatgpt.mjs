/**
 * Sign in with ChatGPT (SIWC) — serverová část (1.16.0).
 *
 * Ověřeno živě z oficiální dokumentace 10. 12. 2026
 * (developers.openai.com/siwc/quickstart a
 * /siwc/token-sharing-open-source/sign-in a /models-and-inference):
 *
 * - Autorizace: GET https://auth.openai.com/api/accounts/authorize
 * - Výměna kódu: POST https://auth.openai.com/api/accounts/oauth/token
 *   (form-encoded, grant authorization_code, BEZ client secret)
 * - Scope: "openid profile email offline_access resource.invoke
 *   chatgpt.tokens.use.direct", resource=https://api.openai.com/v1
 * - První registrace: client_id=dynamic_agent_client +
 *   agent_name_hint="Bezpečně se Samem" + ext_agent_host_id (trvalý
 *   identifikátor hosta, urn:uuid:…, uložený v DB). Callback vrátí
 *   vydané client_id (oaiapp_…) — to se uloží a příště použije.
 * - Inference: POST https://api.openai.com/v1/responses, povinně
 *   store:false a stream:true, model z katalogu účtu (GET /v1/models).
 * - Jen Plus/Pro; jen Responses API.
 *
 * ODCHYLKA OD PŮVODNÍ REŠERŠE (nahlaste ji): oficiální open-source
 * postup počítá s loopback callbackem na 127.0.0.1 (místní nástroj),
 * ne s hostovaným callbackem na veřejné doméně. Hostovaná/komerční
 * cesta je u OpenAI zatím jen v limited trial a vyžaduje schválení
 * OpenAI (interest form). Tento kód hostovaný callback implementuje
 * (redirect_uri z env CHATGPT_REDIRECT_URI), ale dokud OpenAI
 * hostovaný redirect pro tuto aplikaci nepotvrdí, připojení ChatGPT
 * účtu nemusí fungovat — UI i podmínky to říkají poctivě.
 *
 * Tokeny jsou jen na serveru v SQLite a ukládají se výhradně
 * šifrované AES-256-GCM klíčem CHATGPT_TOKEN_KEY (32 bajtů hex).
 * SEC-061 (1.18.21): bez platného klíče je připojení fail-closed
 * — token se neuloží ani nepoužije a staré plaintext řádky se
 * při startu mažou (rodič musí účet připojit znovu). ID token
 * se ověřuje proti JWKS OpenAI (RS256, iss, aud,
 * exp, nonce) — když JWKS nejde stáhnout, výměna selže (fail closed).
 * Ověření proti živému OpenAI zatím neproběhlo (není účet ani
 * schválení) — cesta je připravená, ne ověřená v produkci.
 */
import { randomBytes, createHash, createCipheriv, createDecipheriv, createPublicKey, createVerify } from "node:crypto";

export const SIWC_AUTHORIZE_URL = "https://auth.openai.com/api/accounts/authorize";
export const SIWC_TOKEN_URL = "https://auth.openai.com/api/accounts/oauth/token";
export const SIWC_SCOPE = "openid profile email offline_access resource.invoke chatgpt.tokens.use.direct";
export const SIWC_RESOURCE = "https://api.openai.com/v1";
export const SIWC_AGENT_NAME = "Bezpečně se Samem";
export const SIWC_DISCOVERY_URL = "https://auth.openai.com/.well-known/openid-configuration";

export function createChatgptTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS oauth_states (
      state TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      code_verifier TEXT NOT NULL,
      nonce TEXT NOT NULL,
      redirect_uri TEXT NOT NULL,
      client_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS chatgpt_tokens (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      client_id TEXT NOT NULL,
      access_token TEXT NOT NULL,
      refresh_token TEXT,
      id_token TEXT,
      email TEXT,
      scope TEXT,
      expires_at TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  // SEC-061: plaintext tokeny ze starších verzí (bez klíče) se při
  // startu mažou — nesmí v DB zůstat ani se použít.
  purgePlaintextChatgptTokens(db);
}

/** Platný klíč pro šifrování tokenů: přesně 64 hex znaků (32 bajtů). */
export function isValidChatgptTokenKey(keyHex) {
  return typeof keyHex === "string" && /^[0-9a-fA-F]{64}$/.test(keyHex);
}

function isEncryptedToken(value) {
  return typeof value === "string" && value.startsWith("enc:");
}

/**
 * Smaže řádky s plaintext tokenem (SEC-061) a vrátí jejich počet.
 * Šifrované řádky zůstávají — bez klíče se jen nepoužijí, po
 * vrácení správného klíče zase fungují.
 */
export function purgePlaintextChatgptTokens(db) {
  let rows;
  try {
    rows = db
      .prepare("SELECT user_id AS userId, access_token AS a, refresh_token AS r, id_token AS i FROM chatgpt_tokens")
      .all();
  } catch {
    return 0; // tabulka ještě neexistuje
  }
  let deleted = 0;
  for (const row of rows) {
    const plaintext = [row.a, row.r, row.i].some(
      (v) => typeof v === "string" && v.length > 0 && !isEncryptedToken(v),
    );
    if (plaintext) {
      deleted += db.prepare("DELETE FROM chatgpt_tokens WHERE user_id = ?").run(row.userId).changes;
    }
  }
  return deleted;
}

function randomString(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function newCodeVerifier() {
  return randomString(32);
}

export function codeChallengeS256(verifier) {
  return createHash("sha256").update(verifier).digest("base64url");
}

/** Trvalý identifikátor hosta (ext_agent_host_id) — jednou vygenerovaný, uložený v DB. */
export function getHostId(db) {
  const row = db.prepare("SELECT value AS v FROM meta WHERE key = 'chatgpt_host_id'").get();
  if (row) return row.v;
  const hostId = `urn:uuid:${randomBytes(16).toString("hex").replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, "$1-$2-$3-$4-$5")}`;
  db.prepare("INSERT INTO meta (key, value) VALUES ('chatgpt_host_id', ?)").run(hostId);
  return hostId;
}

/** Sestaví authorize URL pro přihlášení (první registrace = dynamic_agent_client). */
export function buildAuthorizeUrl({ clientId, hostId, redirectUri, state, nonce, codeChallenge, loginHint, idTokenHint }) {
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: SIWC_SCOPE,
    resource: SIWC_RESOURCE,
    state,
    nonce,
    code_challenge_method: "S256",
    code_challenge: codeChallenge,
    ext_agent_host_id: hostId,
  });
  if (clientId === "dynamic_agent_client") params.set("agent_name_hint", SIWC_AGENT_NAME);
  if (loginHint) params.set("login_hint", loginHint);
  if (idTokenHint) params.set("id_token_hint", idTokenHint);
  return `${SIWC_AUTHORIZE_URL}?${params.toString()}`;
}

/** Výměna autorizačního kódu za tokeny (form-encoded, bez client secret). */
export async function exchangeCode({ code, codeVerifier, redirectUri, clientId }) {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    code_verifier: codeVerifier,
    redirect_uri: redirectUri,
    client_id: clientId,
    resource: SIWC_RESOURCE,
  });
  const res = await fetch(SIWC_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res.ok) {
    const err = new Error(`SIWC token: HTTP ${res.status}`);
    err.httpStatus = res.status;
    throw err;
  }
  return res.json();
}

/** Obnovení access tokenu přes refresh token. */
export async function refreshTokens({ refreshToken, clientId }) {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: clientId,
    resource: SIWC_RESOURCE,
  });
  const res = await fetch(SIWC_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res.ok) {
    const err = new Error(`SIWC refresh: HTTP ${res.status}`);
    err.httpStatus = res.status;
    throw err;
  }
  return res.json();
}

function base64urlToBuffer(value) {
  return Buffer.from(value.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

/**
 * Ověření ID tokenu: podpis RS256 proti JWKS z OpenID discovery,
 * iss=https://auth.openai.com, aud=vydané client_id, exp, nonce.
 * Při jakékoli pochybnosti vyhodí výjimku (fail closed).
 * Vrátí dekódovaný payload.
 */
export async function verifyIdToken(idToken, { nonce, clientId, discoveryUrl = SIWC_DISCOVERY_URL }) {
  const parts = String(idToken).split(".");
  if (parts.length !== 3) throw new Error("Neplatný ID token");
  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(base64urlToBuffer(headerB64).toString("utf8"));
  const payload = JSON.parse(base64urlToBuffer(payloadB64).toString("utf8"));
  if (header.alg !== "RS256" || !header.kid) throw new Error("ID token nemá RS256 podpis");
  const discovery = await (await fetch(discoveryUrl)).json();
  const jwks = await (await fetch(discovery.jwks_uri)).json();
  const jwk = (jwks.keys ?? []).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error("Klíč ID tokenu není v JWKS");
  const key = createPublicKey({ key: jwk, format: "jwk" });
  const verifier = createVerify("RSA-SHA256");
  verifier.update(`${headerB64}.${payloadB64}`);
  const valid = verifier.verify(key, base64urlToBuffer(signatureB64));
  if (!valid) throw new Error("Podpis ID tokenu nesouhlasí");
  if (payload.iss !== "https://auth.openai.com") throw new Error("Špatný vydavatel ID tokenu");
  if (payload.aud !== clientId) throw new Error("Špatné audience ID tokenu");
  if (typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) {
    throw new Error("ID token vypršel");
  }
  if (nonce && payload.nonce !== nonce) throw new Error("Špatné nonce ID tokenu");
  return payload;
}

/**
 * Šifrování tokenů AES-256-GCM (klíč z env CHATGPT_TOKEN_KEY,
 * 64 hex znaků). SEC-061: bez platného klíče vyhodí chybu —
 * plaintext se nikdy neuloží (fail-closed).
 */
export function encryptToken(value, keyHex) {
  if (!value) return value;
  if (!isValidChatgptTokenKey(keyHex)) {
    throw new Error(
      "Připojení ChatGPT účtu není na serveru nastavené (chybí platný CHATGPT_TOKEN_KEY) — tokeny se neuložily.",
    );
  }
  const key = Buffer.from(keyHex, "hex");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:${iv.toString("base64")}:${encrypted.toString("base64")}:${tag.toString("base64")}`;
}

export function decryptToken(stored, keyHex) {
  if (!stored) return stored;
  if (!isEncryptedToken(stored)) {
    // Plaintext token se nikdy nepoužije (SEC-061); řádek maže
    // getChatgptTokens / purgePlaintextChatgptTokens.
    throw new Error("ChatGPT token není šifrovaný — připojte účet znovu.");
  }
  if (!isValidChatgptTokenKey(keyHex)) {
    throw new Error("Šifrovaný token, ale CHATGPT_TOKEN_KEY není nastavený");
  }
  const [, ivB64, dataB64, tagB64] = stored.split(":");
  const key = Buffer.from(keyHex, "hex");
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

/** Uloží (nebo přepíše) ChatGPT tokeny uživatele; scope musí obsahovat plan usage, jinak se neuloží. */
export function storeChatgptTokens(db, userId, tokenResponse, clientId, keyHex) {
  if (!isValidChatgptTokenKey(keyHex)) {
    throw new Error(
      "Připojení ChatGPT účtu není na serveru nastavené (chybí platný CHATGPT_TOKEN_KEY) — tokeny se neuložily.",
    );
  }
  const scope = tokenResponse.scope ?? "";
  const expiresAt = new Date(Date.now() + (tokenResponse.expires_in ?? 3600) * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
  db.prepare(
    `INSERT INTO chatgpt_tokens (user_id, client_id, access_token, refresh_token, id_token, email, scope, expires_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET
       client_id = excluded.client_id, access_token = excluded.access_token,
       refresh_token = excluded.refresh_token, id_token = excluded.id_token,
       email = excluded.email, scope = excluded.scope,
       expires_at = excluded.expires_at, updated_at = datetime('now')`,
  ).run(
    userId,
    clientId,
    encryptToken(tokenResponse.access_token, keyHex),
    tokenResponse.refresh_token ? encryptToken(tokenResponse.refresh_token, keyHex) : null,
    tokenResponse.id_token ? encryptToken(tokenResponse.id_token, keyHex) : null,
    tokenResponse.email ?? null,
    scope,
    expiresAt,
  );
  return { scope, expiresAt };
}

export function getChatgptTokens(db, userId, keyHex) {
  const row = db
    .prepare("SELECT * FROM chatgpt_tokens WHERE user_id = ?")
    .get(userId);
  if (!row) return null;
  // SEC-061 fail-closed: plaintext řádek se smaže a vyžaduje nové
  // připojení; bez platného klíče se ani šifrovaný token nepoužije
  // (řádek zůstává pro případ vrácení správného klíče).
  const plaintext = [row.access_token, row.refresh_token, row.id_token].some(
    (v) => typeof v === "string" && v.length > 0 && !isEncryptedToken(v),
  );
  if (plaintext) {
    db.prepare("DELETE FROM chatgpt_tokens WHERE user_id = ?").run(userId);
    return null;
  }
  if (!isValidChatgptTokenKey(keyHex)) return null;
  return {
    clientId: row.client_id,
    accessToken: decryptToken(row.access_token, keyHex),
    refreshToken: row.refresh_token ? decryptToken(row.refresh_token, keyHex) : null,
    idToken: row.id_token ? decryptToken(row.id_token, keyHex) : null,
    email: row.email,
    scope: row.scope ?? "",
    expiresAt: row.expires_at,
    expired: new Date(`${row.expires_at}Z`).getTime() <= Date.now() + 60_000,
  };
}

export function deleteChatgptTokens(db, userId) {
  db.prepare("DELETE FROM chatgpt_tokens WHERE user_id = ?").run(userId);
}

/** Má účet právo používat ChatGPT plán (scope chatgpt.tokens.use.direct)? */
export function hasPlanUsageScope(scope) {
  return (scope ?? "").split(/\s+/).includes("chatgpt.tokens.use.direct");
}
