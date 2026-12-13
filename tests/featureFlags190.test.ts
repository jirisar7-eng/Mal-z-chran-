/** Administrace přepínačů funkcí (1.19.0). */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_FEATURE_FLAGS, normalizeFeatureFlags } from "../src/lib/featureFlags";
const here = dirname(fileURLToPath(import.meta.url));
const candidates = [process.cwd(), join(here, ".."), join(here, "..", "..", "maly-zachranar-pwa"), join(here, "..", "..", "maly-zachranar")];
const root = candidates.find((c) => existsSync(join(c, "src/lib/featureFlags.ts"))) ?? candidates[0];
const read = (p: string) => readFileSync(join(root, p), "utf8");
test("bezpečné výchozí hodnoty: SAFETY_EXIT vypnuté", () => {
  assert.equal(DEFAULT_FEATURE_FLAGS.safetyExit, false);
  assert.equal(normalizeFeatureFlags(null).safetyExit, false);
  assert.equal(normalizeFeatureFlags({ flags: { safetyExit: true, neco: true } }).safetyExit, true);
  assert.equal(normalizeFeatureFlags({ flags: [{ key: "sync", enabled: false }] }).sync, false);
});
test("admin obrazovka: seznam, potvrzení citlivé funkce, audit log", () => {
  const ui = read("src/components/settings/account/AdminFeatureFlags.tsx");
  assert.ok(ui.includes("Přepínače funkcí"));
  assert.ok(ui.includes("alertdialog"));
  assert.ok(ui.includes("Ano, potvrdit změnu"));
  assert.ok(ui.includes("Audit log přepínačů"));
  const admin = read("src/components/settings/account/SettingsAccountAdmin.tsx");
  assert.ok(admin.includes("AdminFeatureFlags"));
  const lib = read("src/lib/featureFlags.ts");
  assert.ok(lib.includes("/api/admin/features"));
  assert.ok(lib.includes("confirm"));
});

test("aplikace si příznaky stáhne a vypne volný hovor i podněty", () => {
  const app = read("src/App.tsx");
  assert.ok(app.includes("fetchFeatureFlags"));
  assert.ok(app.includes("cachedFeatureFlags"));
  assert.ok(app.includes("featureFlags.freeCall"));
  assert.ok(app.includes("featureFlags.feedback"));
  assert.ok(app.includes("Volný hovor je dočasně vypnutý"));
});
