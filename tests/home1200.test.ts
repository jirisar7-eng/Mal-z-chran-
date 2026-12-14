import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

test("Domov 1.20.0: pokračování, bezpečnost, světy, moje věci, režim", () => {
  const home = read("src/components/HomeScreen.tsx");
  for (const needle of [
    "Pokračovat v učení", "Bezpečí a pomoc", "Naučné moduly a světy",
    "TOPIC_WORLDS", "Moje věci", "Můj tahák", "Pokrok a hvězdičky",
    "Písničky se Samem", "Režim podle potřeb", "home-hero",
    "domov-pruh.webp", "SamMascot", "recommendNextActivity",
  ]) assert.ok(home.includes(needle), `Domov: chybí ${needle}`);
  assert.ok(!home.includes(">Pro dítě<"));
  assert.ok(!home.includes("6–12"));
  const app = read("src/App.tsx");
  assert.match(app, /learningMode=\{profile\.learningMode/);
  assert.match(app, /initialModuleId=\{screen\.moduleId\}/);
  const css = read("src/styles.css");
  assert.match(css, /\.home-worlds/);
  assert.match(css, /\.home-mode-senior/);
  const i18n = read("src/lib/i18n.ts");
  for (const needle of ["Pokračovať v učení", "Náučné moduly a svety", "Režim podľa potrieb"]) {
    assert.ok(i18n.includes(needle), `SK: chybí ${needle}`);
  }
});
