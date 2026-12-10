import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_VERSION, APP_VERSION_LABEL, CHANGELOG } from "../src/data/changelog";

/**
 * Zviditelnění AI dispečera (1.15.1) — statické kontroly nad zdroji.
 *
 * Běží přes `npm test` (run-tests.mjs bundluje esbuildem a pouští
 * `node --test` z kořene projektu). Chování v prohlížeči (kliknutí
 * z menu Více a z landingu do Nastavení/AI, box v nápovědě, pole
 * na klíč a test připojení) ověřuje `scripts/jsdom-check.mjs`
 * nad skutečným buildem.
 */

/* Test runner bundluje testy esbuildem do /tmp a spouští je odtud,
   takže import.meta.url na projekt neukazuje — kořen se hledá
   mezi cwd (npm test se pouští z kořene projektu) a umístěním
   zdrojového testu. */
const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("1.15.1: verze 1.15.1 beta všude", () => {
  assert.equal(APP_VERSION, "1.15.1");
  assert.equal(APP_VERSION_LABEL, "1.15.1 beta");
  assert.ok(CHANGELOG[0].version.startsWith("1.15.1"), "první záznam changelogu není 1.15.1");
  assert.ok(
    CHANGELOG[0].changes[0].includes("AI dispečer (Gemini) je teď vidět"),
    "changelog 1.15.1 nepopisuje zviditelnění AI dispečera",
  );
  const pkg = JSON.parse(read("package.json")) as { version: string };
  assert.equal(pkg.version, "1.15.1");
  assert.ok(read("CHANGELOG.md").includes("## 1.15.1 beta"), "CHANGELOG.md nemá 1.15.1 beta");
});

test("1.15.1: menu Více má přímou položku AI dispečer", () => {
  const more = read("src/components/MoreScreen.tsx");
  assert.ok(more.includes("AI dispečer (Gemini)"), "Více: chybí položka AI dispečer");
  assert.ok(
    more.includes("Živé odpovědi místo předpřipravených — klíč zdarma"),
    "Více: chybí podtext AI položky",
  );
  assert.ok(more.includes("onAiSettings"), "Více: chybí prop onAiSettings");
});

test("1.15.1: landing odkazuje na AI nastavení", () => {
  const landing = read("src/components/LandingScreen.tsx");
  assert.ok(
    landing.includes("AI dispečer — živé odpovědi dispečera (Gemini zdarma)"),
    "landing: chybí zmínka o AI dispečerovi",
  );
  assert.ok(landing.includes("Jak získat klíč"), "landing: chybí odkaz Jak získat klíč");
  assert.ok(landing.includes("onAiSettings"), "landing: chybí prop onAiSettings");
});

test("1.15.1: nápověda má box nahoře a kotvy na AI sekce", () => {
  const help = read("src/components/HelpScreen.tsx");
  assert.ok(
    help.includes("AI dispečer (Gemini): zapnutí a klíč zdarma"),
    "nápověda: chybí box o AI dispečerovi nahoře",
  );
  assert.ok(help.includes('id="gemini-key-guide"'), "nápověda: chybí id návodu na klíč");
  assert.ok(help.includes('id="ai-dispecer-help"'), "nápověda: chybí id AI sekce");
  assert.ok(help.includes("onAiSettings"), "nápověda: chybí prop onAiSettings");
  assert.ok(help.includes("initialSection"), "nápověda: chybí prop initialSection");
});

test("1.15.1: nastavení má AI sekci hned za kartou, se stavem a id", () => {
  const settings = read("src/components/SettingsScreen.tsx");
  assert.ok(settings.includes('id="ai-dispecer"'), "nastavení: chybí id ai-dispecer");
  assert.ok(settings.includes("initialSection"), "nastavení: chybí prop initialSection");
  assert.ok(settings.includes('onHelp("gemini-key")'), "nastavení: odkaz na klíč nevede na návod");
  assert.ok(settings.includes("Stav:"), "nastavení: chybí řádek se stavem AI");
  assert.ok(settings.includes("vložen"), "nastavení: stav neukazuje, zda je klíč vložen");
  // AI sekce je hned za krizovou kartou — před záchrannou brzdou i vzhledem.
  const aiIdx = settings.indexOf('id="ai-dispecer"');
  assert.ok(aiIdx >= 0 && aiIdx < settings.indexOf("Záchranná brzda"), "AI sekce není před ostatními volbami");
  assert.ok(aiIdx < settings.indexOf("<ThemeSettingsPanel value={theme}"), "AI sekce není před vzhledem");
});

test("1.15.1: App propojuje přímé vstupy do AI sekcí", () => {
  const app = read("src/App.tsx");
  assert.ok(app.includes('section: "ai"'), "App: nikde se neotevírá nastavení na sekci AI");
  assert.ok(app.includes("initialSection={screen.section}"), "App: section se nepředává do obrazovek");
  assert.ok(app.includes("onAiSettings"), "App: onAiSettings není zapojený");
  const types = read("src/types.ts");
  assert.ok(types.includes('section?: "ai"'), "types: settings nemá section ai");
  assert.ok(types.includes('section?: "gemini-key"'), "types: help nemá section gemini-key");
});

test("1.15.1: v nových textech není žádný tel: odkaz", () => {
  for (const p of [
    "src/components/MoreScreen.tsx",
    "src/components/LandingScreen.tsx",
    "src/components/HelpScreen.tsx",
    "src/components/SettingsScreen.tsx",
  ]) {
    assert.ok(!read(p).includes("tel:"), `${p}: obsahuje tel:`);
  }
});
