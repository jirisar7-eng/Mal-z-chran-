/** Testy 1.19.1 — tematické duotónové ikony místo emoji. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("všech 23 scénářů má tematickou SVG ikonu", () => {
  const src = read("src/components/ScenarioIcon.tsx");
  const ids = readdirSync(join(root, "src/data/scenarios"))
    .filter((f) => f.endsWith(".ts"))
    .map((f) => readFileSync(join(root, "src/data/scenarios", f), "utf8").match(/^  id: "([^"]+)"/m)?.[1])
    .filter(Boolean);
  assert.equal(ids.length, 23);
  for (const id of ids) assert.ok(src.includes(`${id}:`) || src.includes(`"${id}":`), `chybí ikona ${id}`);
  assert.ok(src.includes('aria-hidden="true"'));
});

test("emoji scénáře se nevykresluje v číselníku ani seznamu", () => {
  assert.ok(!read("src/components/Dialer.tsx").includes("scenario.icon"));
  assert.ok(read("src/components/Dialer.tsx").includes("ScenarioIcon"));
  assert.ok(read("src/components/ScenarioList.tsx").includes("ScenarioIcon"));
});

test("navigace, kategorie a piktogramy sjednocené, bez textových ?/!", () => {
  const nav = read("src/components/BottomNav.tsx");
  assert.ok(nav.includes("M4 11.2 12 3.8"), "Domov = domeček");
  assert.ok(nav.includes('width="7" height="7"'), "Více = mřížka");
  assert.ok(!read("src/components/Pictograms.tsx").includes("<text"));
  assert.ok(read("src/components/MenuIcons.tsx").includes("fillOpacity"));
  assert.ok(read("src/components/CategoryIcon.tsx").includes("15.5 8.5l-2 5"), "Jiné = kompas");
});
