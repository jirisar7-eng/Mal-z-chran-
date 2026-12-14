import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { LEARNING_MODULES } from "../src/data/learningModules";
import { ACTIVITY_IMAGES, ARASAAC_ATTRIBUTION, DEFAULT_ACTIVITY_IMAGE_SOURCE } from "../src/lib/activityImages";

test("každá aktivita má vlastní offline obrázek, alt CZ+SK a ARASAAC klíčové slovo", () => {
  const activities = LEARNING_MODULES.flatMap((m) => m.activities);
  assert.equal(activities.length, 36);
  for (const activity of activities) {
    const meta = ACTIVITY_IMAGES[activity.id];
    assert.ok(meta, activity.id);
    assert.ok(meta.keyword.length > 1);
    assert.ok(meta.alt.cs.length > 5 && meta.alt.sk.length > 5);
    const path = `${process.cwd()}/public/learning-images/${activity.id}.webp`;
    assert.ok(existsSync(path), activity.id);
    const webp = readFileSync(path);
    assert.equal(webp.subarray(0, 4).toString(), "RIFF", activity.id);
    assert.equal(webp.subarray(8, 12).toString(), "WEBP", activity.id);
    assert.ok(meta.alt.cs.startsWith("Sam") && meta.alt.sk.startsWith("Sam"), activity.id);
  }
});

test("výchozí zdroj je offline a ARASAAC má atribuci CC BY-NC-SA", () => {
  assert.equal(DEFAULT_ACTIVITY_IMAGE_SOURCE, "generated");
  assert.match(ARASAAC_ATTRIBUTION, /Sergio Palao/);
  assert.match(ARASAAC_ATTRIBUTION, /CC BY-NC-SA/);
  assert.match(ARASAAC_ATTRIBUTION, /Government of Aragon/);
});
