import test from "node:test";
import assert from "node:assert/strict";
import {
  validateAudience,
  validateLearningMode,
  validateAvatar,
  validateProfile,
  validateProgress,
  validateSettings,
  validateTheme,
} from "../src/lib/storageValidator";
import { DEFAULT_SETTINGS } from "../src/lib/storage";

test("neznámý avatar → fallback", () => {
  assert.equal(validateAvatar("neexistuje", "sam"), "sam");
  assert.equal(validateAvatar("ema", "sam"), "ema");
  assert.equal(validateAvatar(undefined, "robot"), "robot");
  assert.equal(validateAvatar(123, "neexistuje"), "sam");
});

test("hvězdy 5 → 3, záporné pokusy → 0, neznámé id → zahodit", () => {
  const out = validateProgress({
    pozar: { stars: 5, count: -2, skills: { "popsal-situaci": 2 } },
    neexistuje: { stars: 3, count: 1, skills: {} },
  });
  assert.equal(out.pozar.stars, 3);
  assert.equal(out.pozar.count, 0);
  assert.deepEqual(out.pozar.skills, { "popsal-situaci": 2 });
  assert.equal("neexistuje" in out, false);
});

test("vlastní id scénáře se zachová, když je předané jako známé", () => {
  const out = validateProgress(
    { muj: { stars: 2, count: 1, skills: {} } },
    ["muj"],
  );
  assert.equal(out.muj.stars, 2);
});

test("poškozený profil → výchozí", () => {
  const out = validateProfile({ name: "", age: 99, avatar: "neexistuje" });
  assert.equal(out.name, "Dítě");
  assert.equal(out.age, null);
  assert.equal(out.avatar, "sam");
  assert.equal(out.street, "");
  assert.equal(out.theme.mode, "light");
  assert.deepEqual(validateProfile(null).name, "Dítě");
  assert.deepEqual(validateProfile("text").avatar, "sam");
});

test("validní data projdou beze změny", () => {
  const progress = {
    pozar: { stars: 2, count: 3, skills: { "popsal-situaci": 2 } },
  };
  assert.deepEqual(validateProgress(progress), progress);

  const profile = {
    id: "p1",
    name: "Anička",
    age: 8,
    avatar: "ema",
    audience: "girl",
    street: "Slunečná",
    houseNumber: "12",
    city: "Pardubice",
    placeNote: "",
    access: { state: "odemceno", note: "" },
    healthNotes: "",
    healthNotesAllowed: false,
    adultsAtHome: "",
    closeContact: "",
    theme: { mode: "light", custom: null, textSize: "normal" },
  } as const;
  const checked = validateProfile(profile);
  assert.equal(checked.name, "Anička");
  assert.equal(checked.age, 8);
  assert.equal(checked.avatar, "ema");
  assert.equal(checked.audience, "girl");

  assert.deepEqual(validateSettings(DEFAULT_SETTINGS, DEFAULT_SETTINGS), DEFAULT_SETTINGS);
  const settings = { ...DEFAULT_SETTINGS, childName: "Anička", tts: true };
  assert.deepEqual(validateSettings(settings, DEFAULT_SETTINGS), settings);
});

test("validateSettings zahodí neznámé klíče a špatné typy", () => {
  const out = validateSettings(
    { childName: 123, tts: "ano", neznamyKlic: true, ai: { provider: "neznamy" } },
    DEFAULT_SETTINGS,
  );
  assert.equal(out.childName, "");
  // Neplatné tts + chybějící příznak migrace 1.18.2 → migrace zapne
  // předčítání na true (staré „vypnuto" byl jen výchozí stav).
  assert.equal(out.tts, true);
  assert.equal(out.ttsMigrated182, true);
  assert.equal("neznamyKlic" in out, false);
  assert.equal(out.ai.provider, "groq");
});

test("validateTheme a validateAudience", () => {
  assert.equal(validateTheme({ mode: "dark", custom: null, textSize: "large" }).mode, "dark");
  assert.equal(validateTheme("text").mode, "light");
  assert.equal(validateTheme(null).mode, "light");
  assert.equal(validateAudience("boy"), "boy");
  assert.equal(validateAudience("adult"), "adult");
  assert.equal(validateAudience("neznamy"), undefined);
  assert.equal(validateAudience(undefined), undefined);
});


test("learningMode se zachová při validaci profilu po reloadu (regrese 1.20.0)", () => {
  for (const learningMode of [
    "preschool",
    "school",
    "simple",
    "adult",
    "senior",
  ] as const) {
    const stored = JSON.parse(
      JSON.stringify({ id: "p1", name: "Test", learningMode }),
    ) as unknown;
    assert.equal(validateLearningMode(learningMode), learningMode);
    assert.equal(validateProfile(stored).learningMode, learningMode);
  }

  assert.equal(validateLearningMode("neznamy"), undefined);
  assert.equal(
    validateProfile({ id: "p1", name: "Test", learningMode: "neznamy" })
      .learningMode,
    undefined,
  );
});
