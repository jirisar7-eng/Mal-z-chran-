/** Testy 1.18.22 — ilustrovaná Cesta pokroku (schválil Jiří 13. 12. 2026). */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { JOURNEY_DAY, JOURNEY_NIGHT, journeyPoint } from "../src/lib/journey";
import { APP_VERSION } from "../src/data/changelog";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("verze 1.18.22", () => assert.equal(APP_VERSION, "1.18.22"));

test("23 zastávek den i noc, všechny uvnitř obrázku", () => {
  for (const pts of [JOURNEY_DAY, JOURNEY_NIGHT]) {
    assert.equal(pts.length, 23);
    for (const [x, y] of pts) {
      assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, `${x},${y}`);
    }
  }
});

test("jiný počet situací zůstává na cestě", () => {
  for (const total of [1, 5, 23, 30]) {
    for (let i = 0; i < total; i++) {
      const [x, y] = journeyPoint(JOURNEY_DAY, i, total);
      assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
    }
  }
});

test("obrázky existují a jsou optimalizované", () => {
  for (const f of ["public/images/cesta-pokroku-den.webp", "public/images/cesta-pokroku-noc.webp"]) {
    assert.ok(existsSync(join(root, f)), f);
    assert.ok(statSync(join(root, f)).size < 120_000, f);
  }
});

test("Profily používají ilustrovanou cestu, ne šedá kolečka", () => {
  const src = read("src/components/ProfilesScreen.tsx");
  assert.ok(src.includes("cesta-pokroku-den.webp"));
  assert.ok(src.includes("cesta-pokroku-noc.webp"));
  assert.ok(src.includes("journey-stop"));
  assert.ok(src.includes("journey-sam"));
  assert.ok(!src.includes("journey-dot"));
  assert.ok(src.includes("zvládnuto"));
});

test("CSS: tmavý vzhled noční obrázek, žádné přetékání", () => {
  const css = read("src/styles.css");
  assert.ok(css.includes('.journey-bg-night'));
  assert.ok(css.includes('[data-theme="dark"] .journey-stop'));
  assert.ok(css.includes("max-width: 100%"));
  assert.ok(!css.includes(".profile-journey"));
});
