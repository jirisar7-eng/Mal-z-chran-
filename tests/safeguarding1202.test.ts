import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const candidates = [process.cwd(), join(dirname(fileURLToPath(import.meta.url)), "..")];
const root = candidates.find((c) => existsSync(join(c, "src", "lib", "serverAi.ts")));
assert.ok(root, "kořen projektu nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

test("Safeguarding: prohlášení zákonného zástupce v registraci CZ+SK", () => {
  const login = read("src/components/settings/account/SettingsAccountLogin.tsx");
  assert.ok(login.includes("set-account-parent-guardian"));
  assert.ok(login.includes("Jsem dospělý rodič nebo zákonný zástupce"));
  assert.ok(read("src/lib/i18n.ts").includes("Som dospelý rodič alebo zákonný zástupca"));
  const api = read("src/lib/serverAi.ts");
  assert.ok(api.includes("parentGuardianDeclaration"));
  assert.ok(api.includes("ČR do 15 let, SR do 16 let"));
});

test("Safeguarding: evidence souhlasu posílá jazyk, zemi a prohlášení", () => {
  const api = read("src/lib/serverAi.ts");
  assert.ok(api.includes('country: language === "sk" ? "sk" : "cz"'));
  assert.ok(api.includes("parentGuardianDeclaration: consent === true ? true : undefined"));
});

test("Safeguarding: web CZ+SK zákaz soukromého kontaktu a školení podle role", () => {
  const cz = read("prezentace/dobrovolnici.html");
  const sk = read("prezentace/sk/dobrovolnici.html");
  assert.ok(cz.includes("Žádná role neopravňuje ke kontaktu s dítětem"));
  assert.ok(cz.includes("Školení a ověření podle role"));
  assert.ok(sk.includes("Žiadna rola neoprávňuje na kontakt s dieťaťom"));
  assert.ok(sk.includes("Školenie a overenie podľa roly"));
  assert.ok(read("prezentace/administrace-dobrovolniku.html").includes("soukromý kontakt s dítětem je zakázaný"));
  assert.ok(read("prezentace/sk/administrace-dobrovolniku.html").includes("súkromný kontakt s dieťaťom je zakázaný"));
});

test("GDPR: věk souhlasu ČR 15 / SR 16 a evidence v ochraně údajů CZ+SK", () => {
  assert.ok(read("prezentace/ochrana-osobnich-udaju.html").includes("v ČR od 15 let"));
  assert.ok(read("prezentace/ochrana-osobnich-udaju.html").includes("na Slovensku od 16 let"));
  assert.ok(read("prezentace/sk/ochrana-osobnich-udaju.html").includes("na Slovensku od 16 rokov"));
  assert.ok(read("prezentace/sk/podminky.html").includes("16 rokov na Slovensku"));
  assert.ok(read("prezentace/ochrana-osobnich-udaju.html").includes("prohlášení zákonného zástupce"));
});

test("DPIA a safeguarding dokumenty existují a netvrdí schválení", () => {
  const dpia = read("docs/dpia-ai-trezor-2026-12-14.md");
  assert.ok(dpia.includes("čl. 35"));
  assert.ok(dpia.includes("DRAFT"));
  assert.ok(dpia.includes("neprošlo odbornou ani právní revizí"));
  const policy = read("docs/safeguarding-dobrovolnici-2026-12-14.md");
  assert.ok(policy.includes("Zákaz soukromého kontaktu s dítětem"));
  assert.ok(policy.includes("neprošlo odbornou ani právní"));
});
