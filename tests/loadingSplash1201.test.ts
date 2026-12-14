import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  LOADING_VARIANTS,
  pickLoadingVariant,
  shouldAnimateSplash,
} from "../src/lib/loadingSplash";

const root = process.cwd();

test("loading: pět variant Sama, obrázky existují offline v public", () => {
  assert.deepEqual(
    LOADING_VARIANTS.map((v) => v.id),
    ["zakladni", "hasic", "policista", "zdravotnik", "operator"],
  );
  for (const v of LOADING_VARIANTS) {
    assert.ok(existsSync(join(root, "public", v.file)), v.file);
    assert.ok(existsSync(join(root, "public", v.video)), v.video);
    assert.ok(v.altCs.length > 0 && v.altSk.length > 0);
  }
});

test("loading: náhodný výběr nikdy nezopakuje minulou variantu", () => {
  for (const last of LOADING_VARIANTS) {
    for (let i = 0; i <= 10; i++) {
      const pick = pickLoadingVariant(() => i / 10, last.id);
      assert.notEqual(pick.id, last.id);
    }
  }
  // Bez minulé varianty jsou dostupné všechny.
  const seen = new Set<string>();
  for (let i = 0; i < 50; i++) seen.add(pickLoadingVariant(() => i / 50).id);
  assert.equal(seen.size, 5);
});

test("loading: klidný režim i reduced motion vypínají animaci", () => {
  assert.equal(shouldAnimateSplash(true, false), false);
  assert.equal(shouldAnimateSplash(false, true), false);
  assert.equal(shouldAnimateSplash(true, true), false);
  assert.equal(shouldAnimateSplash(false, false), true);
});

test("loading: inline splash v index.html respektuje klidný režim", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.match(html, /id="sam-loading"/);
  assert.match(html, /mz_loading_last/);
  assert.match(html, /calmMode/);
  assert.match(html, /prefers-reduced-motion/);
  assert.match(html, /images\/loading\/sam-/);
  assert.match(html, /sam-loading-video/);
  assert.match(html, /sam-loading-bar/);
  assert.match(html, /\.mp4/);
  for (const v of LOADING_VARIANTS) assert.ok(html.includes(`"${v.id}"`), v.id);
});
