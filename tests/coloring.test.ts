import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  COLORING_CATEGORIES, COLORING_CUSTOM_COLOR_NAME, COLORING_PAGES, COLORING_PALETTE,
} from "../src/data/coloring";

test("omalovánky 1.18.22: 39 linkových obrázků ve všech kategoriích", () => {
  assert.equal(COLORING_PAGES.length, 39);
  assert.equal(new Set(COLORING_PAGES.map((p) => p.id)).size, COLORING_PAGES.length);
  for (const cat of COLORING_CATEGORIES) {
    const inCat = COLORING_PAGES.filter((p) => p.category === cat);
    assert.ok(inCat.length >= 4, `kategorie ${cat}: jen ${inCat.length}`);
  }
  for (const p of COLORING_PAGES) {
    assert.equal(p.src, `omalovanky/${p.id}.png`, p.id);
    assert.ok(p.width >= 500 && p.height >= 500, `${p.id}: rozměry ${p.width}x${p.height}`);
    assert.ok(p.title.length > 2, `${p.id}: chybí název`);
  }
  const titles = COLORING_PAGES.map((p) => p.title).join(" ");
  for (const word of ["Sam", "Hasič", "Sanitka", "Polic", "dům", "Přechod", "Kočka", "stromečku"]) {
    assert.ok(titles.includes(word), `chybí téma ${word}`);
  }
});

test("omalovánky 1.18.22: paleta s názvy barev a vlastní barva", () => {
  assert.ok(COLORING_PALETTE.length >= 12);
  for (const c of COLORING_PALETTE) {
    assert.match(c.value, /^#[0-9a-f]{6}$/i);
    assert.ok(c.name.length > 2, `barva ${c.value} bez názvu`);
  }
  assert.ok(COLORING_PALETTE.some((c) => c.value === "#ffffff" && c.name === "Bílá"));
  assert.equal(COLORING_CUSTOM_COLOR_NAME, "Vlastní barva");
});

test("editor 1.18.22: celostránkový, flood fill, guma, zpět/vpřed, tisk, PNG, uložení", () => {
  const screen = readFileSync("src/components/ColoringScreen.tsx", "utf8");
  for (const needle of [
    "COLORING_CATEGORIES", "coloring-thumb", "coloring-editor", "Guma", "Výplň",
    "↩ Zpět", "Vpřed ↪", "Smazat vše", "Opravdu smazat vše?",
    "Vytisknout vybarvenou", "Vytisknout prázdnou", "Uložit jako obrázek",
    'toDataURL("image/png")', "mz_coloring_ops", "localStorage",
    'type="color"', "COLORING_CUSTOM_COLOR_NAME",
    "Přiblížit +", "Oddálit −", "Celý obrázek",
    "floodFillRegion", "buildBarrierMask", "aria-label", "aria-pressed",
    "← Jiný obrázek",
  ]) {
    assert.ok(screen.includes(needle), `editor: chybí ${needle}`);
  }
  assert.match(readFileSync("src/App.tsx", "utf8"), /ColoringScreen/);
  assert.match(readFileSync("src/components/ScenarioList.tsx", "utf8"), /Vybarvování se Samem/);
  assert.match(readFileSync("src/components/HomeScreen.tsx", "utf8"), /Omalovánky/);
  const css = readFileSync("src/styles.css", "utf8");
  assert.match(css, /\.coloring-editor \{[^}]*position: fixed/);
  assert.match(css, /@media \(orientation: landscape\), \(min-width: 700px\)/);
  assert.match(css, /\.coloring-swatch \{[^}]*min-height: 76px/);
});
