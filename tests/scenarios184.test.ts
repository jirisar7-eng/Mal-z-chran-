import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SCENARIOS } from "../src/data/scenarios";
import { TIPS, getTipsForScenario } from "../src/data/tips";
import { validateScenarios } from "../src/lib/scenarioValidator";

/**
 * Obecné osoby ve scénářích (1.18.4): místo konkrétních členů rodiny
 * („bráška", „babička", „mamka", „taťka") a „kamaráda" je ve všech
 * textech scénářů jen „někdo" / „někdo dospělý" / „ten člověk".
 * Důvod: nevíme, kolik sourozenců kdo má, a dítě nemusí mít žijící
 * babičku — konkrétní člen rodiny může být i bolestivý.
 * Cvičné osobnosti dispečera se nemění, zdravotnická podstata ne.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

/** Všechny tvary zakázaných slov jako osoby (vzor: testy na absenci „VPS"). */
const FORBIDDEN = /mamk|brášk|babičk|taťk|kamarád/i;

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const v of value) collectStrings(v, out);
  else if (typeof value === "object" && value !== null) {
    for (const v of Object.values(value as Record<string, unknown>)) collectStrings(v, out);
  }
  return out;
}

test("1.18.4 osoby: v žádném textu scénáře není bráška, babička, mamka, taťka ani kamarád", () => {
  assert.equal(SCENARIOS.length, 23);
  for (const s of SCENARIOS) {
    for (const text of collectStrings(s)) {
      assert.ok(!FORBIDDEN.test(text), `${s.id}: zakázaná osoba v textu: „${text}“`);
    }
  }
  assert.deepEqual(validateScenarios(SCENARIOS), [], "scénáře po přepisu neprojdou validací");
});

test("1.18.4 osoby: ani tipy k situacím neobsahují konkrétní osoby", () => {
  assert.deepEqual(Object.keys(TIPS).sort(), SCENARIOS.map((s) => s.id).sort());
  for (const s of SCENARIOS) {
    for (const tip of getTipsForScenario(s.id)) {
      assert.ok(!FORBIDDEN.test(tip.text), `${s.id}: zakázaná osoba v tipu: „${tip.text}“`);
    }
  }
});

test("1.18.4 osoby: nápověda ani editor vlastních situací neodkazují na staré osoby", () => {
  const help = read("src/components/help/HelpTraining.tsx");
  assert.ok(!FORBIDDEN.test(help), "HelpTraining: pořád odkazuje na konkrétní osobu");
  assert.ok(help.includes("Někdo se zranil"), "HelpTraining: nový název scénáře úrazu chybí");
  if (existsSync(join(root as string, "src", "components", "CustomEditor.tsx"))) {
    const editor = read("src/components/CustomEditor.tsx");
    assert.ok(editor.includes("Osoby pište obecně"), "CustomEditor: chybí pokyn psát osoby obecně");
    assert.ok(editor.includes("někdo dospělý"), "CustomEditor: chybí příklad „někdo dospělý“");
  }
});

test("1.18.4 osoby: nové obecné texty jsou přesně podle zadání", () => {
  const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
  assert.equal(byId.uraz.title, "Někdo se zranil");
  assert.equal(byId.bezvedomi.description, "Někdo leží na zemi a nereaguje.");
  assert.equal(byId.popalenina.description, "Někdo se opařil horkou vodou z konvice.");
  assert.equal(byId.ztraceny.description, "Ztratil jsem se a nemůžu najít nikoho známého.");
  // Větvený model 1.18.24: obecné osoby i v uzlech grafu.
  assert.equal(byId.ztraceny.steps[0].options[0].text, "Ztratil/a jsem se a nemůžu najít nikoho známého.");
  const pozarInside = byId.pozar.nodes?.stav.options.find((o) => o.text.includes("uvnitř"));
  assert.equal(pozarInside?.text, "Ano, někdo je uvnitř.");
  const plynInside = byId.plyn.nodes?.stav.options.find((o) => o.text.includes("uvnitř"));
  assert.equal(plynInside?.text, "Ano, někdo je uvnitř.");
  assert.equal(byId["rodic-nedoma"].nodes?.zmena.question, "Máš číslo na někoho dospělého, koho znáš?");
  assert.equal(byId.bezvedomi.nodes?.stav.question, "Dýchá? Vidíš, že se mu zvedá hrudník?");
  assert.equal(byId.uraz.nodes?.stav.question, "Mluví s tebou ten člověk?");
  assert.equal(byId.krvaceni.nodes?.zmena.question, "Mluví s tebou? Je při vědomí?");
  // Každý uzel má max. 3 odpovědi.
  for (const s of SCENARIOS) {
    for (const node of Object.values(s.nodes ?? {})) {
      assert.ok(node.options.length >= 2 && node.options.length <= 3, `${s.id}/${node.id}`);
    }
  }
});
