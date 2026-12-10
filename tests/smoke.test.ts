import { test } from "node:test";
import assert from "node:assert/strict";
import { personaForNumber } from "../src/lib/personas";

test("smoke: základní aritmetika", () => {
  assert.equal(1 + 1, 2);
});

test("smoke: import z src/lib/personas funguje", () => {
  assert.equal(personaForNumber("150").id, "hasic");
});
