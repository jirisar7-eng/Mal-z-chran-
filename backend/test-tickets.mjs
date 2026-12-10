/**
 * Testy kontaktních ticketů (1.18.4) — node:test, bez externích závislostí.
 * Spustí server na náhodném portu s dočasnou databází a projde celý tok:
 * validace → vytvoření → seznam bez tokenu 401 / s tokenem 200 →
 * změna stavu (vyřízeno smaže e-mail) → smazání.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tmp = mkdtempSync(join(tmpdir(), "mz-backend-tickets-"));
process.env.DATA_DIR = tmp;
process.env.ADMIN_TOKEN = "test-admin-token";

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

const admin = { "x-admin-token": "test-admin-token" };
const good = {
  name: "Jana",
  email: "jana@example.cz",
  category: "bug",
  message: "V kvízu na adresu se mi nedaří odeslat odpověď.",
};

test("tickets: validace — krátká zpráva, chybějící a neplatný e-mail, špatná kategorie", async () => {
  const short = await req("/api/tickets", {
    method: "POST",
    body: JSON.stringify({ ...good, message: "krátké" }),
  });
  assert.equal(short.status, 400);

  const noEmail = await req("/api/tickets", {
    method: "POST",
    body: JSON.stringify({ name: "Jana", category: "bug", message: good.message }),
  });
  assert.equal(noEmail.status, 400);

  const badEmail = await req("/api/tickets", {
    method: "POST",
    body: JSON.stringify({ ...good, email: "neni-email" }),
  });
  assert.equal(badEmail.status, 400);

  const badCategory = await req("/api/tickets", {
    method: "POST",
    body: JSON.stringify({ ...good, category: "spam" }),
  });
  assert.equal(badCategory.status, 400);

  const longName = await req("/api/tickets", {
    method: "POST",
    body: JSON.stringify({ ...good, name: "x".repeat(101) }),
  });
  assert.equal(longName.status, 400);
});

test("tickets: vytvoření bez jména, seznam bez tokenu 401 / s tokenem 200", async () => {
  const created = await req("/api/tickets", {
    method: "POST",
    body: JSON.stringify({ email: "rodic@example.cz", category: "question", message: "Jak zapnu AI dispečera pro dítě?" }),
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  assert.equal(created.body.ok, true);
  assert.equal(typeof created.body.id, "number");

  const noToken = await req("/api/tickets");
  assert.equal(noToken.status, 401);

  const wrongToken = await req("/api/tickets", { headers: { "x-admin-token": "spatne" } });
  assert.equal(wrongToken.status, 401);

  const list = await req("/api/tickets", { headers: admin });
  assert.equal(list.status, 200);
  assert.equal(list.body.tickets.length, 1);
  assert.equal(list.body.tickets[0].email, "rodic@example.cz");
  assert.equal(list.body.tickets[0].category, "question");
  assert.equal(list.body.tickets[0].status, "new");
  assert.equal(list.body.tickets[0].name, null);

  const pending = await req("/api/tickets/pending", { headers: admin });
  assert.equal(pending.status, 200);
  assert.equal(pending.body.tickets.length, 1);

  const pendingNoToken = await req("/api/tickets/pending");
  assert.equal(pendingNoToken.status, 401);
});

test("tickets: změna stavu new → in_progress → resolved smaže e-mail, text zůstává", async () => {
  const created = await req("/api/tickets", {
    method: "POST",
    body: JSON.stringify(good),
  });
  assert.equal(created.status, 201);
  const id = created.body.id;

  const badStatus = await req(`/api/tickets/${id}/status`, {
    method: "POST",
    headers: admin,
    body: JSON.stringify({ status: "smazano" }),
  });
  assert.equal(badStatus.status, 400);

  const noToken = await req(`/api/tickets/${id}/status`, {
    method: "POST",
    body: JSON.stringify({ status: "in_progress" }),
  });
  assert.equal(noToken.status, 401);

  const progress = await req(`/api/tickets/${id}/status`, {
    method: "POST",
    headers: admin,
    body: JSON.stringify({ status: "in_progress" }),
  });
  assert.equal(progress.status, 200);

  const mid = await req("/api/tickets", { headers: admin });
  const row = mid.body.tickets.find((t) => t.id === id);
  assert.equal(row.status, "in_progress");
  assert.equal(row.email, "jana@example.cz");

  const resolved = await req(`/api/tickets/${id}/status`, {
    method: "POST",
    headers: admin,
    body: JSON.stringify({ status: "resolved" }),
  });
  assert.equal(resolved.status, 200);

  const after = await req("/api/tickets", { headers: admin });
  const done = after.body.tickets.find((t) => t.id === id);
  assert.equal(done.status, "resolved");
  assert.equal(done.email, null);
  assert.equal(done.message, good.message);

  const pending = await req("/api/tickets/pending", { headers: admin });
  assert.equal(pending.body.tickets.some((t) => t.id === id), false);

  const missing = await req("/api/tickets/999999/status", {
    method: "POST",
    headers: admin,
    body: JSON.stringify({ status: "resolved" }),
  });
  assert.equal(missing.status, 404);
});

test("tickets: smazání jen s tokenem, podruhé 404", async () => {
  const created = await req("/api/tickets", {
    method: "POST",
    body: JSON.stringify({ ...good, category: "idea", message: "Přidejte prosím situaci s bouřkou pro děti." }),
  });
  assert.equal(created.status, 201);
  const id = created.body.id;

  const noToken = await req(`/api/tickets/${id}`, { method: "DELETE" });
  assert.equal(noToken.status, 401);

  const deleted = await req(`/api/tickets/${id}`, { method: "DELETE", headers: admin });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.ok, true);

  const again = await req(`/api/tickets/${id}`, { method: "DELETE", headers: admin });
  assert.equal(again.status, 404);
});
