import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
test("Více: kategorie Zábava/Moje věci/rodiče/Nastavení/Pomoc/Komunita", () => {
  const more = readFileSync("src/components/MoreScreen.tsx", "utf8");
  const titles = [...more.matchAll(/title: "(Zábava|Moje věci|Pro rodiče — za PINem|Nastavení|Pomoc a informace|Komunita)"/g)].map(m=>m[1]);
  assert.deepEqual(titles, ["Zábava","Moje věci","Pro rodiče — za PINem","Nastavení","Pomoc a informace","Komunita"]);
  assert.ok(!more.includes('title: "Učení a zábava"'));
  const parents = more.slice(more.indexOf("Pro rodiče — za PINem"), more.indexOf('title: "Nastavení"'));
  for (const x of ["Účet rodiče","Záznamy hovorů","Profily dětí","Vlastní situace","Témata výuky"]) assert.ok(parents.includes(x), x);
});

test("Učení je viditelné na Domově, ne ve Více", () => {
  const home = readFileSync("src/components/HomeScreen.tsx", "utf8");
  for (const x of ["Pokračovat v učení","Naučné moduly a světy","Kdy volat které číslo","Nauč se svou adresu","Najdi nebezpečí","Rozhodovací příběhy","Sociální příběhy"]) assert.ok(home.includes(x), x);
});
