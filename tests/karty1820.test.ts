import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Regrese 1.18.20: karty webu vedoucí na podstránku musí vypadat
// klikací a být klikací celé (nález Jiřího 12. 12. 2026, Situace).
const root = process.cwd();
const inTree = join(root, "prezentace");
const sibling = join(root, "..", "maly-zachranar-prezentace");
const prez = existsSync(inTree) ? inTree : sibling;
const read = (rel: string) => readFileSync(join(prez, rel), "utf8");
const count = (s: string, sub: string) => s.split(sub).length - 1;

test("1.18.20: kategorie Situací jsou celé klikací se šipkou CZ+SK", () => {
  if (!existsSync(prez)) return;
  const cz = read("situace.html");
  assert.equal(count(cz, 'class="card card-link"'), 3);
  assert.equal(count(cz, "Zobrazit situace →"), 3);
  for (const href of ["situace-zdravi.html", "situace-bezpecnost.html", "situace-jine.html"]) {
    assert.ok(cz.includes(`href="${href}"`), `chybí odkaz ${href}`);
  }
  const sk = read("sk/situace.html");
  assert.equal(count(sk, 'class="card card-link"'), 3);
  assert.equal(count(sk, "Zobraziť situácie →"), 3);
});

test("1.18.20: affordance karet — kurzor, hover, active, focus-visible", () => {
  if (!existsSync(prez)) return;
  const css = read("styles.css");
  assert.ok(css.includes(".card-link { position: relative;"));
  assert.ok(css.includes("cursor: pointer"));
  assert.ok(css.includes(".card-link a::after"));
  assert.ok(css.includes("inset: 0"));
  assert.ok(css.includes(".card-link:hover {"));
  assert.ok(css.includes(".card-link:active {"));
  assert.ok(css.includes(".card-link a:focus-visible::after"));
  assert.ok(css.includes(".card-more {"));
});

test("1.18.20: podobné karty sjednocené, informativní bez affordance", () => {
  if (!existsSync(prez)) return;
  // Index: funkce + rozcestník + CTA + dvě cíle.
  const index = read("index.html");
  assert.ok(count(index, "card-link") >= 14, "index nemá sjednocené karty");
  assert.ok(index.includes("card-multi"));
  const stahnout = read("stahnout.html");
  assert.equal(count(stahnout, "card-link-cta"), 3);
  // Tisk a písničky: vlastní tlačítka, celá karta klikací není.
  for (const rel of ["tisk.html", "pisnicky.html", "sk/tisk.html", "sk/pisnicky.html"]) {
    assert.ok(!read(rel).includes("card-link"), `${rel} nesmí mít card-link`);
  }
});
