import test from "node:test";
import assert from "node:assert/strict";
import { SCENARIOS } from "../src/data/scenarios";
import {
  REVIEW_REQUIRED_IDS,
  scenariosNeedingExpertReview,
  validateScenarios,
} from "../src/lib/scenarioValidator";

test("všech 10 vestavěných scénářů projde bez chyb", () => {
  assert.equal(SCENARIOS.length, 10);
  assert.deepEqual(validateScenarios(SCENARIOS), []);
});

test("poškozený scénář s „Sanitka už jede“ a špatným číslem hlásí chyby", () => {
  const broken = {
    ...SCENARIOS[1],
    number: "999",
    steps: SCENARIOS[1].steps.map((step, i) =>
      i === 0
        ? {
            ...step,
            options: step.options.map((opt, j) =>
              j === 0 ? { ...opt, reply: "Dobře, rozumím. Sanitka už jede." } : opt,
            ),
          }
        : step,
    ),
  };
  const errors = validateScenarios([broken]);
  assert.ok(errors.length >= 2, `čekány aspoň 2 chyby, je: ${errors.join(" | ")}`);
  assert.ok(errors.some((e) => e.includes("999")), "chyba má zmínit špatné číslo 999");
  assert.ok(errors.some((e) => e.includes("už jede")), "chyba má zmínit „už jede“");
});

test("poškozený scénář se slibem „já jim zavolám“ hlásí chybu", () => {
  const broken = {
    ...SCENARIOS[9],
    steps: SCENARIOS[9].steps.map((step, i) =>
      i === 3
        ? {
            ...step,
            options: step.options.map((opt, j) =>
              j === 1 ? { ...opt, reply: "To nevadí, já jim zavolám." } : opt,
            ),
          }
        : step,
    ),
  };
  const errors = validateScenarios([broken]);
  assert.ok(errors.length >= 1);
  assert.ok(errors.some((e) => e.includes("zavolám")));
});

test("scénář s málo kroky a bez repliky hlásí chyby", () => {
  const broken = {
    id: "test",
    title: "Test",
    number: "112",
    steps: [{ question: "Co se stalo?", options: [{ text: "Nic.", ok: true }] }],
  };
  const errors = validateScenarios([broken]);
  assert.ok(errors.some((e) => e.includes("2 kroky") || e.includes("aspoň 2")));
  assert.ok(errors.some((e) => e.includes("replika")));
});

test("REVIEW_REQUIRED_IDS obsahuje zdravotnické scénáře", () => {
  assert.deepEqual(
    [...REVIEW_REQUIRED_IDS].sort(),
    ["bezvedomi", "krvaceni", "plyn", "popalenina", "uraz"].sort(),
  );
});

test("scenariosNeedingExpertReview vrátí 5 zdravotnických scénářů", () => {
  const need = scenariosNeedingExpertReview(SCENARIOS);
  assert.equal(need.length, 5);
  assert.deepEqual(
    need.map((s) => s.id).sort(),
    ["bezvedomi", "krvaceni", "plyn", "popalenina", "uraz"].sort(),
  );
  assert.deepEqual(scenariosNeedingExpertReview("není pole"), []);
});
