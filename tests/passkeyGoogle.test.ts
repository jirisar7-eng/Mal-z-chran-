import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { b64urlToBuffer, bufferToB64url, isPasskeySupported } from "../src/lib/passkey";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("passkey: base64url převod tam a zpět", () => {
  const original = new Uint8Array([0, 1, 2, 250, 251, 252, 253, 254, 255]);
  const encoded = bufferToB64url(original.buffer);
  assert.match(encoded, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(new Uint8Array(b64urlToBuffer(encoded)), original);
});

test("passkey: bez prohlížeče není podporovaná (fallback e-mail)", () => {
  assert.equal(isPasskeySupported(), false);
});

test("účet: tlačítka Přihlásit passkey / Přidat passkey, Google jen když je nastavený", () => {
  const login = read("src/components/settings/account/SettingsAccountLogin.tsx");
  assert.match(login, /Přihlásit passkey/);
  assert.match(login, /Přidat passkey/);
  assert.match(login, /googleEnabled && \(/);
  assert.match(login, /Přihlásit přes Google/);
  // Fallback e-mail + heslo zůstává.
  assert.match(login, /Založit účet/);
  assert.match(login, /Přihlásit se/);
  const lib = read("src/lib/passkey.ts");
  assert.match(lib, /\/api\/auth\/passkey\/login\/verify/);
  assert.match(lib, /\/api\/auth\/passkey\/register\/verify/);
  assert.match(lib, /\/api\/auth\/google\/status/);
  assert.match(lib, /\/api\/auth\/google\/exchange/);
});
