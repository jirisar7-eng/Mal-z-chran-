import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { translateSk } from "../src/lib/i18n";
const read = (f: string) => readFileSync(f, "utf8");

// UX dětských a výukových stránek 1.18.23 (měřeno 390×844 headless):
// hlavní akce nesmí být schovaná pod dlouhým úvodem ani scrollováním.
test("UX 1.19.2: Další trénink je sekce na Domově, Situace bez záložek", () => {
  const list = read("src/components/ScenarioList.tsx");
  assert.ok(!list.includes('role="tablist"'), "záložky v Situacích zrušené");
  assert.ok(!list.includes("expandedMore"), "sbalená sekce pod scénáři zůstala");
  assert.ok(list.includes("Vyber, co se stalo:"));
  const home = read("src/components/HomeScreen.tsx");
  assert.ok(!home.includes("MoreTrainingSection"), "Další trénink přesunutý z Domova do Více");
  assert.ok(read("src/components/MoreTrainingSection.tsx").includes("Další trénink"));
});

test("UX 1.18.23: hovor a volný hovor bez duplicit nad akcemi", () => {
  const call = read("src/components/CallScreen.tsx");
  assert.ok(!call.includes('className="who"'), "jméno dispečera je v bublině podruhé");
  assert.ok(call.includes("Jen trénink"));
  assert.ok(call.includes("✕ Ukončit trénink"));
  const free = read("src/components/FreeCallScreen.tsx");
  assert.ok(free.indexOf("phone-controls") < free.indexOf("<VoiceToggle"), "hlas je před ovládáním hovoru");
  assert.ok(!free.includes("Hraje:"), "duplicitní řádek Hraje zůstal");
});

test("UX 1.18.23: Linka, učení bez kódů, hodnocení a intro sticky", () => {
  const linka = read("src/components/LinkaBezpeciScreen.tsx");
  assert.ok(linka.includes("Více o Lince bezpečí"));
  assert.ok(linka.includes("{reply &&"), "otázka se opakuje v bublině i nad odpověďmi");
  for (const f of ["SpotDangerList", "DecisionStoriesList", "SocialStoriesList"]) {
    assert.ok(!read(`src/components/learning/${f}.tsx`).includes("{s.id} —"), `${f}: kód tématu dítěti`);
  }
  for (const f of ["SpotDangerDetail", "DecisionStoryDetail", "SocialStoryDetail"]) {
    const src = read(`src/components/learning/${f}.tsx`);
    assert.ok(!src.includes(".id} —"), `${f}: kód tématu dítěti`);
  }
  assert.ok(read("src/components/ScoreScreen.tsx").includes('position: "sticky"'));
  assert.ok(read("src/components/IntroScreen.tsx").includes('position: "sticky"'));
});

test("UX 1.18.23: vlastní situace — povinné nahoře, Uložit sticky, číslo tlačítka", () => {
  const editor = read("src/components/CustomEditor.tsx");
  assert.ok(editor.indexOf("Název situace") < editor.indexOf("Výuková informace před voláním"));
  assert.ok(editor.includes("Nepovinné: tipy, kategorie a závěr"));
  assert.ok(editor.includes('position: "sticky"'));
  assert.ok(editor.includes("aria-pressed={n === number}"));
  const list = read("src/components/CustomList.tsx");
  assert.ok(list.indexOf("Vytvořit novou situaci") < list.indexOf("customScenarios.map"));
});

test("UX 1.18.23: SK fráze nových textů", () => {
  assert.equal(translateSk("Situace"), "Situácie");
  assert.equal(translateSk("Trénovat"), "Trénovať");
  assert.equal(translateSk("Kdo právě hraje?"), "Kto práve hrá?");
  assert.equal(translateSk("Zkusit znovu"), "Skúsiť znova");
  assert.equal(
    translateSk("Najdi na obrázku nebezpečná místa."),
    "Nájdi na obrázku nebezpečné miesta.",
  );
});
