/** Hairpin oprava 1.19.2: backend se ptá Controlu nejdřív
 * interně (synthesis-control:8787), veřejná adresa je záloha.
 * Regrese: Control feedback/registration=false, ale
 * /api/features vracelo true, protože jediné (veřejné)
 * volání z kontejneru selhalo a fail-open byl tichý. */
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  CONTROL_DEFAULT_BASE_URLS, controlBaseUrls, createFeatureFlagTables,
  fetchControlFlags, getEffectiveFeatureFlags, resetControlFlagsCache,
} from "./server/featureFlags.mjs";

const savedEnv = process.env.CONTROL_BASE_URL;
test.after(() => {
  if (savedEnv === undefined) delete process.env.CONTROL_BASE_URL;
  else process.env.CONTROL_BASE_URL = savedEnv;
  resetControlFlagsCache();
});
function db() {
  const d = new DatabaseSync(":memory:");
  createFeatureFlagTables(d);
  return d;
}
const okRes = (features) => ({ ok: true, status: 200, json: async () => ({ ok: true, features }) });
const ALL = { safetyExit: false, freeCall: true, serverAi: true, sync: true, feedback: false, registration: false };

test("výchozí adresy: interní první, veřejná záloha", () => {
  assert.deepEqual(CONTROL_DEFAULT_BASE_URLS,
    ["http://synthesis-control:8787", "https://control.tatovacesta.cz"]);
  assert.deepEqual(controlBaseUrls({}), CONTROL_DEFAULT_BASE_URLS);
});

test("env CONTROL_BASE_URL přepíše adresy, prázdná vypne", async () => {
  assert.deepEqual(controlBaseUrls({ CONTROL_BASE_URL: "http://127.0.0.1:9/" }), ["http://127.0.0.1:9"]);
  assert.deepEqual(
    controlBaseUrls({ CONTROL_BASE_URL: "http://a:1, https://b.example/" }),
    ["http://a:1", "https://b.example"]);
  process.env.CONTROL_BASE_URL = "";
  resetControlFlagsCache();
  let called = 0;
  assert.equal(await fetchControlFlags(async () => { called++; throw new Error("x"); }), null);
  assert.equal(called, 0);
});

test("interní adresa odpoví: veřejná se nevolá, vypnutí platí", async () => {
  delete process.env.CONTROL_BASE_URL;
  resetControlFlagsCache();
  const urls = [];
  const flags = await getEffectiveFeatureFlags(db(), async (url) => {
    urls.push(url);
    return okRes(ALL);
  });
  assert.deepEqual(urls,
    ["http://synthesis-control:8787/v1/products/BEZPECNE_SE_SAMEM/features"]);
  assert.equal(flags.feedback, false);
  assert.equal(flags.registration, false);
  assert.equal(flags.freeCall, false); // 1.20.1: místní default false do revize, Control true nestačí
});

test("interní selže (hairpin scénář): záloha veřejná, vypnutí platí", async () => {
  delete process.env.CONTROL_BASE_URL;
  resetControlFlagsCache();
  const urls = [];
  const flags = await getEffectiveFeatureFlags(db(), async (url) => {
    urls.push(url);
    if (url.startsWith("http://synthesis-control:8787")) {
      const e = new Error("fetch failed");
      e.cause = { code: "ENOTFOUND" };
      throw e;
    }
    return okRes(ALL);
  });
  assert.equal(urls.length, 2);
  assert.ok(urls[1].startsWith("https://control.tatovacesta.cz/"));
  assert.equal(flags.feedback, false);
  assert.equal(flags.registration, false);
});

test("žádná adresa neodpovídá: citlivé fail-closed, necitlivé místní, zalogované", async () => {
  delete process.env.CONTROL_BASE_URL;
  resetControlFlagsCache();
  const warnings = [];
  const origWarn = console.warn;
  console.warn = (...a) => warnings.push(a.join(" "));
  try {
    const flags = await getEffectiveFeatureFlags(db(), async () => {
      throw new Error("fetch failed");
    });
    assert.equal(flags.feedback, true, "necitlivá platí místní");
    assert.equal(flags.registration, false, "citlivá fail-closed (QA-001)");
    assert.equal(flags.serverAi, false, "citlivá fail-closed (QA-001)");
  } finally {
    console.warn = origWarn;
  }
  assert.equal(warnings.length, 3);
  assert.match(warnings[2], /fail-closed/);
});
