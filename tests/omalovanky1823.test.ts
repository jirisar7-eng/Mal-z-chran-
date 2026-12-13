/** Testy 1.18.23 — kompaktní editor omalovánek a dohledatelné záznamy hovorů. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CHANGELOG } from "../src/data/changelog";
import { buildBarrierMask, findFillSeed } from "../src/lib/coloringFill";
import { translateSk } from "../src/lib/i18n";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("tolerance ťuknutí: bod na lince najde nejbližší plochu, daleko od plochy nic", () => {
  const w = 40; const h = 30;
  const line = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = 0; y < h; y += 1) {
    const p = (y * w + 20) * 4;
    line[p] = 0; line[p + 1] = 0; line[p + 2] = 0;
  }
  const barrier = buildBarrierMask(line, w, h);
  assert.deepEqual(findFillSeed(barrier, w, h, 5, 5), { x: 5, y: 5 });
  const seed = findFillSeed(barrier, w, h, 20, 15);
  assert.ok(seed && Math.abs(seed.x - 20) === 1 && seed.y === 15, JSON.stringify(seed));
  const solid = new Uint8Array(w * h).fill(1);
  assert.equal(findFillSeed(solid, w, h, 20, 15), null);
  assert.equal(findFillSeed(barrier, w, h, -1, 5), null);
});

test("editor: jedna řada barev, nástroje s popiskem, vlastní barva a tisk pod Další", () => {
  const tsx = read("src/components/ColoringScreen.tsx");
  const css = read("src/styles.css");
  assert.match(tsx, /coloring-palette/);
  assert.match(tsx, /aria-expanded=\{moreOpen\}/);
  assert.ok(tsx.indexOf("Vytisknout vybarvenou") > tsx.indexOf("moreOpen &&"), "tisk až pod rozbalením");
  assert.ok(tsx.indexOf("coloring-custom-row") > tsx.indexOf("moreOpen &&"), "vlastní barva až pod rozbalením");
  for (const label of ["Výplň", "Guma", "Zpět", "Vpřed", "Blíž", "Dál", "Celý", "Další"]) {
    assert.ok(tsx.includes(`>${label}<`) || tsx.includes(label), label);
  }
  assert.match(css, /\.coloring-palette \{ display: flex;[^}]*overflow-x: auto/);
  assert.match(css, /\.coloring-swatch \{ width: 56px; height: 56px/);
  assert.match(css, /\.coloring-tools \{ display: grid; grid-template-columns: repeat\(8, 1fr\)/);
  assert.ok(!/\.coloring-panel \{[^}]*overflow-y: auto; max-height: 46dvh/.test(css), "panel bez scrollu na mobilu");
});

test("záznamy hovorů: nahoře ve Více i odkaz z AI dispečera", () => {
  const more = read("src/components/MoreScreen.tsx");
  assert.ok(more.indexOf("Záznamy hovorů") < more.indexOf("visible.map"), "záznamy před skupinami");
  assert.match(more, /Otázky a odpovědi z hovorů v tomto zařízení/);
  const ai = read("src/components/settings/SettingsAi.tsx");
  assert.match(ai, /onCallLogs/);
  assert.match(ai, /Co dispečer a dítě v hovoru řekli/);
  const app = read("src/App.tsx");
  assert.match(app, /onCallLogs=\{\(\) => goParent\(\{ name: "callLogs" \}\)\}/);
});

test("changelog 1.18.23 česky i slovensky", () => {
  const entry = CHANGELOG.find((e) => e.version.startsWith("1.18.23"));
  assert.ok(entry);
  const cz = entry.changes.find((c) => c.includes("Editor omalovánek je na mobilu kompaktní"));
  assert.ok(cz);
  const sk = translateSk(cz as string);
  assert.ok(sk.includes("Editor omaľovánok je na mobile kompaktný"), sk);
  assert.ok(read("CHANGELOG.md").includes("## 1.18.23 beta"));
});
