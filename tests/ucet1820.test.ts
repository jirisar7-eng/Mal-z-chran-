/**
 * Regresní test 1.18.20: po ověření e-mailu obrazovka Účet
 * rodiče ukazuje zprávu „E-mail je ověřený… z bezpečnostních
 * důvodů jsme vás odhlásili — přihlaste se prosím znovu“.
 * Po následném úspěšném přihlášení se tahle stará zpráva
 * (i analogická zpráva z resetu hesla) musí skrýt — stav se
 * vyčistí — aby obrazovka zároveň netvrdila „Přihlášeno.“
 * i výzvu k přihlášení. Texty CZ+SK se nemění, jen logika.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const loginSrc = readFileSync(
  "src/components/settings/account/SettingsAccountLogin.tsx",
  "utf8",
);

test("1.18.20: clearStaleAuthMsgs maže zprávu ověření i resetu hesla", () => {
  assert.match(
    loginSrc,
    /const clearStaleAuthMsgs = \(\) => \{\s*setVerifyMsg\(null\);\s*setResetMsg\(null\);\s*\};/,
  );
});

test("1.18.20: úspěšné přihlášení e-mailem a heslem maže starou zprávu", () => {
  assert.match(
    loginSrc,
    /const loggedIn = await loginParent\(base, accountEmail\.trim\(\), accountPassword\);\s*clearStaleAuthMsgs\(\);/,
  );
});

test("1.18.20: úspěšné přihlášení passkey maže starou zprávu", () => {
  assert.match(
    loginSrc,
    /const result = await loginWithPasskey\(base, accountEmail\);\s*clearStaleAuthMsgs\(\);/,
  );
});

test("1.18.20: úspěšný návrat z Google maže starou zprávu", () => {
  assert.match(
    loginSrc,
    /if \(result && "email" in result\) \{\s*clearStaleAuthMsgs\(\);/,
  );
});

test("1.18.20: úspěšná registrace maže starou zprávu", () => {
  assert.match(
    loginSrc,
    /const registered = await registerParent\([\s\S]*?\);\s*clearStaleAuthMsgs\(\);/,
  );
});

test("1.18.20: čištění je ve všech čtyřech cestách přihlášení/registrace", () => {
  const calls = loginSrc.match(/clearStaleAuthMsgs\(\)/g) ?? [];
  assert.equal(calls.length, 4);
});

test("1.18.20: zpráva po ověření e-mailu zůstává beze změny textu", () => {
  assert.match(
    loginSrc,
    /E-mail je ověřený\. Děkujeme\. Z bezpečnostních důvodů jsme vás odhlásili — přihlaste se prosím znovu e-mailem a heslem níže\./,
  );
  // Zpráva se dál nastavuje po ověření a vykresluje, dokud
  // ji úspěšné přihlášení nevyčistí.
  assert.match(loginSrc, /setVerifyMsg\(\s*result\.message \?\?/);
  assert.match(loginSrc, /\{verifyMsg && \(/);
});
