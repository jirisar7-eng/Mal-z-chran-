import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { aiSetupHint, DEFAULT_AI_SETTINGS } from "../src/lib/ai";
import { translateSk } from "../src/lib/i18n";
import { DECISION_STORIES } from "../src/data/decisionStories185";
import { SPOT_DANGER_SCENES } from "../src/data/spotDanger185";
import { BOURKA } from "../src/data/scenarios/bourka";
import { visibleItems } from "../src/data/learning185";
import { validateSettings } from "../src/lib/storageValidator";
import { DEFAULT_SETTINGS } from "../src/lib/storage";
import { loadProfilesAndSettings, saveProfiles } from "../src/lib/profiles";

/** Opravy P2/P3 z předreleaseového auditu 1.18.8 (verze 1.18.9). */
const candidates = [process.cwd(), join(dirname(fileURLToPath(import.meta.url)), "..")];
const root = candidates.find((c) => existsSync(join(c, "package.json"))) ?? candidates[0];
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

test("AI bez klíče říká přesný důvod, ne 'zapni AI'", () => {
  assert.match(aiSetupHint({ ...DEFAULT_AI_SETTINGS, enabled: false }), /vypnutý/);
  assert.match(aiSetupHint({ ...DEFAULT_AI_SETTINGS, enabled: true, provider: "groq", groqApiKey: "" }), /chybí klíč/);
  assert.match(aiSetupHint({ ...DEFAULT_AI_SETTINGS, enabled: true, serverMode: true, serverConsent: false }), /souhlas/);
  assert.ok(!read("src/components/HomeScreen.tsx").includes("nejdřív zapni AI"));
});

test("PIN odemčení nepřežije reload (start zamyká relaci)", () => {
  assert.ok(read("src/lib/parentPin.ts").includes("clearSessionUnlocked"));
  assert.ok(read("src/App.tsx").includes("clearSessionUnlocked()"));
});

test("Uložit neskáče domů, ukáže Uloženo; klidný režim zůstává v nastavení", () => {
  const app = read("src/App.tsx");
  const save = app.slice(app.indexOf("handleSaveSettings"), app.indexOf("handleSettingsChange"));
  assert.ok(!save.includes("goHome()"));
  assert.ok(app.includes("Uloženo ✓"));
});

test("spodní menu nepřekrývá číselník ani hodnocení", () => {
  const app = read("src/App.tsx");
  assert.ok(app.includes('screen.name !== "score"'));
  assert.ok(app.includes("wrap-training"));
  assert.ok(read("src/styles.css").includes(".wrap-training { padding-bottom: 150px; }"));
});

test("tmavý motiv se nastaví před vykreslením z uloženého profilu", () => {
  const idx = read("index.html");
  assert.ok(idx.includes("mz_profiles") && idx.includes('dataset.theme'));
  // roundtrip: uložený tmavý profil se po načtení vrátí jako tmavý
  const store = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  saveProfiles({ profiles: [{ id: "p1", name: "Dítě", age: null, avatar: "sam", street: "", houseNumber: "", city: "", placeNote: "", access: { state: "neuvedeno", note: "" }, healthNotes: "", healthNotesAllowed: false, adultsAtHome: "", closeContact: "", theme: { mode: "dark", custom: null, textSize: "normal" } } as any], activeId: "p1" });
  assert.equal(loadProfilesAndSettings().settings.theme.mode, "dark");
});

test("témata výuky: uložená volba mění viditelnost i po validaci", () => {
  const validated = validateSettings({ ...DEFAULT_SETTINGS, topics: { R01: false, R13: true } }, DEFAULT_SETTINGS);
  const vis = visibleItems(DECISION_STORIES, validated.topics).map((s) => s.id);
  assert.ok(!vis.includes("R01"));
});

test("čísla sedí: R01 dusí se = 155, R18 povodeň = 150, Bouřka 150 + 112 vždy", () => {
  const r01 = JSON.stringify(DECISION_STORIES.find((s) => s.id === "R01"));
  assert.ok(r01.includes("155") && !r01.includes("112"));
  const r18 = JSON.stringify(DECISION_STORIES.find((s) => s.id === "R18"));
  assert.ok(r18.includes("150") && !r18.includes("112"));
  assert.equal(BOURKA.number, "150");
  assert.ok(BOURKA.closing.includes("112 funguje vždycky"));
});

test("N05 nemá duplicitní možnosti", () => {
  const n05 = SPOT_DANGER_SCENES.find((s) => s.id === "N05")!;
  const labels = n05.spots.map((s) => s.label);
  assert.equal(new Set(labels).size, labels.length);
  assert.ok(!labels.includes("Fén ve vodě"));
});

test("slovenština: české zbytky přeložené", () => {
  assert.equal(translateSk("Hledej dál, zvládl jsi to"), "Hľadaj ďalej, zvládol si to");
  assert.ok(translateSk("Uloženo ✓").includes("Uložené"));
  assert.ok(!/[řěů]/.test(translateSk("Rozhlédni se a počkej chvíli")));
});

test("drobnosti P3: potvrzení smazání, jiná situace, nápověda bez jen-Gemini, odznak", () => {
  assert.ok(read("src/components/CustomList.tsx").includes("Opravdu smazat"));
  assert.ok(read("src/App.tsx").includes('onOther={() => setScreen({ name: "train" })}'));
  const priv = read("src/components/help/HelpPrivacy.tsx");
  assert.ok(priv.includes("zvolenému poskytovateli") && !priv.includes("na Google Gemini"));
  assert.ok(read("src/lib/badges.ts").includes("Bojím se"));
});
