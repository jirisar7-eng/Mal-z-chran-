import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { scoreTitle } from "../src/lib/addressing";

/**
 * Hodnocení 1.18.6 — nadpis a duplicita (2. průchod auditu).
 *
 * Bod 1 (HLAVNÍ TEXTUOVÁ CHYBA): nadpis hodnocení zněl
 * „Skvělá práce, , Dítě! 🎉“ — dvojitá čárka. Příčina: ScoreScreen
 * předával do scoreTitle jméno už s čárkou (`, ${childName}`) a
 * scoreTitle přidalo další. Výchozí profil se přitom jmenuje
 * „Dítě“ (profileFromSettings: childName || „Dítě“), takže to
 * potkalo každého bez vyplněného jména — a s jakýmkoli jménem
 * vlastně taky. Oprava: jméno se předává syrové.
 *
 * Bod 2d: položky „Řekl/a jsi, co se stalo.“ a „Řekl/a jsi,
 * kde jsi." byly v hodnocení dvakrát (checklist + „Co se
 * povedlo") a nadpis „Co se povedlo“ nesl ✅ jako řádek
 * checklistu. Oprava: dovednosti „popsal-situaci“ a
 * „uvedl-adresu“ se do zpětné vazby nepředávají (už stojí
 * v checklistu) a nadpisy jsou holé, bez ✅/💡.
 *
 * Render testy běží v jsdom přes createRoot bez `act` — viz
 * poznámka v tests/addressQuiz186.test.ts (esbuild neumí
 * zbundlovat statický import jsdom; async `act` nechá
 * v node:test viset nevyřešený promise).
 */

const projectRequire = createRequire(join(process.cwd(), "package.json"));
const { JSDOM } = projectRequire("jsdom") as typeof import("jsdom");

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function countIn(hay: string, needle: string) {
  return hay.split(needle).length - 1;
}

const closers: Array<() => void> = [];
afterEach(() => {
  for (const c of closers.splice(0)) c();
});

async function renderScore(props: Record<string, unknown>): Promise<string> {
  const dom = new JSDOM("<!doctype html><html><body><div id=\"root\"></div></body></html>", {
    url: "http://localhost/",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  const setGlobal = (key: string, value: unknown) => {
    Object.defineProperty(globalThis, key, { value, writable: true, configurable: true });
  };
  setGlobal("window", window);
  setGlobal("document", window.document);
  setGlobal("navigator", window.navigator);
  setGlobal("HTMLElement", window.HTMLElement);
  setGlobal("Element", window.Element);
  setGlobal("Node", window.Node);
  setGlobal("Event", window.Event);

  const { createRoot } = await import("react-dom/client");
  const React = await import("react");
  const { default: ScoreScreen } = await import("../src/components/ScoreScreen");

  const container = window.document.getElementById("root") as unknown as HTMLElement;
  const root = createRoot(container);
  root.render(React.createElement(ScoreScreen, props));
  await sleep(150);
  const html = container.innerHTML;
  closers.push(() => {
    root.unmount();
    dom.window.close();
  });
  return html;
}

test("1.18.6 hodnocení (bod 1): scoreTitle — prázdné jméno bez čárky", () => {
  assert.equal(scoreTitle(undefined, "", 3), "Skvělá práce! 🎉");
  assert.equal(scoreTitle(undefined, "", 2), "Dobrá práce! 👍");
  assert.equal(scoreTitle("adult", "", 3), "Trénink dokončen");
});

test("1.18.6 hodnocení (bod 1): scoreTitle — jméno právě s jednou čárkou", () => {
  assert.equal(scoreTitle(undefined, "Dítě", 3), "Skvělá práce, Dítě! 🎉");
  assert.equal(scoreTitle(undefined, "Jirka", 3), "Skvělá práce, Jirka! 🎉");
  assert.equal(scoreTitle(undefined, "Jirka", 2), "Dobrá práce, Jirka! 👍");
  assert.equal(scoreTitle("boy", "Jirka", 3), "Skvělá práce, Jirka! 🎉");
  assert.equal(scoreTitle("girl", "Anička", 3), "Skvělá práce, Anička! 🎉");
  assert.equal(scoreTitle("adult", "Jirka", 3), "Trénink dokončen, Jirka");
});

test("1.18.6 hodnocení (bod 1): výchozí profil „Dítě“ — nadpis bez dvojité čárky", async () => {
  const { DEFAULT_SETTINGS } = await import("../src/lib/storage");
  const { profileFromSettings, profileToSettings } = await import("../src/lib/profiles");
  const { POZAR } = await import("../src/data/scenarios/pozar");
  // Auditní případ: rodič nevyplnil jméno — profil se jmenuje „Dítě“.
  const profile = profileFromSettings({ ...DEFAULT_SETTINGS, childName: "" }, "p1");
  assert.equal(profile.name, "Dítě");
  const settings = profileToSettings(profile, DEFAULT_SETTINGS);
  assert.equal(settings.childName, "Dítě");
  const html = await renderScore({
    scenario: POZAR,
    settings,
    profile,
    results: [{ ok: true, skill: "popsal-situaci" }],
    stars: 3,
    onRetry: () => {},
    onOther: () => {},
  });
  assert.ok(html.includes("Skvělá práce, Dítě! 🎉"), "nadpis „Skvělá práce, Dítě! 🎉“ chybí");
  assert.ok(!html.includes(", ,"), "nadpis pořád obsahuje dvojitou čárku!");
});

test("1.18.6 hodnocení (bod 1): profil bez jména — nadpis bez jména a bez čárky", async () => {
  const { DEFAULT_SETTINGS } = await import("../src/lib/storage");
  const { blankProfile } = await import("../src/lib/profiles");
  const { POZAR } = await import("../src/data/scenarios/pozar");
  const profile = blankProfile();
  const html = await renderScore({
    scenario: POZAR,
    settings: { ...DEFAULT_SETTINGS, childName: "" },
    profile,
    results: [{ ok: true, skill: "popsal-situaci" }],
    stars: 3,
    onRetry: () => {},
    onOther: () => {},
  });
  assert.ok(html.includes("Skvělá práce! 🎉"), "nadpis bez jména chybí");
  assert.ok(!html.includes("Skvělá práce,"), "nadpis bez jména nesmí obsahovat čárku");
});

test("1.18.6 hodnocení (bod 2d): „co se stalo / kde jsi“ jen jednou, nadpisy bez ✅/💡", async () => {
  const { DEFAULT_SETTINGS } = await import("../src/lib/storage");
  const { blankProfile } = await import("../src/lib/profiles");
  const { POZAR } = await import("../src/data/scenarios/pozar");
  const html = await renderScore({
    scenario: POZAR,
    settings: { ...DEFAULT_SETTINGS, childName: "Jirka" },
    profile: { ...blankProfile(), name: "Jirka" },
    results: [
      { ok: true, skill: "popsal-situaci" },
      { ok: true, skill: "uvedl-adresu" },
      { ok: true, skill: "overil-dech-vedomi" },
      { ok: false, skill: "rekl-jmeno-vek", tip: "Řekni jméno a věk." },
    ],
    stars: 2,
    onRetry: () => {},
    onOther: () => {},
  });
  assert.equal(countIn(html, "Řekl/a jsi, co se stalo."), 1, "„co se stalo“ je v hodnocení víckrát než jednou");
  assert.equal(countIn(html, "kde jsi (celou adresu)"), 0, "„uvedl-adresu“ se pořád ukazuje i ve zpětné vazbě");
  assert.ok(html.includes(">Co se povedlo<"), "nadpis „Co se povedlo“ chybí");
  assert.ok(!html.includes("✅ Co se povedlo"), "nadpis „Co se povedlo“ pořád nese ✅");
  assert.ok(!html.includes("💡 Na čem příště"), "nadpis „Na čem příště“ pořád nese 💡");
  // Sekce pořád funguje: ostatní dovednosti se ukazují.
  // QA C-20261214-03: u požáru krok stav zjišťuje, jestli je
  // v domě ještě někdo — generické „jak je na tom člověk" tam nepatří.
  assert.ok(html.includes("jestli je v domě ještě někdo"), "dovednost stavu požáru v „Co se povedlo“ chybí");
  assert.ok(!html.includes("jak je na tom člověk"), "generický popisek u požáru zůstal");
  assert.ok(html.includes("jméno a věk"), "nezvládnutá dovednost v „Na čem zapracovat“ chybí");
});
