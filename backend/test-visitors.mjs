/**
 * Testy měření unikátních připojení (1.18.14) — denní HMAC otisk IP.
 * Ověřuje: stejná IP tentýž den = 1, jiná IP = 2, jiný den = jiný
 * otisk, bez tajného klíče je měření vypnuté (návštěva funguje dál),
 * retence 48 h maže otisky a zachová denní souhrn a surová IP není
 * nikde v databázi.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const tmp = mkdtempSync(join(tmpdir(), "mz-visitors-test-"));
process.env.DATA_DIR = tmp;
process.env.VISITOR_HASH_SECRET = "testovaci-klic-jen-pro-testy-1814";

// Dynamický import až po nastavení env — server.mjs čte env při načtení.
const {
  aggregateExpiredVisitorDays,
  createApp,
  createVisitorTables,
  pragueDay,
  recordUniqueVisit,
  shiftDay,
  uniqueVisitorsSummary,
  visitorHash,
} = await import("./server.mjs");

const app = createApp();
const server = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const base = `http://127.0.0.1:${server.address().port}`;

test.after(() => {
  server.close();
  rmSync(tmp, { recursive: true, force: true });
});

async function visitFrom(ip, uniqueConsent, source) {
  // Přímý protějšek je loopback (důvěryhodná proxy), takže req.ip
  // vezme X-Forwarded-For — stejně jako za produkční proxy.
  const body = { type: "visit", appVersion: "1.18.21" };
  if (uniqueConsent !== undefined) body.uniqueConsent = uniqueConsent;
  if (source !== undefined) body.source = source;
  const res = await fetch(`${base}/api/stats/event`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, 202);
}

async function summary() {
  const res = await fetch(`${base}/api/stats/summary`);
  assert.equal(res.status, 200);
  return res.json();
}

test("1.18.21 bez příznaku souhlasu: návštěva i zdroj započítány, otisk nevznikne", async () => {
  await visitFrom("203.0.113.10", undefined, { referrerDomain: "facebook.com" });
  await visitFrom("203.0.113.10", false);
  const body = await summary();
  assert.equal(body.visits, 2, "každá návštěva se počítá anonymně");
  assert.equal(body.uniqueToday, 0, "bez příznaku žádný otisk IP");
  // 1.20.0: zdroj s 1 návštěvou se ve veřejném souhrnu prahuje
  // do „ostatní" (k=5); uložený je dál (ověřuje DB níže).
  assert.ok(
    body.bySource.some((row) => row.source === "ostatní" && row.visits === 1),
    "anonymní zdroj se uloží i bez souhlasu",
  );
  const ro = new DatabaseSync(join(tmp, "maly-zachranar.db"), { readOnly: true });
  try {
    assert.equal(
      ro.prepare("SELECT COUNT(*) AS n FROM visitor_day_hashes").get().n,
      0,
      "bez příznaku backend otisk vůbec nevytvoří",
    );
  } finally {
    ro.close();
  }
});

test("1.18.21 neplatný příznak souhlasu backend odmítne", async () => {
  for (const bad of [
    { type: "visit", appVersion: "1.18.21", uniqueConsent: "ano" },
    { type: "visit", appVersion: "1.18.21", uniqueConsent: 1 },
    { type: "training_started", scenarioId: "pozar", appVersion: "1.18.21", uniqueConsent: true },
  ]) {
    const res = await fetch(`${base}/api/stats/event`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.10" },
      body: JSON.stringify(bad),
    });
    assert.equal(res.status, 400, JSON.stringify(bad));
  }
  const body = await summary();
  assert.equal(body.visits, 2, "odmítnuté události se nezapočítají");
  assert.equal(body.uniqueToday, 0);
});

test("1.18.14 se souhlasem: stejná IP tentýž den = 1 unikátní připojení, jiná IP = 2", async () => {
  await visitFrom("203.0.113.10", true);
  await visitFrom("203.0.113.10", true);
  let body = await summary();
  assert.equal(body.visits, 4, "návštěvy se počítají všechny");
  assert.equal(body.uniqueToday, 1, "stejná IP tentýž den je jedno unikátní připojení");

  await visitFrom("203.0.113.11", true);
  body = await summary();
  assert.equal(body.uniqueToday, 2, "jiná IP je druhé unikátní připojení");
  assert.equal(body.uniqueLast7Days.length, 7);
  assert.equal(body.uniqueLast7Days[6].day, pragueDay());
  assert.equal(body.uniqueLast7Days[6].uniqueVisitors, 2);
  assert.equal(body.uniqueLast7Days[0].uniqueVisitors, 0);
});

test("1.18.14 surová IP není nikde v databázi, jen otisk", async () => {
  const ro = new DatabaseSync(join(tmp, "maly-zachranar.db"), { readOnly: true });
  try {
    const tables = ro
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all()
      .map((r) => r.name);
    for (const table of tables) {
      const rows = ro.prepare(`SELECT * FROM "${table}"`).all();
      const dump = JSON.stringify(rows);
      assert.ok(!dump.includes("203.0.113.10"), `IP našla v tabulce ${table}`);
      assert.ok(!dump.includes("203.0.113.11"), `IP našla v tabulce ${table}`);
    }
    const hashes = ro.prepare("SELECT day, visitor_hash FROM visitor_day_hashes").all();
    assert.equal(hashes.length, 2);
    for (const row of hashes) {
      assert.match(row.visitor_hash, /^[0-9a-f]{64}$/, "uložený je jen HMAC otisk");
      assert.equal(row.day, pragueDay());
    }
  } finally {
    ro.close();
  }
});

test("1.18.14 jiný den = jiný otisk téže IP, dny nejdou propojit", () => {
  const secret = "testovaci-klic-jen-pro-testy-1814";
  const a = visitorHash(secret, "2026-12-12", "203.0.113.10");
  const b = visitorHash(secret, "2026-12-13", "203.0.113.10");
  const c = visitorHash(secret, "2026-12-12", "203.0.113.11");
  assert.notEqual(a, b);
  assert.notEqual(a, c);
  assert.equal(a, visitorHash(secret, "2026-12-12", "::ffff:203.0.113.10"));
});

test("1.18.14 den se počítá v Europe/Prague, ne v UTC", () => {
  // 23:30 UTC = 00:30 dalšího dne v Praze (zimní čas UTC+1).
  assert.equal(pragueDay(new Date("2026-12-12T23:30:00Z")), "2026-12-13");
  assert.equal(pragueDay(new Date("2026-12-12T22:30:00Z")), "2026-12-12");
  // Letní čas (UTC+2): 22:30 UTC = 00:30 dalšího dne v Praze.
  assert.equal(pragueDay(new Date("2026-07-01T22:30:00Z")), "2026-07-02");
});

test("1.18.14 bez tajného klíče je měření vypnuté, návštěva funguje dál", () => {
  const mem = new DatabaseSync(":memory:");
  createVisitorTables(mem);
  const now = new Date("2026-12-12T10:00:00Z");
  assert.equal(recordUniqueVisit(mem, "203.0.113.10", now, ""), false);
  assert.equal(
    mem.prepare("SELECT COUNT(*) AS n FROM visitor_day_hashes").get().n,
    0,
    "bez klíče se žádný otisk neuloží",
  );
  assert.equal(uniqueVisitorsSummary(mem, now, ""), null, "vypnuté měření není nula");
  mem.close();
});

test("1.18.14 retence 48 h: staré otisky se smažou, denní souhrn zůstane", () => {
  const mem = new DatabaseSync(":memory:");
  createVisitorTables(mem);
  const secret = "testovaci-klic-jen-pro-testy-1814";
  // Den D: dvě připojení, jedno opakované.
  const dayD = new Date("2026-12-10T10:00:00Z");
  recordUniqueVisit(mem, "203.0.113.10", dayD, secret);
  recordUniqueVisit(mem, "203.0.113.10", dayD, secret);
  recordUniqueVisit(mem, "203.0.113.11", dayD, secret);
  // Den D+1 (včerejšek vůči D+2): otisky se ještě drží.
  const dayD1 = new Date("2026-12-11T10:00:00Z");
  recordUniqueVisit(mem, "203.0.113.10", dayD1, secret);
  assert.equal(
    mem.prepare("SELECT COUNT(*) AS n FROM visitor_day_hashes WHERE day = '2026-12-10'").get().n,
    2,
    "po dni D+1 otisky dne D ještě existují (do 48 h)",
  );
  // Den D+2: retence agreguje den D do souhrnu a otisky smaže.
  const dayD2 = new Date("2026-12-12T10:00:00Z");
  const result = aggregateExpiredVisitorDays(mem, dayD2);
  assert.deepEqual(result, { days: 1, hashes: 2 });
  assert.equal(
    mem.prepare("SELECT COUNT(*) AS n FROM visitor_day_hashes WHERE day = '2026-12-10'").get().n,
    0,
    "otisky dne D jsou smazané",
  );
  assert.equal(
    mem.prepare("SELECT unique_visitors AS n FROM visitor_day_summaries WHERE day = '2026-12-10'").get().n,
    2,
    "denní souhrn dne D zůstal",
  );
  // Souhrn posledních 7 dnů čte agregovaný den ze souhrnu, včerejšek z otisků.
  const summaryResult = uniqueVisitorsSummary(mem, dayD2, secret);
  assert.equal(summaryResult.uniqueToday, 0);
  const byDay = Object.fromEntries(
    summaryResult.uniqueLast7Days.map((r) => [r.day, r.uniqueVisitors]),
  );
  assert.equal(byDay["2026-12-10"], 2);
  assert.equal(byDay["2026-12-11"], 1);
  assert.equal(summaryResult.uniqueLast7Days[0].day, shiftDay("2026-12-12", -6));
  mem.close();
});
