import { test } from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS } from "../src/data/scenarios";
import {
  MEDICAL_SCENARIO_IDS,
  TIPS,
  getTipsForScenario,
  isMedicalScenario,
} from "../src/data/tips";

/** Všechny vestavěné scénáře mají 2–4 tipy. */
test("tips: všech 23 scénářů má tipy (2–4 na scénář)", () => {
  assert.equal(SCENARIOS.length, 23);
  for (const scenario of SCENARIOS) {
    const tips = getTipsForScenario(scenario.id);
    assert.ok(tips.length >= 2, `${scenario.id}: málo tipů (${tips.length})`);
    assert.ok(tips.length <= 4, `${scenario.id}: moc tipů (${tips.length})`);
    for (const tip of tips) {
      assert.ok(tip.text.trim().length > 0, `${scenario.id}: prázdný tip`);
    }
  }
});

/** Zdravotnické scénáře mají jen medical tipy s příznakem. */
test("tips: zdravotnické scénáře (plyn, bezvědomí, krvácení, popálenina, úraz) mají medical tipy", () => {
  assert.deepEqual([...MEDICAL_SCENARIO_IDS].sort(), [
    "alergie",
    "bezvedomi",
    "dusi-se",
    "kousnuti",
    "krvaceni",
    "otrava",
    "plyn",
    "popalenina",
    "porezani",
    "topi-se",
    "uraz",
    "zachvat",
    "zlomenina",
  ]);
  for (const id of MEDICAL_SCENARIO_IDS) {
    assert.ok(isMedicalScenario(id), `${id} není zdravotnický`);
    const tips = getTipsForScenario(id);
    assert.ok(tips.length > 0, `${id}: žádné tipy`);
    for (const tip of tips) {
      assert.equal(tip.medical, true, `${id}: tip bez medical příznaku: ${tip.text}`);
    }
  }
});

/** Nezdravotnické scénáře mají medical: false. */
test("tips: ostatní scénáře mají medical: false", () => {
  for (const scenario of SCENARIOS) {
    if (isMedicalScenario(scenario.id)) continue;
    for (const tip of getTipsForScenario(scenario.id)) {
      assert.equal(tip.medical, false, `${scenario.id}: tip označený jako medical: ${tip.text}`);
    }
  }
});

/** Neznámý (vlastní) scénář nemá tipy — nic se nevymýšlí. */
test("tips: neznámý scénář vrátí prázdné pole", () => {
  assert.deepEqual(getTipsForScenario("vlastni-xyz"), []);
});

/** Každý tip je v TIPS pod svým scénářem. */
test("tips: TIPS pokrývá právě 23 vestavěných scénářů", () => {
  const ids = Object.keys(TIPS).sort();
  assert.deepEqual(ids, SCENARIOS.map((s) => s.id).sort());
});
