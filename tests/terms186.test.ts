import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

/** Výřez souboru mezi dvěma značkami (pro kontrolu „jedna stránka = jedno téma"). */
function slice(src: string, from: string, to: string): string {
  const a = src.indexOf(from);
  assert.ok(a >= 0, `chybí značka ${from}`);
  const b = src.indexOf(to, a + from.length);
  assert.ok(b >= 0, `chybí značka ${to} za ${from}`);
  return src.slice(a, b);
}

test("1.18.6: Podmínky užití jsou rozcestník s 5 kategoriemi (jedna obrazovka = jedno téma)", () => {
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(terms.includes("Podmínky užití — Bezpečně se Samem"), "chybí nadpis podmínek");
  assert.ok(terms.includes("Přečtěte si prosím celé podmínky"), "chybí úvod");
  assert.ok(terms.includes("Poslední\n        aktualizace: 13. prosince 2026, verze {APP_VERSION_LABEL}."), "chybí datum a verze");
  const categories: Array<[string, string, string[]]> = [
    ["O aplikaci", "about", ["1. Úvodní ustanovení", "2. Identifikace poskytovatele", "12. Duševní vlastnictví", "13. Změny Podmínek", "15. Závěrečná ustanovení"]],
    ["Používání", "usage", ["3. Povaha služby", "5. Uživatelé a děti", "6. Práva a povinnosti uživatele", "10. Podněty od uživatelů", "11. Dostupnost, změny a ukončení služby"]],
    ["Soukromí a data", "privacy", ["9. Ochrana osobních údajů (GDPR)"]],
    ["AI dispečer", "ai", ["8. AI dispečer"]],
    ["Odpovědnost a právo", "liability", ["4. Zdravotnický obsah", "7. Odpovědnost poskytovatele", "14. Rozhodné právo, řešení sporů"]],
  ];
  for (const [title, id, points] of categories) {
    assert.ok(terms.includes(`setCategory("${id}")`), `menu: chybí kategorie „${title}"`);
    assert.ok(terms.includes(`category === "${id}"`), `hub: neotevírá kategorii „${title}"`);
    assert.ok(terms.includes(`title="${title}"`), `kategorie: chybí nadpis „${title}"`);
    for (const point of points) {
      assert.ok(terms.includes(point), `kategorie „${title}": chybí bod „${point}"`);
    }
  }
  assert.ok(terms.includes("Zpět na Podmínky užití"), "kategorie: chybí zpět na rozcestník");
  assert.ok(terms.includes("useState<TermsCategoryId | null>"), "chybí stav vybrané kategorie");
  // Každý bod je v souboru právě jednou (žádná duplicita textu).
  for (let n = 1; n <= 15; n++) {
    const count = terms.split(`<h3 id="bod-${n}">${n}.`).length - 1;
    assert.equal(count, 1, `bod ${n} je v souboru ${count}×`);
  }
});

test("1.18.6: každá kategorie podmínek má právě své body, nic cizího", () => {
  const terms = read("src/components/TermsScreen.tsx");
  const about = slice(terms, "function TermsAbout()", "function TermsUsage()");
  for (const point of ["1. Úvodní ustanovení", "2. Identifikace poskytovatele", "12. Duševní vlastnictví", "13. Změny Podmínek", "15. Závěrečná ustanovení"]) {
    assert.ok(about.includes(point), `O aplikaci: chybí „${point}"`);
  }
  assert.ok(!about.includes("8. AI dispečer"), "O aplikaci: AI patří do vlastní kategorie");
  assert.ok(!about.includes("9. Ochrana osobních údajů"), "O aplikaci: GDPR patří do vlastní kategorie");
  const usage = slice(terms, "function TermsUsage()", "function TermsPrivacy()");
  for (const point of ["3. Povaha služby", "5. Uživatelé a děti", "6. Práva a povinnosti uživatele", "10. Podněty od uživatelů", "11. Dostupnost"]) {
    assert.ok(usage.includes(point), `Používání: chybí „${point}"`);
  }
  assert.ok(!usage.includes("7. Odpovědnost poskytovatele"), "Používání: odpovědnost patří do vlastní kategorie");
  const privacy = slice(terms, "function TermsPrivacy()", "function TermsAi()");
  assert.ok(privacy.includes("9. Ochrana osobních údajů (GDPR)"), "Soukromí: chybí bod 9");
  assert.ok(privacy.includes("9.8."), "Soukromí: chybí bod 9.8 o ukládání na server");
  assert.ok(privacy.includes("9.9."), "Soukromí: chybí bod 9.9 o kontaktním formuláři");
  assert.ok(!privacy.includes("8. AI dispečer"), "Soukromí: AI patří do vlastní kategorie");
  const ai = slice(terms, "function TermsAi()", "function TermsLiability()");
  assert.ok(ai.includes("8. AI dispečer"), "AI: chybí bod 8");
  assert.ok(ai.includes("8.5."), "AI: chybí bod 8.5 o volném hovoru");
  assert.ok(ai.includes("Volný hovor s AI dispečerem"), "AI: chybí volný hovor");
  assert.ok(ai.includes("8.7."), "AI: chybí bod 8.7 s tabulkou");
  assert.ok(ai.includes("8.8."), "AI: chybí bod 8.8 o čtení dat");
  assert.ok(ai.includes("<AiProviderTable />"), "AI: chybí tabulka modelů");
  assert.ok(!ai.includes("9. Ochrana osobních údajů"), "AI: GDPR patří do vlastní kategorie");
  const liability = slice(terms, "function TermsLiability()", "function TermsCategory(");
  for (const point of ["4. Zdravotnický obsah", "7. Odpovědnost poskytovatele", "14. Rozhodné právo"]) {
    assert.ok(liability.includes(point), `Odpovědnost: chybí „${point}"`);
  }
  assert.ok(!liability.includes("1. Úvodní ustanovení"), "Odpovědnost: úvod patří do vlastní kategorie");
});

test("1.18.6: znění podmínek se nezměnilo — všechny body, křížové odkazy a verze", () => {
  const terms = read("src/components/TermsScreen.tsx");
  // Křížové odkazy na oddíly platí dál (číslování bodů zůstalo).
  // §1.4 odkazuje na oddíl 5 (dohled rodiče), ne na oddíl 4 (zdravotnický obsah).
  for (const ref of ["viz oddíl 5", "podle oddílu 2", "viz oddíl 9", "viz oddíl 10", "viz oddíl 11", "podle oddílu 13", "bodu 8.3", "bodu 8.6", "bodu 9.8"]) {
    assert.ok(terms.includes(ref), `podmínky: chybí křížový odkaz „${ref}"`);
  }
  assert.ok(terms.includes("Jiří Šár, fyzická"), "podmínky: chybí identifikace poskytovatele");
  assert.ok(terms.includes("nemá IČO"), "podmínky: chybí IČO");
  assert.ok(terms.includes("APP_VERSION_LABEL"), "podmínky: verze není 1.18.6 beta");
  assert.ok(!terms.includes("tel:"), "podmínky: žádný tel: odkaz");
  assert.ok(terms.includes("AiProviderTable"), "podmínky: chybí tabulka modelů");
  assert.ok(existsSync(join(root, "src/components/TermsScreen.tsx")), "chybí TermsScreen.tsx");
});
