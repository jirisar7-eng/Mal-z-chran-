/**
 * Regresní testy rozsahu B 1.18.18 (audit 1.18.17):
 * UCET-025 ChatGPT authorize poctivě 503, UCET-027 souhlas
 * s podmínkami při registraci (i přes Google) uložený čas+verze,
 * UCET-019 publishConsent v pending podnětech pro admina,
 * API-018 tělo nad limit 413, API-020 AI validátor pustí
 * legitimní otázku o čísle 150 a dál blokuje tvrzení o volání.
 * Google je mock (token + JWKS lokálně) jako v test-passkey-google.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { generateKeyPairSync, sign as cryptoSign } from "node:crypto";
import { validateServerReply } from "./server/aiServer.mjs";
import { TERMS_VERSION } from "./server/auth.mjs";

// ── Mock Google ────────────────────────────────────────────────────
const googleKeys = generateKeyPairSync("rsa", { modulusLength: 2048 });
const googleJwk = {
  ...googleKeys.publicKey.export({ format: "jwk" }),
  kid: "test1",
  alg: "RS256",
  use: "sig",
};
let expectedNonce = "";
const mockGoogle = createServer((req, res) => {
  if (req.url === "/jwks") {
    res.setHeader("content-type", "application/json");
    return res.end(JSON.stringify({ keys: [googleJwk] }));
  }
  if (req.url === "/token" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const header = Buffer.from(
        JSON.stringify({ alg: "RS256", kid: "test1", typ: "JWT" }),
      ).toString("base64url");
      const payload = Buffer.from(
        JSON.stringify({
          iss: "https://accounts.google.com",
          aud: "test-client",
          exp: Math.floor(Date.now() / 1000) + 600,
          nonce: expectedNonce,
          sub: "google-sub-ucet1818",
          email: "novy-google@example.cz",
          email_verified: true,
        }),
      ).toString("base64url");
      const signature = cryptoSign(
        "sha256",
        Buffer.from(`${header}.${payload}`),
        googleKeys.privateKey,
      ).toString("base64url");
      res.setHeader("content-type", "application/json");
      res.end(
        JSON.stringify({
          access_token: "mock-access",
          id_token: `${header}.${payload}.${signature}`,
        }),
      );
    });
    return;
  }
  res.statusCode = 404;
  res.end("{}");
});
await new Promise((r) => mockGoogle.listen(0, "127.0.0.1", r));
const mockBase = `http://127.0.0.1:${mockGoogle.address().port}`;

const tmp = mkdtempSync(join(tmpdir(), "mz-ucet1818-"));
process.env.DATA_DIR = tmp;
process.env.ADMIN_TOKEN = "test-admin-token";
process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.GOOGLE_CLIENT_SECRET = "test-secret";
process.env.GOOGLE_TOKEN_URL = `${mockBase}/token`;
process.env.GOOGLE_JWKS_URL = `${mockBase}/jwks`;

const { createApp } = await import("./server.mjs");
const server = await new Promise((resolve) => {
  const s = createApp().listen(0, "127.0.0.1", () => resolve(s));
});
const base = `http://127.0.0.1:${server.address().port}`;

test.after(() => {
  server.close();
  mockGoogle.close();
  rmSync(tmp, { recursive: true, force: true });
});

async function req(path, options = {}) {
  const res = await fetch(`${base}${path}`, {
    redirect: "manual",
    ...options,
    headers: { "content-type": "application/json", ...(options.headers ?? {}) },
  });
  const text = await res.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    // redirect bez JSON těla
  }
  return { status: res.status, body, location: res.headers.get("location") };
}
const post = (path, data, headers) =>
  req(path, { method: "POST", body: JSON.stringify(data), headers });

function dbRow(sql, ...params) {
  const db = new DatabaseSync(join(tmp, "maly-zachranar.db"));
  const row = db.prepare(sql).get(...params);
  db.close();
  return row;
}

test("UCET-027: registrace bez souhlasu s podmínkami 400, účet nevznikne", async () => {
  const noTerms = await post("/api/auth/register", {
    email: "bez-souhlasu@example.cz",
    password: "heslo12345",
  });
  assert.equal(noTerms.status, 400);
  assert.equal(noTerms.body.code, "terms_not_accepted");

  const wrongVersion = await post("/api/auth/register", {
    email: "bez-souhlasu@example.cz",
    password: "heslo12345",
    termsAccepted: true,
    termsVersion: "podminky-stare",
  });
  assert.equal(wrongVersion.status, 400);
  assert.equal(wrongVersion.body.code, "terms_not_accepted");

  const falseAccepted = await post("/api/auth/register", {
    email: "bez-souhlasu@example.cz",
    password: "heslo12345",
    termsAccepted: false,
    termsVersion: TERMS_VERSION,
  });
  assert.equal(falseAccepted.status, 400);

  assert.equal(
    dbRow("SELECT id FROM users WHERE email = ?", "bez-souhlasu@example.cz"),
    undefined,
  );
});

test("UCET-027: registrace se souhlasem uloží čas a verzi podmínek", async () => {
  const reg = await post("/api/auth/register", {
    email: "se-souhlasem@example.cz",
    password: "heslo12345",
    termsAccepted: true,
    termsVersion: TERMS_VERSION,
  });
  assert.equal(reg.status, 201, JSON.stringify(reg.body));
  assert.equal(reg.body.termsVersion, TERMS_VERSION);
  const row = dbRow(
    "SELECT terms_accepted_at AS at, terms_version AS version FROM users WHERE email = ?",
    "se-souhlasem@example.cz",
  );
  assert.ok(row.at, "terms_accepted_at musí být vyplněný");
  assert.equal(row.version, TERMS_VERSION);
});

test("UCET-027: existující účet bez souhlasu má NULL a přihlášení dál funguje", async () => {
  // Simulace účtu z doby před souhlasem: sloupce existují, hodnoty NULL.
  const db = new DatabaseSync(join(tmp, "maly-zachranar.db"));
  const cols = db
    .prepare("SELECT name FROM pragma_table_info('users')")
    .all()
    .map((r) => r.name);
  assert.ok(cols.includes("terms_accepted_at"));
  assert.ok(cols.includes("terms_version"));
  db.close();
  const row = dbRow(
    "SELECT terms_accepted_at AS at, terms_version AS version FROM users WHERE email = ?",
    "se-souhlasem@example.cz",
  );
  assert.ok(row.at);
  // Účet založený přímo v DB bez souhlasu (jako před migrací).
  const reg = await post("/api/auth/register", {
    email: "stary@example.cz",
    password: "heslo12345",
    termsAccepted: true,
    termsVersion: TERMS_VERSION,
  });
  assert.equal(reg.status, 201);
  const db2 = new DatabaseSync(join(tmp, "maly-zachranar.db"));
  db2
    .prepare("UPDATE users SET terms_accepted_at = NULL, terms_version = NULL WHERE email = ?")
    .run("stary@example.cz");
  db2.close();
  const login = await post("/api/auth/login", {
    email: "stary@example.cz",
    password: "heslo12345",
  });
  assert.equal(login.status, 200);
});

test("UCET-025: ChatGPT authorize ověřenému účtu poctivě 503, status available:false", async () => {
  const reg = await post("/api/auth/register", {
    email: "chatgpt@example.cz",
    password: "heslo12345",
    termsAccepted: true,
    termsVersion: TERMS_VERSION,
  });
  assert.equal(reg.status, 201);
  const db = new DatabaseSync(join(tmp, "maly-zachranar.db"));
  db.prepare("UPDATE users SET email_verified_at = datetime('now') WHERE email = ?").run(
    "chatgpt@example.cz",
  );
  db.close();
  const headers = { authorization: `Bearer ${reg.body.token}` };
  const authorize = await req("/api/oauth/chatgpt/authorize", { headers });
  assert.equal(authorize.status, 503);
  assert.equal(authorize.body.code, "chatgpt_not_available");
  assert.equal(authorize.body.authorizeUrl, undefined);
  assert.match(authorize.body.error, /12\. 12\. 2026/);
  assert.match(authorize.body.error, /4\. čtvrtletí/);
  const status = await req("/api/oauth/chatgpt/status", { headers });
  assert.equal(status.status, 200);
  assert.equal(status.body.available, false);
  assert.equal(status.body.connected, false);
});

test("API-018: tělo nad limit 16 kB vrací 413, ne 500", async () => {
  const big = await req("/api/feedback", {
    method: "POST",
    body: JSON.stringify({ text: "x".repeat(20000), publishConsent: false }),
  });
  assert.equal(big.status, 413);
  assert.equal(big.body.ok, false);
});

test("UCET-019: pending podněty pro admina nesou publishConsent", async () => {
  const pub = await post("/api/feedback", { text: "Veřejný podnět", publishConsent: true });
  assert.equal(pub.status, 201);
  const priv = await post("/api/feedback", { text: "Soukromý podnět", publishConsent: false });
  assert.equal(priv.status, 201);
  const pending = await req("/api/feedback/pending", {
    headers: { "x-admin-token": "test-admin-token" },
  });
  assert.equal(pending.status, 200);
  const byText = Object.fromEntries(pending.body.feedback.map((f) => [f.text, f.publishConsent]));
  assert.equal(byText["Veřejný podnět"], true);
  assert.equal(byText["Soukromý podnět"], false);
});

test("API-020: legitimní otázka o 150 projde, tvrzení o volání dál blokované", () => {
  assert.equal(validateServerReply("Které číslo zavoláš, když hoří? 150.").ok, true);
  assert.equal(validateServerReply("Zavolej 150, když hoří.").ok, true);
  assert.equal(validateServerReply("Voláš na číslo 150?").ok, true);
  assert.equal(validateServerReply("Volám hasiče.").ok, false);
  assert.equal(validateServerReply("Zavolám sanitku.").ok, false);
  assert.equal(validateServerReply("Po hovoru jim zavoláme spolu.").ok, false);
  assert.equal(validateServerReply("Někdo už volá pomoc.").ok, false);
  assert.equal(validateServerReply("Sanitka už jede.").ok, false);
});

async function googleCallback(termsQuery) {
  const start = await req(`/api/auth/google/start${termsQuery}`);
  assert.equal(start.status, 302);
  const url = new URL(start.location);
  expectedNonce = url.searchParams.get("nonce");
  const state = url.searchParams.get("state");
  return req(`/api/auth/google/callback?code=auth-code&state=${encodeURIComponent(state)}`);
}

test("UCET-027: Google bez souhlasu nový účet nezaloží, se souhlasem ano a uloží ho", async () => {
  const noTerms = await googleCallback("");
  assert.equal(noTerms.status, 302);
  const errHash = new URL(noTerms.location, base).hash;
  assert.match(decodeURIComponent(errHash), /google_error=/);
  assert.match(decodeURIComponent(errHash), /podmínky/);
  assert.equal(
    dbRow("SELECT id FROM users WHERE email = ?", "novy-google@example.cz"),
    undefined,
  );

  const withTerms = await googleCallback(
    `?termsVersion=${encodeURIComponent(TERMS_VERSION)}`,
  );
  assert.equal(withTerms.status, 302);
  const hash = new URL(withTerms.location, base).hash;
  assert.match(hash, /google_code=/);
  const row = dbRow(
    "SELECT terms_accepted_at AS at, terms_version AS version FROM users WHERE email = ?",
    "novy-google@example.cz",
  );
  assert.ok(row.at, "souhlas z Google registrace musí být uložený");
  assert.equal(row.version, TERMS_VERSION);
});
