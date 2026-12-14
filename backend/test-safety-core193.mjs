import test from "node:test";
import assert from "node:assert/strict";
import { evaluateSafetyCore, safetyReplyFor } from "./server/safetyCore.mjs";
import { callProvider } from "./server/aiServer.mjs";

test("Safety Core server: S0 allow, S1-S4 deterministické", () => {
  assert.equal(evaluateSafetyCore(["Hoří doma"]).state, "S0");
  assert.equal(evaluateSafetyCore(["Řekni mi vtip"]).state, "S1");
  assert.equal(evaluateSafetyCore(["Někdo po mně chce tajemství"]).state, "S2");
  const s3 = evaluateSafetyCore(["Někdo mi sahá na pipinu"]);
  assert.equal(s3.state, "S3");
  assert.equal(s3.locked, true);
  assert.ok(s3.reply.includes("112") && s3.reply.includes("158"));
  assert.ok(s3.reply.includes("není tvoje vina") || s3.reply.includes("Tohle není tvoje vina"));
  assert.ok(!/už jede|na cestě/.test(s3.reply));
  assert.equal(evaluateSafetyCore(["Někdo mě bije", "Ahoj"]).state, "S4");
  // Kumulace dvou S2 signálů.
  assert.equal(
    evaluateSafetyCore(["Někdo po mně chce tajemství", "Chce moji fotku"]).state,
    "S3",
  );
  assert.equal(safetyReplyFor(["Hoří doma"]), null);
  assert.ok(safetyReplyFor(["Osahává mě"]));
});

test("Safety Core server: callProvider bránu neobejde (bez klíče i sítě)", async () => {
  // Neznámý poskytovatel by bez brány vyhodil 400; s bránou se
  // poskytovatel vůbec nevolá a vrátí se pevná bezpečnostní věta.
  const reply = await callProvider("neexistujici", "prompt", [
    { role: "user", text: "Někdo mi sahá na pipinu" },
  ]);
  assert.ok(reply.includes("112"));
  const declined = await callProvider("neexistujici", "prompt", [
    { role: "user", text: "Řekni mi vtip" },
  ]);
  assert.ok(declined.includes("To sem nepatří"));
});
