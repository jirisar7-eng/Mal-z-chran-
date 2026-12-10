/**
 * Testy API backendu (1.15.0) — node:test, bez externích závislostí.
 * Spustí server na náhodném portu s dočasnou databází a projde celý tok:
 * health → event → summary → feedback → approve → veřejný výpis,
 * plus validace a admin bez tokenu.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tmp = mkdtempSync(join(tmpdir(), "mz-backend-test-"));
process.env.DATA_DIR = tmp;
process.env.ADMIN_TOKEN = "test-token-123";

// Dynamický import až po nastavení env — server.mjs čte DATA_DIR při načtení.
const { createApp } = await import("./server.mjs");

const app = createApp();
const server = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const base = `http://127.0.0.1:${server.address().port}`;

test.after(() => {
  server.close();
  rmSync(tmp, { recursive: true, force: true });
});

async function req(path, options = {}) {
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: { "content-type": "application/json", ...(options.headers ?? {}) },
  });
  return { status: res.status, body: await res.json() };
}

test("health odpoví ok", async () => {
  const { status, body } = await req("/api/health");
  assert.equal(status, 200);
  assert.equal(body.ok, true);
});

test("event → summary: počítadla rostou, souhrn podle scénáře", async () => {
  const bad = await req("/api/stats/event", { method: "POST", body: JSON.stringify({ type: "nesmysl", appVersion: "1.15.0" }) });
  assert.equal(bad.status, 400);

  const badScenario = await req("/api/stats/event", { method: "POST", body: JSON.stringify({ type: "visit", scenarioId: "neexistuje", appVersion: "1.15.0" }) });
  assert.equal(badScenario.status, 400);

  for (const payload of [
    { type: "visit", appVersion: "1.15.0" },
    { type: "training_started", scenarioId: "pozar", appVersion: "1.15.0" },
    { type: "training_completed", scenarioId: "pozar", appVersion: "1.15.0" },
    { type: "apk_download", appVersion: "1.15.0" },
  ]) {
    const r = await req("/api/stats/event", { method: "POST", body: JSON.stringify(payload) });
    assert.equal(r.status, 202, JSON.stringify(r.body));
    assert.equal(r.body.ok, true);
  }
  const { status, body } = await req("/api/stats/summary");
  assert.equal(status, 200);
  assert.equal(body.visits, 1);
  assert.equal(body.trainingsStarted, 1);
  assert.equal(body.trainingsCompleted, 1);
  assert.equal(body.apkDownloads, 1);
  assert.deepEqual(body.byScenario, [{ scenarioId: "pozar", started: 1, completed: 1 }]);
});

test("feedback: validace, odeslání, schválení, veřejný výpis bez kontaktu", async () => {
  const short = await req("/api/feedback", { method: "POST", body: JSON.stringify({ text: "krátké", publishConsent: true }) });
  assert.equal(short.status, 400);

  const noConsent = await req("/api/feedback", { method: "POST", body: JSON.stringify({ text: "Toto je dostatečně dlouhý podnět od rodiče.", publishConsent: false }) });
  assert.equal(noConsent.status, 400);

  const created = await req("/api/feedback", {
    method: "POST",
    body: JSON.stringify({ text: "Přidejte prosím situaci s bouřkou, dítě se jí bojí.", contact: "rodic@example.cz", publishConsent: true }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.ok, true);
  const id = created.body.id;

  // Před schválením není podnět veřejně vidět.
  const before = await req("/api/feedback");
  assert.deepEqual(before.body.feedback, []);

  // Schválení bez tokenu selže.
  const noToken = await req(`/api/feedback/${id}/approve`, { method: "POST", body: "{}" });
  assert.equal(noToken.status, 401);

  const approved = await req(`/api/feedback/${id}/approve`, {
    method: "POST",
    body: "{}",
    headers: { "x-admin-token": "test-token-123" },
  });
  assert.equal(approved.status, 200);

  // Po schválení je podnět veřejný — a kontakt v něm není.
  const after = await req("/api/feedback");
  assert.equal(after.body.feedback.length, 1);
  assert.equal(after.body.feedback[0].text, "Přidejte prosím situaci s bouřkou, dítě se jí bojí.");
  assert.equal("contact" in after.body.feedback[0], false);

  // Opakované schválení už nejde.
  const again = await req(`/api/feedback/${id}/approve`, {
    method: "POST",
    body: "{}",
    headers: { "x-admin-token": "test-token-123" },
  });
  assert.equal(again.status, 404);
});

test("neznámá cesta vrátí 404 JSON", async () => {
  const r = await req("/api/nesmysl");
  assert.equal(r.status, 404);
  assert.equal(r.body.ok, false);
});
