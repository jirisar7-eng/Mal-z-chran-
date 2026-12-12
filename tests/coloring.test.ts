import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COLORING_PAGES, COLORING_PALETTE } from "../src/data/coloring";

test("omalovánky: Sam + 5 vánočních, unikátní plochy", () => {
  assert.equal(COLORING_PAGES.length, 6);
  for (const p of COLORING_PAGES) {
    assert.ok(p.shapes.length >= 5, p.id);
    assert.equal(new Set(p.shapes.map(s => s.id)).size, p.shapes.length);
  }
  assert.ok(COLORING_PALETTE.length >= 12);
  assert.ok(COLORING_PALETTE.includes("#ffffff"));
});
test("editor: tisk, PNG, zpět, zapojení z Tréninku", () => {
  const screen = readFileSync("src/components/ColoringScreen.tsx", "utf8");
  assert.match(screen, /Vytisknout/); assert.match(screen, /toDataURL\("image\/png"\)/);
  assert.match(screen, /Zpět/); assert.match(screen, /Smazat vše/);
  assert.match(readFileSync("src/App.tsx", "utf8"), /ColoringScreen/);
  assert.match(readFileSync("src/components/ScenarioList.tsx", "utf8"), /Vybarvování se Samem/);
});
