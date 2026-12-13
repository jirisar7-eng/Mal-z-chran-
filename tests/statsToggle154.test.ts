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
 * Přepínač souhlasu s unikátním připojením (1.15.4, změna
 * 1.18.21): souhrnné anonymní statistiky běží všem bez souhlasu;
 * přepínač gateuje jen příznak uniqueConsent (otisk IP).
 * Lokální počítadlo běží dál.
 */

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

const visit: StatsEvent = { type: "visit", appVersion: "1.18.21" };

function setStatsEnabled(store: Map<string, string>, enabled: boolean) {
  store.set(SETTINGS_KEY, JSON.stringify({ statsEnabled: enabled }));
}

function capturingFetch() {
  const bodies: StatsEvent[] = [];
  const fn = (async (_url: string, init: { body: string }) => {
    bodies.push(JSON.parse(init.body) as StatsEvent);
    return { status: 202, ok: true };
  }) as unknown as typeof fetch;
  return { fn, bodies, calls: () => bodies.length };
}

test("statsEnabled: bez nastavení je souhlas vypnutý (opt-in)", () => {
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

test("po vypnutí se anonymní událost odešle dál, jen bez příznaku otisku", async () => {
  const store = installFakeStorage();
  setStatsEnabled(store, false);
  const { fn, bodies, calls } = capturingFetch();
  const sent = await sendStatsEvent({ ...visit, uniqueConsent: true }, fn);
  assert.equal(sent, true, "anonymní součet běží všem");
  assert.equal(calls(), 1);
  assert.equal(bodies[0].uniqueConsent, undefined, "příznak bez souhlasu nikdy");
  assert.deepEqual(loadStatsQueue(), []);
});

test("fronta se odešle i po vypnutí souhlasu a příznak z doby vzniku zachová", async () => {
  const store = installFakeStorage();
  setStatsEnabled(store, true);
  const failing = (async () => ({ status: 500, ok: false })) as unknown as typeof fetch;
  await sendStatsEvent({ ...visit, uniqueConsent: true }, failing);
  assert.equal(loadStatsQueue().length, 1);
  assert.equal(loadStatsQueue()[0].uniqueConsent, true);
  setStatsEnabled(store, false);
  const { fn, bodies } = capturingFetch();
  const sent = await flushStatsQueue(fn);
  assert.equal(sent, 1, "anonymní fronta se odesílá bez ohledu na souhlas");
  assert.equal(bodies[0].uniqueConsent, true, "příznak zaznamenaný při vzniku zůstává");
  assert.deepEqual(loadStatsQueue(), []);
});

test("po zapnutí se návštěva odesílá s příznakem", async () => {
  const store = installFakeStorage();
  setStatsEnabled(store, true);
  const { fn, bodies, calls } = capturingFetch();
  const sent = await sendStatsEvent({ ...visit, uniqueConsent: true }, fn);
  assert.equal(sent, true);
  assert.equal(calls(), 1);
  assert.equal(bodies[0].uniqueConsent, true);
});

test("queueStatsEvent plní frontu bez ohledu na souhlas", () => {
  const store = installFakeStorage();
  setStatsEnabled(store, false);
  const queue = queueStatsEvent(visit);
  assert.equal(queue.length, 1);
  assert.equal(loadStatsQueue().length, 1);
});
