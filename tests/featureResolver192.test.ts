/** QA-001 klient (1.19.2): citlivé funkce fail-closed bez
 * čerstvého ověření, expirace mezipaměti po TTL, UI nenabízí
 * vypnutou registraci a admin ukazuje potvrzený/účinný stav. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_FEATURE_FLAGS,
  FEATURE_FLAGS_STALE_TTL_MS,
  cachedFeatureFlags,
  expireSensitiveFlags,
  initialFeatureFlags,
  mergeFeatureFlags,
  normalizeFeatureFlags,
} from "../src/lib/featureFlags";
import { cachedControlFeatures } from "../src/lib/control";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [process.cwd(), join(here, "..")];
const root = candidates.find((c) => existsSync(join(c, "src/lib/featureFlags.ts"))) ?? candidates[0];
const read = (p: string) => readFileSync(join(root, p), "utf8");

class MemoryStorage {
  map = new Map<string, string>();
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { this.map.set(k, String(v)); }
  removeItem(k: string) { this.map.delete(k); }
  clear() { this.map.clear(); }
}
const storage = new MemoryStorage();
(globalThis as { localStorage?: unknown }).localStorage = storage;

const ALL_ON = {
  safetyExit: false, freeCall: true, serverAi: true,
  sync: true, feedback: true, registration: true,
};
const T0 = Date.parse("2026-12-13T20:00:00Z");

test("výchozí hodnoty: citlivé funkce fail-closed, necitlivé zapnuté", () => {
  assert.equal(DEFAULT_FEATURE_FLAGS.safetyExit, false);
  assert.equal(DEFAULT_FEATURE_FLAGS.serverAi, false);
  assert.equal(DEFAULT_FEATURE_FLAGS.registration, false);
  assert.equal(DEFAULT_FEATURE_FLAGS.freeCall, false, "volný hovor je citlivý: bez ověření vypnutý (P0)");
  assert.equal(DEFAULT_FEATURE_FLAGS.feedback, true);
  // Chybějící klíč v odpovědi citlivou funkci nezapne.
  const partial = normalizeFeatureFlags({ flags: { feedback: false } });
  assert.equal(partial.registration, false);
  assert.equal(partial.serverAi, false);
  assert.equal(partial.feedback, false);
  assert.equal(mergeFeatureFlags(null, null).registration, false);
});

test("mezipaměť: v TTL platí, po TTL citlivé zavřené, kill switch drží", () => {
  storage.clear();
  storage.setItem("mz_feature_flags", JSON.stringify({
    flags: { ...ALL_ON, feedback: false },
    fetchedAt: new Date(T0).toISOString(),
  }));
  const fresh = cachedFeatureFlags(T0 + 60_000);
  assert.equal(fresh.registration, true);
  assert.equal(fresh.feedback, false);
  const expired = cachedFeatureFlags(T0 + FEATURE_FLAGS_STALE_TTL_MS + 1);
  assert.equal(expired.registration, false);
  assert.equal(expired.serverAi, false);
  assert.equal(expired.feedback, false, "vypnutí se stářím nezruší");
  assert.equal(expired.freeCall, false, "po TTL se volný hovor zavře");
  // Stará mezipaměť bez času = neověřená.
  storage.setItem("mz_feature_flags", JSON.stringify({ flags: ALL_ON }));
  assert.equal(cachedFeatureFlags(T0).registration, false);
  assert.equal(expireSensitiveFlags(ALL_ON, null, T0).serverAi, false);
});

test("Control mezipaměť po TTL zavře citlivé funkce", () => {
  storage.clear();
  storage.setItem("mz_control_license", JSON.stringify({
    licenseId: "lic-1", edition: "COMMUNITY", entitlements: [],
    status: "active", issuedAt: new Date(T0).toISOString(),
    lastSyncAt: new Date(T0).toISOString(), appVersion: "1.19.2",
    country: null, countryChosen: false, publicKeyJwk: null,
    features: { ...ALL_ON, freeCall: false },
    featuresUpdatedAt: new Date(T0).toISOString(),
  }));
  assert.equal(cachedControlFeatures(T0 + 60_000)?.registration, true);
  const expired = cachedControlFeatures(T0 + FEATURE_FLAGS_STALE_TTL_MS + 1);
  assert.equal(expired?.registration, false);
  assert.equal(expired?.serverAi, false);
  assert.equal(expired?.freeCall, false, "kill switch drží");
});

test("UI: hub nenabízí vypnutou registraci, admin ukazuje potvrzený a účinný stav", () => {
  const account = read("src/components/settings/SettingsAccount.tsx");
  assert.ok(account.includes("disabled={!featureFlags.registration}"));
  assert.ok(account.includes("FEATURE_DISABLED_MESSAGE"));
  assert.ok(account.includes("Export dat a odvolání souhlasu zůstávají dostupné."));
  assert.ok(account.includes("Souhlas a výmaz účtu zůstávají dostupné."));
  const admin = read("src/components/settings/account/AdminFeatureFlags.tsx");
  assert.ok(admin.includes("potvrzený místní stav"));
  assert.ok(admin.includes("účinný stav"));
  assert.ok(admin.includes("neuložená změna"));
  assert.ok(admin.includes("Rozpor:"));
  assert.ok(admin.includes("feature_conflict"));
  assert.ok(admin.includes("Potvrzený stav synchronizován"));
});

test("počáteční stav: volný hovor zakázaný do ověření přepínačů (P0)", () => {
  const allOn = { ...DEFAULT_FEATURE_FLAGS, freeCall: true, serverAi: true, registration: true };
  assert.equal(initialFeatureFlags(allOn, allOn).freeCall, false, "ani čerstvá mezipaměť tlačítko neaktivuje");
  assert.equal(initialFeatureFlags(allOn, null).freeCall, false);
  const app = read("src/App.tsx");
  assert.ok(app.includes("initialFeatureFlags(cachedFeatureFlags(), cachedControlFeatures())"), "App startuje z neověřeného stavu");
});
