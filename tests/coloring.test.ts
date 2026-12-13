import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COLORING_CATEGORIES, COLORING_PAGES, COLORING_PALETTE } from "../src/data/coloring";

test("omalovánky P2: aspoň 30 stránek ve všech kategoriích, unikátní plochy", () => {
  assert.ok(COLORING_PAGES.length >= 30, `jen ${COLORING_PAGES.length} omalovánek`);
  assert.equal(new Set(COLORING_PAGES.map((p) => p.id)).size, COLORING_PAGES.length);
  for (const cat of COLORING_CATEGORIES) {
    const inCat = COLORING_PAGES.filter((p) => p.category === cat);
    assert.ok(inCat.length >= 4, `kategorie ${cat}: jen ${inCat.length}`);
  }
  for (const p of COLORING_PAGES) {
    assert.ok(p.shapes.length >= 7, `${p.id}: málo ploch (${p.shapes.length})`);
    assert.equal(new Set(p.shapes.map((s) => s.id)).size, p.shapes.length, `${p.id}: duplicitní plochy`);
    for (const s of p.shapes) assert.ok(s.label.length > 2, `${p.id}/${s.id}: chybí popisek plochy`);
  }
  // Témata podle zadání Jiřího.
  const titles = COLORING_PAGES.map((p) => p.title).join(" ");
  for (const word of ["Sam", "Hasič", "Sanitka", "Polic", "dům", "Přechod", "Kočka", "stromečku"]) {
    assert.ok(titles.includes(word), `chybí téma ${word}`);
  }
});

test("omalovánky P2: paleta s názvy barev", () => {
  assert.ok(COLORING_PALETTE.length >= 12);
  for (const c of COLORING_PALETTE) {
    assert.match(c.value, /^#[0-9a-f]{6}$/i);
    assert.ok(c.name.length > 2, `barva ${c.value} bez názvu`);
  }
  assert.ok(COLORING_PALETTE.some((c) => c.value === "#ffffff" && c.name === "Bílá"));
});

test("editor P2: kategorie, náhledy, guma, zpět/vpřed, uložení, tisk, PNG, klávesnice", () => {
  const screen = readFileSync("src/components/ColoringScreen.tsx", "utf8");
  for (const needle of [
    "COLORING_CATEGORIES", "coloring-thumb", "Guma", "Výplň",
    "↩ Zpět", "Vpřed ↪", "Smazat vše", "Vytisknout",
    'toDataURL("image/png")', "mz_coloring_fills", "localStorage",
    'role: "button"', "tabIndex: 0", "aria-label",
  ]) {
    assert.ok(screen.includes(needle), `editor: chybí ${needle}`);
  }
  assert.match(readFileSync("src/App.tsx", "utf8"), /ColoringScreen/);
  assert.match(readFileSync("src/components/ScenarioList.tsx", "utf8"), /Vybarvování se Samem/);
  assert.match(readFileSync("src/components/HomeScreen.tsx", "utf8"), /Omalovánky/);
});
