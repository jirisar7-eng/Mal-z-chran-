import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LOCAL_STATS_KEY,
  MAX_QUEUE_ITEMS,
  STATS_QUEUE_KEY,
  flushStatsQueue,
  isValidStatsEvent,
  loadLocalStats,
  loadStatsQueue,
  queueStatsEvent,
  recordLocal,
  sendStatsEvent,
} from "../src/lib/stats";
import type { StatsEvent } from "../src/lib/stats";

/** Minimální localStorage pro node (v prohlížeči je nativní). */
function installFakeStorage() {
  const store = new Map<string, string>([["mz_settings", JSON.stringify({ statsEnabled: true })]]);
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  return store;
}

const visit: StatsEvent = { type: "visit", appVersion: "1.15.0" };
const started: StatsEvent = { type: "training_started", scenarioId: "pozar", appVersion: "1.15.0" };
const completed: StatsEvent = { type: "training_completed", scenarioId: "pozar", appVersion: "1.15.0" };

test("stats: lokální počítadlo — návštěvy a tréninky podle situace", () => {
  installFakeStorage();
  recordLocal(visit);
  recordLocal(visit);
  recordLocal(started);
  recordLocal(completed);
  recordLocal({ type: "training_started", scenarioId: "plyn", appVersion: "1.15.0" });
  const stats = loadLocalStats();
  assert.equal(stats.visits, 2);
  assert.equal(stats.trainingsStarted, 2);
  assert.equal(stats.trainingsCompleted, 1);
  assert.deepEqual(stats.byScenario.pozar, { started: 1, completed: 1 });
  assert.deepEqual(stats.byScenario.plyn, { started: 1, completed: 0 });
});

test("stats: lokální počítadlo se ukládá pod klíčem mz_local_stats", () => {
  const store = installFakeStorage();
  recordLocal(visit);
  const raw = store.get(LOCAL_STATS_KEY);
  assert.ok(raw);
  assert.equal(JSON.parse(raw).visits, 1);
});

test("stats: poškozené lokální počítadlo = prázdné, nespadne", () => {
  const store = installFakeStorage();
  store.set(LOCAL_STATS_KEY, "{neplatny json");
  assert.deepEqual(loadLocalStats(), {
    visits: 0,
    trainingsStarted: 0,
    trainingsCompleted: 0,
    byScenario: {},
  });
});

test("stats: fronta — max. 50 položek, nejstarší vypadnou", () => {
  installFakeStorage();
  for (let i = 0; i < 55; i++) {
    queueStatsEvent({ type: "visit", appVersion: `1.15.0-${i}` });
  }
  const queue = loadStatsQueue();
  assert.equal(queue.length, MAX_QUEUE_ITEMS);
  assert.equal(queue[0].appVersion, "1.15.0-5");
  assert.equal(queue[queue.length - 1].appVersion, "1.15.0-54");
});

test("stats: fronta se ukládá pod klíčem mz_stats_queue", () => {
  const store = installFakeStorage();
  queueStatsEvent(visit);
  assert.equal(JSON.parse(store.get(STATS_QUEUE_KEY) ?? "[]").length, 1);
});

test("stats: validace událostí", () => {
  assert.equal(isValidStatsEvent(visit), true);
  assert.equal(isValidStatsEvent(started), true);
  assert.equal(isValidStatsEvent({ type: "visit" }), false); // bez appVersion
  assert.equal(isValidStatsEvent({ type: "neznamy", appVersion: "1.15.0" }), false);
  assert.equal(isValidStatsEvent({ type: "visit", appVersion: "1.15.0", scenarioId: 5 }), false);
  assert.equal(isValidStatsEvent(null), false);
  assert.equal(isValidStatsEvent("visit"), false);
});

test("stats: neplatné položky ve frontě se při načtení zahodí", () => {
  const store = installFakeStorage();
  store.set(STATS_QUEUE_KEY, JSON.stringify([visit, { type: "neznamy" }, started, null]));
  assert.deepEqual(loadStatsQueue(), [visit, started]);
});

/** Fake fetch, který vždy odpoví 202/200. */
function okFetch(): typeof fetch {
  return (async () =>
    new Response(JSON.stringify({ ok: true }), { status: 202 })) as typeof fetch;
}

/** Fake fetch, který vždy selže (síť je pryč). */
function failingFetch(): typeof fetch {
  return (async () => {
    throw new Error("network down");
  }) as typeof fetch;
}

test("stats: odeslání na dostupný backend neukládá do fronty", async () => {
  installFakeStorage();
  const sent = await sendStatsEvent(visit, okFetch());
  assert.equal(sent, true);
  assert.deepEqual(loadStatsQueue(), []);
});

test("stats: při nedostupném backendu se událost uloží do fronty", async () => {
  installFakeStorage();
  const sent = await sendStatsEvent(visit, failingFetch());
  assert.equal(sent, false);
  assert.deepEqual(loadStatsQueue(), [visit]);
});

test("stats: flush odešle frontu a vyprázdní ji", async () => {
  installFakeStorage();
  queueStatsEvent(visit);
  queueStatsEvent(started);
  const sent = await flushStatsQueue(okFetch());
  assert.equal(sent, 2);
  assert.deepEqual(loadStatsQueue(), []);
});

test("stats: flush při nedostupném backendu frontu nechá", async () => {
  installFakeStorage();
  queueStatsEvent(visit);
  queueStatsEvent(started);
  const sent = await flushStatsQueue(failingFetch());
  assert.equal(sent, 0);
  assert.equal(loadStatsQueue().length, 2);
});

test("stats: sendStatsEvent nikdy nehází, ani bez fetch", async () => {
  installFakeStorage();
  const sent = await sendStatsEvent(visit, undefined);
  assert.equal(sent, false);
  assert.deepEqual(loadStatsQueue(), [visit]);
});
