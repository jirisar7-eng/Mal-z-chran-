import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  GUIDE_DONE_KEY,
  GUIDE_OFFERED_KEY,
  GUIDE_STEP_KEY,
  GUIDE_TOTAL_STEPS,
  clearGuideProgress,
  hasGuideBeenOffered,
  isGuideDone,
  loadGuideStep,
  markGuideDone,
  markGuideOffered,
  saveGuideStep,
  shouldOfferGuide,
} from "../src/lib/parentsGuide";
import { GUIDE_STEPS } from "../src/data/parentsGuideSteps";

/**
 * Průvodce pro rodiče 1.18.3 — kroky v pořadí, přeskočení, uložení
 * postupu, nenabízení po dokončení, napojení na úvodní obrazovku
 * a nápovědu. Vykreslení v prohlížeči ověřuje jsdom-check nad buildem.
 */

function installFakeStorage() {
  const store = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  return store;
}

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("1.18.3 guide: 7 kroků v daném pořadí, každý jedno téma", () => {
  assert.equal(GUIDE_TOTAL_STEPS, 7);
  assert.equal(GUIDE_STEPS.length, 7);
  assert.deepEqual(
    GUIDE_STEPS.map((s) => s.id),
    ["profiles", "address", "ai", "sound", "appearance", "pin", "privacy"],
  );
  for (const step of GUIDE_STEPS) {
    assert.ok(step.title.length > 0, `${step.id}: chybí nadpis`);
    assert.ok(step.intro.length > 0, `${step.id}: chybí úvod`);
    assert.equal(step.points.length, 3, `${step.id}: krok nemá právě 3 body`);
    assert.deepEqual(
      step.points.map((p) => p.label),
      ["Co to je", "Co nastavit", "Proč to tak je"],
      `${step.id}: body nejsou co / co nastavit / proč`,
    );
    assert.ok(step.where.length > 0, `${step.id}: chybí cesta, kde to najdete`);
    assert.ok(step.where.includes("Více") || step.where.includes("prvním vstupu"), `${step.id}: cesta nevede z „Více"`);
  }
});

test("1.18.3 guide: texty odpovídají skutečnému chování aplikace", () => {
  const all = GUIDE_STEPS.map((s) => `${s.title} ${s.intro} ${s.points.map((p) => p.text).join(" ")}`).join("\n");
  // Profily: vlastní pokrok, přepnutí bez PINu, správa jen po odemčení.
  assert.ok(all.includes("Hraje vždycky jen aktivní profil"));
  assert.ok(all.includes("Poslední profil smazat nejde"));
  // Adresa a tahák: jméno/telefon/e-mail nikdy ven, adresa k AI jen při zapnutém AI, zdravotní poznámky se mažou.
  assert.ok(all.includes("Jméno, telefon a e-mail se nikam neposílají nikdy"));
  assert.ok(all.includes("Adresa z taháku se k AI dispečerovi může dostat jen když je AI zapnuté"));
  assert.ok(!all.includes("údaje z taháku se nikam neposílají, ani do AI dispečera"), "adresa smí k AI při zapnutém AI — nesmí se tvrdit opak");
  assert.ok(all.includes("když povolení vypnete, text poznámek se smaže"));
  // AI: výchozí Groq a Cloudflare netrénují, klíč jen v zařízení, pojistka „už jede".
  assert.ok(all.includes("Groq a Cloudflare"));
  assert.ok(all.includes("netrénují na datech z hovoru"));
  assert.ok(all.includes("AI nikdy netvrdí, že pomoc je na cestě"));
  assert.ok(all.includes("Jméno, telefon a e-mail dítěte se do AI nikdy neposílají"));
  // Zvuk: předčítání výchozí zapnuto, klidný režim nevypíná hlas, brzdy nejsou chyba.
  assert.ok(all.includes("Předčítání je výchozí zapnuté"));
  assert.ok(all.includes("Klidný režim vypne animace, na hlas nemá vliv"));
  assert.ok(all.includes("nepočítá se to jako chyba a neubírá hvězdičku"));
  assert.ok(all.includes("funguje jen v Chrome a Edge"));
  // Vzhled: ukládá se pro aktivní profil, změna se ukládá hned (1.18.24).
  assert.ok(all.includes("Změna se hned ukáže a hned se uloží"));
  assert.ok(all.includes("pro aktivní profil"));
  // PIN: 4 číslice, hash se solí, 5 pokusů / 30 s, reset jen přes účet.
  assert.ok(all.includes("hash") && all.includes("solí"));
  assert.ok(all.includes("po 5 pokusech je pauza 30 sekund"));
  assert.ok(all.includes("přes přihlášení k rodičovskému účtu"));
  assert.ok(all.includes("Trénink ani tahák se nezamykají"));
  // Soukromí: součty všem, max. 2 roky, vypnutí zastaví jen otisk (1.18.21).
  assert.ok(all.includes("nejvýš 2 roky"));
  assert.ok(all.includes("anonymní součty běží dál a zastaví se jen otisk"));
  // Synchronizace existuje od 1.18.22 — průvodce ji popisuje poctivě jako volitelnou se souhlasem (1.18.24).
  assert.ok(all.includes("Synchronizace dat na server je jen se souhlasem rodiče"), "průvodce musí popsat synchronizaci se souhlasem");
});

test("1.18.3 guide: výchozí stav — krok 0, nenabídnuto, nedokončeno", () => {
  installFakeStorage();
  assert.equal(loadGuideStep(), 0);
  assert.equal(isGuideDone(), false);
  assert.equal(hasGuideBeenOffered(), false);
  assert.equal(shouldOfferGuide(), true);
  assert.equal(GUIDE_STEP_KEY, "mz_parents_guide_step");
  assert.equal(GUIDE_DONE_KEY, "mz_parents_guide_done");
  assert.equal(GUIDE_OFFERED_KEY, "mz_parents_guide_offered");
});

test("1.18.3 guide: uložení postupu — krok se uloží a dá se pokračovat", () => {
  const store = installFakeStorage();
  saveGuideStep(3);
  assert.equal(store.get(GUIDE_STEP_KEY), "3");
  assert.equal(loadGuideStep(), 3);
  saveGuideStep(6);
  assert.equal(loadGuideStep(), 6);
});

test("1.18.3 guide: poškozená nebo mimo rozsah hodnota = krok 0", () => {
  const store = installFakeStorage();
  store.set(GUIDE_STEP_KEY, "nonsense");
  assert.equal(loadGuideStep(), 0);
  store.set(GUIDE_STEP_KEY, "99");
  assert.equal(loadGuideStep(), 0);
  store.set(GUIDE_STEP_KEY, "-2");
  assert.equal(loadGuideStep(), 0);
  saveGuideStep(99);
  assert.equal(loadGuideStep(), GUIDE_TOTAL_STEPS - 1);
});

test("1.18.3 guide: přeskočení — nabídka už se neopakuje, krok zůstává uložený", () => {
  const store = installFakeStorage();
  saveGuideStep(2);
  markGuideOffered();
  assert.equal(hasGuideBeenOffered(), true);
  assert.equal(shouldOfferGuide(), false);
  assert.equal(loadGuideStep(), 2, "po přeskočení se krok nesmí ztratit");
  assert.equal(store.get(GUIDE_OFFERED_KEY), "1");
});

test("1.18.3 guide: po dokončení se už sám nenabízí a krok se smaže", () => {
  const store = installFakeStorage();
  saveGuideStep(6);
  markGuideDone();
  assert.equal(isGuideDone(), true);
  assert.equal(shouldOfferGuide(), false);
  assert.equal(store.get(GUIDE_STEP_KEY), undefined);
  assert.equal(loadGuideStep(), 0, "po dokončení se příště začíná od začátku");
});

test("1.18.3 guide: smazání postupu = zase nenabídnuto a nedokončeno", () => {
  installFakeStorage();
  saveGuideStep(4);
  markGuideOffered();
  markGuideDone();
  clearGuideProgress();
  assert.equal(loadGuideStep(), 0);
  assert.equal(isGuideDone(), false);
  assert.equal(hasGuideBeenOffered(), false);
  assert.equal(shouldOfferGuide(), true);
});

test("1.18.3 guide: bez localStorage nespadne (load i save)", () => {
  delete (globalThis as Record<string, unknown>).localStorage;
  assert.equal(loadGuideStep(), 0);
  assert.equal(shouldOfferGuide(), true);
  saveGuideStep(2);
  markGuideOffered();
  markGuideDone();
  clearGuideProgress();
});

test("1.18.3 guide: komponenta — Přeskočit na každém kroku, SVG ikony, žádné emoji", () => {
  const src = read("src/components/ParentsGuide.tsx");
  assert.ok(src.includes("Přeskočit"), "ParentsGuide: chybí Přeskočit");
  assert.ok(src.includes("Krok {step + 1} ze {GUIDE_STEPS.length}"), "ParentsGuide: chybí počítadlo kroků");
  assert.ok(src.includes("Hotovo"), "ParentsGuide: chybí Hotovo na posledním kroku");
  assert.ok(src.includes("Další"), "ParentsGuide: chybí Další");
  assert.ok(src.includes("GUIDE_STEPS"), "ParentsGuide: nevykresluje kroky z dat");
  assert.ok(src.includes("saveGuideStep"), "ParentsGuide: neukládá postup");
  assert.ok(src.includes("MenuIcons"), "ParentsGuide: ikony nejsou SVG z MenuIcons");
  assert.ok(!src.includes("🏠") && !src.includes("🤖") && !src.includes("🔊") && !src.includes("🎨") && !src.includes("🔒"), "ParentsGuide: emoji jako ikony");
  const steps = read("src/data/parentsGuideSteps.ts");
  assert.ok(!steps.includes("🏠") && !steps.includes("🤖") && !steps.includes("🔊") && !steps.includes("🎨") && !steps.includes("🔒"), "data kroků: emoji");
});

test("1.18.3 guide: App nabídne průvodce po úvodní obrazovce při prvním spuštění", () => {
  const app = read("src/App.tsx");
  assert.ok(app.includes("ParentsGuide"), "App: nevykresluje ParentsGuide");
  assert.ok(app.includes("shouldOfferGuide"), "App: nekontroluje, jestli se má průvodce nabídnout");
  assert.ok(app.includes("markGuideOffered"), "App: neoznačí nabídnutí průvodce");
  assert.ok(app.includes("markGuideDone"), "App: neoznačí dokončení průvodce");
  assert.ok(app.includes("guideOpen"), "App: chybí stav průvodce");
  assert.ok(app.includes("onShowGuide"), "App: nepředává otevření průvodce do nápovědy");
  assert.ok(app.includes('section: "address"'), "App: průvodce neumí otevřít Adresu a tahák");
  assert.ok(app.includes('section: "sound"'), "App: průvodce neumí otevřít Zvuk a hovor");
  assert.ok(app.includes('section: "appearance"'), "App: průvodce neumí otevřít Vzhled");
  assert.ok(app.includes('section: "privacy"'), "App: průvodce neumí otevřít Soukromí a data");
});

test("1.18.3 guide: nápověda Začínáme — průvodce znovu k nalezení", () => {
  const helpStart = read("src/components/help/HelpStart.tsx");
  assert.ok(helpStart.includes("Průvodce pro rodiče"), "HelpStart: chybí Průvodce pro rodiče");
  assert.ok(helpStart.includes("onShowGuide"), "HelpStart: chybí prop onShowGuide");
  const help = read("src/components/HelpScreen.tsx");
  assert.ok(help.includes("onShowGuide"), "HelpScreen: nepředává onShowGuide");
  assert.ok(read("src/components/SettingsScreen.tsx").includes('"privacy"'), "SettingsScreen: neumí otevřít Soukromí a data rovnou");
  assert.ok(read("src/types.ts").includes('"address" | "appearance" | "sound" | "privacy"'), "Screen.settings: chybí nové podstránky");
});

test("1.18.3 guide: styly průvodce existují (karta, tečky postupu, ikona)", () => {
  const css = read("src/styles.css");
  for (const cls of [".guide-card", ".guide-dots", ".guide-dot", ".guide-icon", ".guide-where", ".guide-skip"]) {
    assert.ok(css.includes(cls), `styles.css: chybí ${cls}`);
  }
});
