import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PERSONAS } from "../src/lib/personas";
import { translateSk } from "../src/lib/i18n";
import { buildFreeCallSystemPrompt, instantAck, nonEmergencyReply } from "../src/lib/freeCall";
import { anonymizeCallLogs, callLogReportPreview } from "../src/lib/callLogReport";
import { DEFAULT_FEATURE_FLAGS, mergeFeatureFlags } from "../src/lib/featureFlags";

test("uvítání dispečerů bez opakování (1.19.1)", () => {
  // uvítání bez opakování jména, role a linky
  for (const p of Object.values(PERSONAS)) {
    const first = p.name.split(" ")[1];
    assert.equal(p.intro, `Tady ${first}.`, `${p.id}: intro`);
    assert.ok(p.greeting.includes(p.number), `${p.id}: linka v uvítání`);
    assert.equal(p.greeting.split(p.number).length - 1, 1, `${p.id}: linka jen jednou`);
    assert.equal(p.greeting.split(first).length - 1, 1, `${p.id}: jméno jen jednou`);
    assert.ok(!p.greeting.includes(p.name), `${p.id}: celé jméno s rolí se neopakuje`);
    const sk = translateSk(p.greeting);
    assert.ok(sk.includes("Čo sa stalo?") && !sk.includes("tady"), `${p.id}: SK uvítání: ${sk}`);
    assert.equal(translateSk(p.intro), `Tu ${first}.`, `${p.id}: SK intro`);
  }
  const free = readFileSync("src/components/FreeCallScreen.tsx", "utf8");
  assert.ok(free.includes("const greeting = persona.greeting;"), "volný hovor neskládá intro + greeting");
  assert.ok(!free.includes("{persona.name} — {persona.title}"), "nadpis neopakuje roli");
  assert.equal(instantAck("cs"), "Rozumím. Poslouchám tě.");
  assert.equal(instantAck("sk"), "Rozumiem. Počúvam ťa.");
  assert.equal(nonEmergencyReply("Řekni mi vtip"), "To sem nepatří. Trénujeme volání o pomoc. Co se stalo?");
  assert.equal(nonEmergencyReply("Povedz mi vtip", "sk"), "To sem nepatrí. Trénujeme volanie o pomoc. Čo sa stalo?");
  assert.equal(nonEmergencyReply("Hoří u nás doma"), null);
  const prompt = buildFreeCallSystemPrompt(PERSONAS.operator112, {});
  assert.ok(prompt.includes("okamžitá přímá reakce"), "prompt: okamžitá reakce");
  assert.ok(prompt.includes("To sem nepatří"), "prompt: odmítnutí netísňové věty");
  assert.ok(free.includes("setDispatcherLine(instantAck(settings.language))"), "okamžité potvrzení v UI");
  const anon = anonymizeCallLogs([{ id: "x", kind: "free", line: "112", personaName: "Operátor Sam", profileId: "p1", profileName: "Tajné Jméno", startedAt: "2026-12-13T20:00:00Z", entries: [{ role: "child", text: "Tajné Jméno hoří, volejte 606 123 456", at: "2026-12-13T20:00:01Z" }] }]);
  const anonText = JSON.stringify(anon);
  assert.ok(!anonText.includes("Tajné") && !anonText.includes("606") && !anonText.includes("p1"), anonText);
  assert.equal(anon[0].day, "2026-12-13");
  assert.ok(callLogReportPreview([{ id: "x", kind: "free", line: "112", personaName: "Operátor Sam", startedAt: "2026-12-13T20:00:00Z", entries: [] }]).includes("volný hovor"));
  const logsScreen = readFileSync("src/components/CallLogsScreen.tsx", "utf8");
  assert.ok(logsScreen.includes("Souhlasím s odesláním anonymizovaných záznamů"), "výslovný souhlas v UI");
  assert.ok(logsScreen.includes("Náhled anonymizovaných záznamů"), "náhled před odesláním");
  const merged = mergeFeatureFlags({ ...DEFAULT_FEATURE_FLAGS }, { ...DEFAULT_FEATURE_FLAGS, freeCall: false, registration: false });
  assert.equal(merged.freeCall, false);
  assert.equal(merged.registration, false);
  // QA-001: citlivé funkce jsou výchozí fail-closed; zapnuté jsou
  // jen po ověření z obou zdrojů.
  assert.equal(merged.serverAi, false);
  assert.equal(
    mergeFeatureFlags(
      { ...DEFAULT_FEATURE_FLAGS, serverAi: true, registration: true },
      { ...DEFAULT_FEATURE_FLAGS, serverAi: true, registration: true },
    ).serverAi,
    true,
  );
  assert.equal(merged.safetyExit, false);
  const app = readFileSync("src/App.tsx", "utf8");
  assert.ok(app.includes("fetchControlFeatures()"), "Control přepínače při obnově");
  assert.ok(app.includes("visibilitychange"), "obnova při návratu do popředí");
  console.log("greeting191 ok");
});
