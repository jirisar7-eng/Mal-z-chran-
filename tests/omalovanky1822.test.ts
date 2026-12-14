/** Testy 1.18.22 — nové linkové omalovánky: 39 PNG, flood fill, editor, changelog CZ+SK. */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { COLORING_PAGES } from "../src/data/coloring";
import { CHANGELOG } from "../src/data/changelog";
import { buildBarrierMask, floodFillRegion, hexToRgb } from "../src/lib/coloringFill";
import { translateSk } from "../src/lib/i18n";

const root = process.cwd();

test("všech 39 obrázků existuje v public/omalovanky a sedí rozměry z PNG hlavičky", () => {
  if (process.env.MZ_CI_BEZ_BINAREK === "1") { console.log("POZNÁMKA CI: přeskočena kontrola existence binárních souborů (binárky mimo repo)."); return; }
  const dir = join(root, "public", "omalovanky");
  assert.ok(existsSync(dir), "chybí public/omalovanky");
  const files = readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
  assert.equal(files.length, 39, `PNG souborů je ${files.length}`);
  assert.deepEqual(files, COLORING_PAGES.map((p) => `${p.id}.png`).sort());
  let total = 0;
  for (const p of COLORING_PAGES) {
    const path = join(root, "public", p.src);
    const buf = readFileSync(path);
    total += buf.length;
    // PNG signatura + IHDR rozměry (big-endian na offsetu 16/20).
    assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], p.id);
    assert.equal(buf.readUInt32BE(16), p.width, `${p.id} šířka`);
    assert.equal(buf.readUInt32BE(20), p.height, `${p.id} výška`);
    assert.ok(statSync(path).size < 60_000, `${p.id} je moc velký`);
  }
  assert.ok(total < 900_000, `celkem ${total} B`);
});

test("binárky omalovánek jsou v seznamu mimo repo", () => {
  const list = readFileSync(join(root, "binarni-soubory-mimo-repo.txt"), "utf8");
  for (const p of COLORING_PAGES) {
    assert.ok(list.includes(`public/omalovanky/${p.id}.png`), p.id);
  }
});

/** Bitmapa 10x8: černý obdélníkový obrys (2..7, 2..5), uvnitř bílo. */
function fixture() {
  const w = 10;
  const h = 8;
  const line = new Uint8ClampedArray(w * h * 4).fill(255);
  const set = (x: number, y: number, v: number) => {
    const p = (y * w + x) * 4;
    line[p] = v; line[p + 1] = v; line[p + 2] = v; line[p + 3] = 255;
  };
  for (let x = 2; x <= 7; x += 1) { set(x, 2, 0); set(x, 5, 0); }
  for (let y = 2; y <= 5; y += 1) { set(2, y, 0); set(7, y, 0); }
  const barrier = buildBarrierMask(line, w, h);
  const color = new Uint8ClampedArray(w * h * 4).fill(255);
  return { w, h, barrier, color };
}
const px = (data: Uint8ClampedArray, w: number, x: number, y: number) =>
  [data[(y * w + x) * 4], data[(y * w + x) * 4 + 1], data[(y * w + x) * 4 + 2]];

test("flood fill: vyplní jen uzavřenou plochu, linka a venek zůstanou", () => {
  const { w, h, barrier, color } = fixture();
  const changed = floodFillRegion(color, barrier, w, h, 4, 3, hexToRgb("#e63946"));
  assert.equal(changed, 8); // vnitřek 4x2
  assert.deepEqual(px(color, w, 3, 3), [0xe6, 0x39, 0x46]);
  assert.deepEqual(px(color, w, 6, 4), [0xe6, 0x39, 0x46]);
  assert.deepEqual(px(color, w, 0, 0), [255, 255, 255]); // venek nedotčený
  assert.deepEqual(px(color, w, 2, 2), [255, 255, 255]); // linka se nepřepisuje
});

test("flood fill: ťuknutí na linku / mimo / stejnou barvu nic nemění, guma a přebarvení fungují", () => {
  const { w, h, barrier, color } = fixture();
  assert.equal(floodFillRegion(color, barrier, w, h, 2, 2, [255, 0, 0]), 0); // linka
  assert.equal(floodFillRegion(color, barrier, w, h, -1, 3, [255, 0, 0]), 0); // mimo
  assert.equal(floodFillRegion(color, barrier, w, h, 99, 3, [255, 0, 0]), 0); // mimo
  assert.ok(floodFillRegion(color, barrier, w, h, 4, 3, hexToRgb("#3e7fb8")) > 0);
  assert.equal(floodFillRegion(color, barrier, w, h, 4, 3, hexToRgb("#3e7fb8")), 0); // stejná
  assert.ok(floodFillRegion(color, barrier, w, h, 4, 3, hexToRgb("#ffd23f")) > 0); // přebarvení
  assert.deepEqual(px(color, w, 4, 3), [0xff, 0xd2, 0x3f]);
  assert.ok(floodFillRegion(color, barrier, w, h, 4, 3, [255, 255, 255]) > 0); // guma
  assert.deepEqual(px(color, w, 4, 3), [255, 255, 255]);
});

test("hexToRgb a bariéra z jasu", () => {
  assert.deepEqual(hexToRgb("#1f7a68"), [0x1f, 0x7a, 0x68]);
  assert.deepEqual(hexToRgb("nesmysl"), [0, 0, 0]);
  const { barrier, w } = fixture();
  assert.equal(barrier[2 * w + 2], 1);
  assert.equal(barrier[3 * w + 4], 0);
});

test("changelog 1.18.22 o omalovánkách česky i slovensky", () => {
  const entry = CHANGELOG.find((e) => e.version.startsWith("1.18.22"));
  assert.ok(entry, "chybí záznam 1.18.22");
  const cz = entry.changes.find((c) => c.includes("39 pořádných linkových obrázků"));
  assert.ok(cz, "chybí český záznam o omalovánkách");
  const sk = translateSk(cz as string);
  assert.ok(sk.includes("39 poriadnych linkových obrázkov"), sk);
  assert.ok(sk.includes("celostránkový editor"), sk);
  assert.ok(!sk.includes("pořádných"), sk);
  const md = readFileSync(join(root, "CHANGELOG.md"), "utf8");
  assert.match(md, /## 1\.18\.22 beta/);
  assert.ok(md.includes("39 pořádných linkových obrázků"));
});
