import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * AI dispečer (1.18.23): velké potvrzení o trénování jen při prvním
 * výběru nebo změně poskytovatele/klíče; po potvrzení krátký řádek
 * se stavem a Změnit (odvolání). Souhlas doložitelný časem.
 */
const hub = readFileSync(join(process.cwd(), "src/components/settings/SettingsAi.tsx"), "utf8");
const provider = readFileSync(join(process.cwd(), "src/components/settings/ai/SettingsAiProvider.tsx"), "utf8");
const ai = readFileSync(join(process.cwd(), "src/lib/ai.ts"), "utf8");
const validator = readFileSync(join(process.cwd(), "src/lib/storageValidator.ts"), "utf8");
const i18n = readFileSync(join(process.cwd(), "src/lib/i18n.ts"), "utf8");

test("plné potvrzení jen při prvním výběru / změně, pak krátký řádek", () => {
  assert.ok(hub.includes("ackContextChanged"), "změna poskytovatele/klíče se pozná");
  assert.ok(hub.includes("ackNeedsFull || ackExpanded"), "hub: plné jen když je potřeba nebo Změnit");
  assert.ok(provider.includes("ackNeedsFull || ackExpanded"), "podstránka stejně");
  for (const src of [hub, provider]) {
    assert.ok(src.includes("Trénování na datech: <b>potvrzeno</b>"), "krátký řádek se stavem");
    assert.ok(src.includes("Změnit"), "možnost změnit/odvolat");
  }
  assert.ok(hub.includes("Rozumím, že"), "plné znění potvrzení zůstává");
});

test("souhlas doložitelný časem a odvolatelný, brány drží", () => {
  assert.ok(ai.includes("trainingAckAt"), "čas potvrzení v nastavení");
  assert.ok(validator.includes("trainingAckAt"), "validator čas zachová");
  assert.ok(hub.includes("delete next[activeProvider]"), "odvolání maže čas");
  assert.ok(hub.includes("ackNeedsFull ? false : aiEnabled"), "bez potvrzení se neuloží zapnuté");
  assert.ok(hub.includes("if (ackNeedsFull) return;"), "bez potvrzení nejde test");
});

test("úvod po nastavení zkrácený, celé vysvětlení pod rozbalením", () => {
  assert.ok(hub.includes("AI dispečer je nastavený"), "krátký úvod po nastavení");
  assert.ok(hub.includes("Jak AI dispečer funguje"), "rozbalovací vysvětlení");
  assert.ok(i18n.includes("Trénovanie na údajoch"), "SK fráze");
});
