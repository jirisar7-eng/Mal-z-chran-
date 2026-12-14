import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(p, "utf8");

test("Domov: jeden typ karty, sekce, hero bez horního proužku", () => {
  const home = read("src/components/HomeScreen.tsx");
  assert.ok(!home.includes("menu-row"), "Domov nesmí míchat menu-row a path-card");
  assert.equal((home.match(/className="home-section[ "]/g) ?? []).length, 5);
  assert.ok(home.includes("home-section-meta"), "profil/režim patří do nadpisu sekce");
  const css = read("src/styles.css");
  assert.match(css, /\.home-screen \.path-card \{ min-height: 76px; padding: 10px 14px;/);
  assert.match(css, /\.home-screen \.path-card \.path-ico \{ width: 48px; height: 48px;/);
  assert.match(css, /:root\[data-learning-world\] \.home-hero,\s*:root\[data-learning-world\] \.home-continue-card \{ box-shadow: none; \}/);
  assert.match(css, /\.home-hero \{ padding: 10px 14px; margin: 0; border: 1px solid var\(--border\);/);
});

test("Více: řádky seskupené do karty skupiny, jednotné ikony", () => {
  const more = read("src/components/MoreScreen.tsx");
  assert.ok(more.includes('className="more-screen"'));
  assert.ok(more.includes('className="more-group more-top-group"'));
  assert.ok(more.includes('className="more-groups"'));
  assert.ok(!more.includes("size={22}") && !more.includes("size={24}"), "ikony Více mají jednotnou velikost");
  const css = read("src/styles.css");
  assert.match(css, /\.more-group \{ background: var\(--surface\); border: 1px solid var\(--border\); border-radius: 18px; overflow: hidden;/);
  assert.match(css, /\.more-screen \.menu-row \{ min-height: 48px; margin-bottom: 0;/);
  assert.match(css, /\.more-group \.menu-row:not\(:last-child\) \{ border-bottom: 1px solid var\(--border\); \}/);
  assert.match(css, /\.more-screen \.menu-row \.menu-ico \{ width: 36px; height: 36px;/);
});
