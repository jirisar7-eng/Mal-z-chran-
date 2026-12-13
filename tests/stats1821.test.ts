/**
 * Testy 1.18.21 — každá návštěva se počítá anonymně.
 * Rozhodnutí Jiřího 13. 12. 2026: souhrnné anonymní statistiky
 * (návštěvy, tréninky, zdroj návštěvy) běží všem bez souhlasu,
 * bez cookies a bez ukládání IP. Souhlas rodiče gateuje jen
 * příznak uniqueConsent pro denní otisk IP (unikátní připojení).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  SETTINGS_KEY,
  flushStatsQueue,
  isValidStatsEvent,
  loadStatsQueue,
  recordTrainingCompleted,
  recordTrainingStarted,
  recordVisit,
  sendStatsEvent,
  statsEnabled,
} from "../src/lib/stats";
import type { StatsEvent } from "../src/lib/stats";

function installFakeStorage() {
  const store = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  delete (globalThis as Record<string, unknown>).document;
  return store;
}

/** Fake fetch, který si pamatuje odeslaná těla událostí. */
function capturingFetch() {
  const bodies: StatsEvent[] = [];
  const fn = (async (_url: string, init: { body: string }) => {
    bodies.push(JSON.parse(init.body) as StatsEvent);
    return { status: 202, ok: true };
  }) as unknown as typeof fetch;
  return { fn, bodies };
}

function failingFetch(): typeof fetch {
  return (async () => {
    throw new Error("network down");
  }) as unknown as typeof fetch;
}

test("1.18.21 bez souhlasu se návštěva i trénink započítají anonymně vč. zdroje, bez příznaku", async () => {
  installFakeStorage();
  assert.equal(statsEnabled(), false);
  const { fn, bodies } = capturingFetch();
  await recordVisit(fn);
  await recordTrainingStarted("pozar", fn);
  await recordTrainingCompleted("pozar", fn);
  assert.equal(bodies.length, 3);
  assert.equal(bodies[0].type, "visit");
  assert.deepEqual(bodies[0].source, { referrerDomain: "direct" });
  assert.equal(bodies[0].uniqueConsent, undefined, "bez souhlasu žádný příznak otisku");
  assert.equal(bodies[1].type, "training_started");
  assert.equal(bodies[2].type, "training_completed");
});

test("1.18.21 odmítnutí souhlasu anonymní součet nezastaví, zastaví jen příznak", async () => {
  const store = installFakeStorage();
  store.set("mz_cookie_consent", "rejected");
  store.set(SETTINGS_KEY, JSON.stringify({ statsEnabled: true }));
  assert.equal(statsEnabled(), false, "odmítnutí má přednost před nastavením");
  const { fn, bodies } = capturingFetch();
  await recordVisit(fn);
  await recordTrainingStarted("plyn", fn);
  assert.equal(bodies.length, 2, "návštěva i trénink se odešlou i po odmítnutí");
  assert.equal(bodies[0].uniqueConsent, undefined);
  assert.ok(bodies[0].source, "zdroj návštěvy se počítá i bez souhlasu");
});

test("1.18.21 se souhlasem (lišta i nastavení) nese návštěva příznak uniqueConsent", async () => {
  const store = installFakeStorage();
  store.set("mz_cookie_consent", "accepted");
  const a = capturingFetch();
  await recordVisit(a.fn);
  assert.equal(a.bodies[0].uniqueConsent, true);

  const store2 = installFakeStorage();
  store2.set(SETTINGS_KEY, JSON.stringify({ statsEnabled: true }));
  const b = capturingFetch();
  await recordVisit(b.fn);
  assert.equal(b.bodies[0].uniqueConsent, true);
});

test("1.18.21 čerstvá událost s příznakem bez souhlasu se příznaku zbaví", async () => {
  installFakeStorage();
  const { fn, bodies } = capturingFetch();
  const sent = await sendStatsEvent(
    { type: "visit", appVersion: "1.18.21", uniqueConsent: true },
    fn,
  );
  assert.equal(sent, true, "anonymní návštěva se odešle");
  assert.equal(bodies[0].uniqueConsent, undefined, "otisk bez souhlasu nikdy");
});

test("1.18.21 offline fronta zachová příznak zaznamenaný při vzniku události", async () => {
  const store = installFakeStorage();
  store.set("mz_cookie_consent", "accepted");
  await recordVisit(failingFetch());
  const queue = loadStatsQueue();
  assert.equal(queue.length, 1);
  assert.equal(queue[0].uniqueConsent, true, "příznak je uložený ve frontě");
  // Rodič mezitím souhlas odvolá — fronta se přesto odešle
  // (anonymní součet) a příznak zaznamenaný při vzniku zůstane.
  store.set("mz_cookie_consent", "rejected");
  const { fn, bodies } = capturingFetch();
  const sent = await flushStatsQueue(fn);
  assert.equal(sent, 1);
  assert.equal(bodies[0].uniqueConsent, true);
  assert.deepEqual(loadStatsQueue(), []);
});

test("1.18.21 offline fronta bez příznaku se odešle i po odmítnutí", async () => {
  const store = installFakeStorage();
  await recordVisit(failingFetch());
  assert.equal(loadStatsQueue().length, 1);
  assert.equal(loadStatsQueue()[0].uniqueConsent, undefined);
  store.set("mz_cookie_consent", "rejected");
  const { fn, bodies } = capturingFetch();
  assert.equal(await flushStatsQueue(fn), 1);
  assert.equal(bodies[0].type, "visit");
  assert.equal(bodies[0].uniqueConsent, undefined);
});

test("1.18.21 validace příznaku uniqueConsent na klientu", () => {
  assert.ok(isValidStatsEvent({ type: "visit", appVersion: "1.18.21", uniqueConsent: true }));
  assert.ok(isValidStatsEvent({ type: "visit", appVersion: "1.18.21", uniqueConsent: false }));
  assert.ok(isValidStatsEvent({ type: "visit", appVersion: "1.18.21" }));
  assert.ok(!isValidStatsEvent({ type: "visit", appVersion: "1.18.21", uniqueConsent: "ano" }));
  assert.ok(!isValidStatsEvent({ type: "visit", appVersion: "1.18.21", uniqueConsent: 1 }));
  assert.ok(
    !isValidStatsEvent({
      type: "training_started",
      scenarioId: "pozar",
      appVersion: "1.18.21",
      uniqueConsent: true,
    }),
    "příznak patří jen k návštěvě",
  );
});

test("1.18.21 texty říkají poctivě: součty všem, otisk jen se souhlasem", () => {
  const root = process.cwd();
  const read = (rel: string) => readFileSync(join(root, rel), "utf8");
  const banner = read("src/components/CookieBanner.tsx");
  assert.ok(banner.includes("počítáme anonymně u všech"));
  assert.ok(banner.includes("Odmítnutí anonymní součty nezastaví, zastaví jen unikátní připojení"));
  assert.ok(banner.includes("Odmietnutie anonymné súčty nezastaví, zastaví len unikátne pripojenia"));
  const privacy = read("src/components/settings/SettingsPrivacy.tsx");
  assert.ok(privacy.includes("Unikátní připojení (otisk IP)"));
  assert.ok(privacy.includes("Souhrnné anonymní statistiky běží všem bez souhlasu"));
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(terms.includes("počítají u všech"));
  assert.ok(terms.includes("Právní revize tohoto zpracování stále čeká"));
  const stats = read("src/components/StatsScreen.tsx");
  assert.ok(stats.includes("počítají u všech bez souhlasu"));
  // Prezentační web (jen PWA strom má kopii prezentace/).
  const scriptPath = join(root, "prezentace/script.js");
  if (existsSync(scriptPath)) {
    const script = readFileSync(scriptPath, "utf8");
    assert.ok(script.includes('sendVisit(consent === "accepted")'), "web počítá každou návštěvu");
    assert.ok(script.includes("event.uniqueConsent = true"), "příznak jen se souhlasem");
    assert.ok(script.includes("Odmítnutí anonymní součty nezastaví"));
    assert.ok(script.includes("Odmietnutie anonymné súčty nezastaví"));
    const webTermsSk = read("prezentace/sk/podminky.html");
    assert.ok(webTermsSk.includes("počítajú u všetkých návštevníkov bez súhlasu"));
    assert.ok(webTermsSk.includes("Právna revízia tohto spracovania stále čaká"));
  }
});
