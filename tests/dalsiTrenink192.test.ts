/** Další trénink (1.19.2, Jiří 13. 12. 2026): vlastní sekce
 * přímo na Domově, záložka v Situacích zrušená; jen tréninkové
 * aktivity ve skupinách s tematickými ikonami, odznaky
 * v Profilech, písničky/vybarvování ve Více, vánoční girlanda
 * nepřekrývá nadpis, mřížka mobil/tablet/desktop. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [process.cwd(), join(here, "..")];
const root = candidates.find((c) => existsSync(join(c, "src/components/ScenarioList.tsx"))) ?? candidates[0];
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("Další trénink: jen tréninkové aktivity, ostatní přesunuto", () => {
  const list = read("src/components/MoreTrainingSection.tsx");
  for (const title of [
    "Kdy volat které číslo", "Jak mluvit s Linkou bezpečí",
    "Nauč se svou adresu", "Najdi nebezpečí",
    "Rozhodovací příběhy", "Sociální příběhy",
    "Volný hovor s AI dispečerem",
  ]) assert.ok(list.includes(title), title);
  for (const moved of ["Moje odznaky", "Písničky se Samem", "Vybarvování se Samem", "onBadges", "onSongs", "onColoring"]) {
    assert.ok(!list.includes(moved), `v Dalším tréninku nemá být: ${moved}`);
  }
  const more = read("src/components/MoreScreen.tsx");
  assert.ok(more.includes("Písničky se Samem"));
  assert.ok(more.includes("Vybarvování se Samem"));
  assert.ok(more.includes("onSongs") && more.includes("onColoring"));
  const profiles = read("src/components/ProfilesScreen.tsx");
  assert.ok(profiles.includes("Moje odznaky"));
  assert.ok(profiles.includes("onBadges"));
  const app = read("src/App.tsx");
  assert.ok(app.includes('onSongs={() => setScreen({ name: "songs", returnTo: "more" })}'));
  assert.ok(app.includes('onColoring={() => setScreen({ name: "coloring", returnTo: "more" })}'));
});

test("tematické ikony a skupiny místo jednotných řádků", () => {
  const list = read("src/components/MoreTrainingSection.tsx");
  for (const needle of [
    "Volání a pomoc", "Poznej a pamatuj si", "Příběhy",
    "IconPhone", "IconSpeak", "IconPin", "IconSearch",
    "IconBranch", "IconFamily", "IconMic",
    "train-grid", "train-card", "accent-${card.accent}", 'accent: "sky"', 'accent: "coral"',
  ]) assert.ok(list.includes(needle), needle);
  // Staré neodpovídající ikony v sekci nejsou.
  assert.ok(!list.includes("IconTarget"));
  assert.ok(!list.includes("IconStar"));
  assert.ok(!list.includes("IconPalette"));
  const icons = read("src/components/MenuIcons.tsx");
  assert.ok(icons.includes("export function IconSearch"));
  assert.ok(icons.includes("export function IconBranch"));
});

test("vánoční dekorace nepřekrývá nadpis a mřížka je responzivní", () => {
  const css = read("src/styles.css");
  const garland = css.match(/body\.christmas::before \{[^}]*\}/)?.[0] ?? "";
  assert.ok(garland.includes("position: absolute"), "girlanda není fixed přes obsah");
  assert.ok(!garland.includes("position: fixed"));
  assert.ok(css.includes("padding-top: calc(48px + env(safe-area-inset-top"));
  assert.ok(css.includes("body.christmas .wrap { position: relative; z-index: 1; }"));
  assert.match(css, /\.train-grid \{ display: grid; grid-template-columns: 1fr;/);
  assert.match(css, /@media \(min-width: 600px\) \{\s*\/\* Tablet a desktop[^}]*\.train-grid \{ grid-template-columns: 1fr 1fr; \}/s);
  assert.match(css, /\.train-card \{[^}]*min-height: 96px;/s);
  assert.match(css, /\.train-card-sub \{[^}]*font-size: 17px;/s);
});

test("Další trénink je sekce na Domově, záložka v Situacích není", () => {
  const home = read("src/components/HomeScreen.tsx");
  assert.ok(!home.includes("MoreTrainingSection"));
  assert.ok(home.includes("onWhichNumber") && home.includes("onLinkaBezpeci"));
  const scenarios = read("src/components/ScenarioList.tsx");
  assert.ok(!scenarios.includes('role="tablist"'), "záložky v Situacích zrušené");
  assert.ok(!scenarios.includes("Další trénink"), "sekce už není v Situacích");
  assert.ok(scenarios.includes("Vyber, co se stalo:"));
  const section = read("src/components/MoreTrainingSection.tsx");
  assert.ok(section.includes('aria-label="Další trénink"'));
  assert.ok(section.includes(">Další trénink</h3>"));
  const app = read("src/App.tsx");
  assert.ok(app.includes('onWhichNumber={() => setScreen({ name: "whichNumber" })}'));
});
