import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Regrese: karta „Pokrok a hvězdičky" na domově (1.18.6).
 *
 * Bug z živého testu (Jiří 11. 12. 2026 06:51, verze 1.18.5):
 * kliknutí na kartu „Pokrok a hvězdičky" („Co už umím") otevřelo
 * místo obrazovky odznaků „Profily dětí" (nadpis „Profily dětí",
 * karta „Dítě — hraje teď", „Adresa nevyplněna", „Upravit",
 * „+ Přidat dítě", „← Zpět").
 *
 * Příčina: karta byla od landingu 1.18.1 napojená na profily
 * (`onProfiles` → `setScreen({ name: "profiles", mode: "child" })`).
 * Když se v 1.18.4 odznaky („Moje odznaky") přesunuly z PINem
 * chráněného „Více" do „Tréninku", domácí karta zůstala napojená
 * na profily — nikdo ji nepřepojil na novou obrazovku odznaků.
 * Oprava: prop `onProfiles` → `onBadges`, cíl `badges`
 * (BadgesScreen, zpět domů). Profily zůstávají dostupné
 * z nastavení (oddíl Dítě a rodina) a z Více.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

test("1.18.6 regrese: karta „Pokrok a hvězdičky“ vede na odznaky, ne na profily", () => {
  const home = read("src/components/HomeScreen.tsx");
  assert.ok(home.includes("Pokrok a hvězdičky"), "domov: chybí karta Pokrok a hvězdičky");
  assert.ok(home.includes("Hvězdičky a klidné opakování"), "domov: chybí podtitul Hvězdičky a klidné opakování");
  assert.ok(home.includes("onBadges"), "domov: karta nemá prop onBadges");
  assert.ok(home.includes("onProfiles"), "domov: chybí režim podle potřeb");
  // Tlačítko karty volá onBadges — hned za ním je nadpis karty.
  const onBadgesIdx = home.indexOf("onClick={onBadges}");
  assert.ok(onBadgesIdx >= 0, "domov: žádné tlačítko nevolá onBadges");
  assert.ok(
    home.slice(onBadgesIdx, onBadgesIdx + 600).includes("Pokrok a hvězdičky"),
    "domov: tlačítko s onBadges není karta Pokrok a hvězdičky",
  );

  const app = read("src/App.tsx");
  const homeStart = app.indexOf("<HomeScreen");
  const homeBlock = app.slice(homeStart, app.indexOf("/>", homeStart));
  assert.ok(
    homeBlock.includes('onBadges={() => setScreen({ name: "badges" })'),
    "App: Pokrok a hvězdičky nevede na obrazovku badges",
  );
  assert.ok(homeBlock.includes('name: "profiles"'), "App: režim podle potřeb nevede na profily");
  // Obrazovka badges existuje a vrací se domů.
  assert.ok(app.includes('screen.name === "badges"'), "App: chybí obrazovka badges");
  // Pozor: první výskyt je výslovná větev navTab (badges → training) —
  // render obrazovky je až ten s '{screen.name === "badges" && ('.
  const badgesStart = app.indexOf('{screen.name === "badges" && (');
  const badgesBlock = app.slice(badgesStart, app.indexOf("/>", badgesStart));
  assert.ok(badgesBlock.includes("BadgesScreen"), "App: badges nerenderuje BadgesScreen");
  assert.ok(badgesBlock.includes("onBack={goHome}"), "App: z odznaků se nejde zpět domů");
});

test("1.18.6 regrese: ostatní karty domova vedou správně (scénáře, tahák)", () => {
  const app = read("src/App.tsx");
  const homeStart = app.indexOf("<HomeScreen");
  const homeBlock = app.slice(homeStart, app.indexOf("/>", homeStart));
  assert.ok(
    homeBlock.includes('onTrain={() => setScreen({ name: "train" })'),
    "domov: Trénovat podle scénáře nevede na seznam situací",
  );
  assert.ok(
    homeBlock.includes('onCrisisCard={() => setScreen({ name: "crisisCard", returnTo: { name: "home" } })'),
    "domov: Můj tahák nevede na krizovou kartu",
  );
  assert.ok(
    homeBlock.includes('onFreeCall={() => setScreen({ name: "freeCall" })'),
    "domov: Zavolat dispečerovi nevede na volný hovor",
  );
  // Profily jsou pořád dostupné — jen ne z karty hvězdiček.
  assert.ok(app.includes('name: "profiles"'), "App: profily zmizely úplně");
});
