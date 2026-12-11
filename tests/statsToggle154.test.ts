import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SETTINGS_KEY,
  flushStatsQueue,
  loadStatsQueue,
  queueStatsEvent,
  sendStatsEvent,
  statsEnabled,
} from "../src/lib/stats";
import type { StatsEvent } from "../src/lib/stats";

/**
 * Vypínač anonymních statistik (1.15.4): po vypnutí se neodešle nic —
 * ani dřív uložená fronta. Lokální počítadlo běží dál.
 */

/** Minimální localStorage pro node (v prohlížeči je nativní). */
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
  return store;
}

const visit: StatsEvent = { type: "visit", appVersion: "1.15.4" };

function setStatsEnabled(store: Map<string, string>, enabled: boolean) {
  store.set(SETTINGS_KEY, JSON.stringify({ statsEnabled: enabled }));
}

function okFetch() {
  let calls = 0;
  const fn = (async () => {
    calls += 1;
    return { status: 202, ok: true };
  }) as unknown as typeof fetch;
  return { fn, calls: () => calls };
}

test("statsEnabled: bez nastavení je vypnuto (opt-in)", () => {
  installFakeStorage();
  assert.equal(statsEnabled(), false);
});

test("statsEnabled: explicitní false = vypnuto, true = zapnuto", () => {
  const store = installFakeStorage();
  setStatsEnabled(store, false);
  assert.equal(statsEnabled(), false);
  setStatsEnabled(store, true);
  assert.equal(statsEnabled(), true);
});

test("statsEnabled: poškozené nastavení = vypnuto (opt-in)", () => {
  const store = installFakeStorage();
  store.set(SETTINGS_KEY, "{neplatny json");
  assert.equal(statsEnabled(), false);
  store.set(SETTINGS_KEY, JSON.stringify({ statsEnabled: "ano" }));
  assert.equal(statsEnabled(), false);
});

test("po vypnutí sendStatsEvent nic neodešle a nic nezařadí do fronty", async () => {
  const store = installFakeStorage();
  setStatsEnabled(store, false);
  const { fn, calls } = okFetch();
  const sent = await sendStatsEvent(visit, fn);
  assert.equal(sent, false);
  assert.equal(calls(), 0, "fetch se nesmí vůbec zavolat");
  assert.deepEqual(loadStatsQueue(), [], "fronta zůstává prázdná");
});

test("po vypnutí flushStatsQueue nic neodešle a fronta zůstane nedotčená", async () => {
  const store = installFakeStorage();
  setStatsEnabled(store, true);
  // Fronta se naplní, když jsou statistiky ještě zapnuté (backend nedostupný).
  const failing = (async () => ({ status: 500, ok: false })) as unknown as typeof fetch;
  await sendStatsEvent(visit, failing);
  assert.equal(loadStatsQueue().length, 1);
  // Rodič statistiky vypne.
  setStatsEnabled(store, false);
  const { fn, calls } = okFetch();
  const sent = await flushStatsQueue(fn);
  assert.equal(sent, 0);
  assert.equal(calls(), 0, "fetch se nesmí vůbec zavolat");
  assert.equal(loadStatsQueue().length, 1, "fronta zůstává — nic se neodešlo");
  // Po znovu zapnutí se fronta normálně vyprázdní.
  setStatsEnabled(store, true);
  const sentAfter = await flushStatsQueue(fn);
  assert.equal(sentAfter, 1);
  assert.deepEqual(loadStatsQueue(), []);
});

test("po zapnutí se odesílá normálně", async () => {
  const store = installFakeStorage();
  setStatsEnabled(store, true);
  const { fn, calls } = okFetch();
  const sent = await sendStatsEvent(visit, fn);
  assert.equal(sent, true);
  assert.equal(calls(), 1);
});

test("queueStatsEvent plní frontu i když je odesílání vypnuté (fronta se nezahazuje)", () => {
  const store = installFakeStorage();
  setStatsEnabled(store, false);
  const queue = queueStatsEvent(visit);
  assert.equal(queue.length, 1);
  assert.equal(loadStatsQueue().length, 1);
});
