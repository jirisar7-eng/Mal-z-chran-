/**
 * Regresní testy oprav P1-01, P1-02, P1-03 a P2-03 (backend):
 * silná redakce záznamů hovorů (vlastní scénář bez názvu),
 * purge call_log_reports po 180 dnech + interval, serverová
 * validace významu/nebezpečných sloves/negace s limity
 * 2 věty / 30 slov a timeout postJson přes tělo s limitem
 * velikosti.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const tmp = mkdtempSync(join(tmpdir(), "mz-p1p2-"));
process.env.DATA_DIR = tmp;
process.env.ADMIN_TOKEN = "test-token-p1p2";

const {
  redactForServer,
  validateServerReply,
  buildServerSystemPrompt,
  postJson,
  MAX_PROVIDER_BODY_BYTES,
} = await import("./server/aiServer.mjs");
const { approvedReplyFor } = await import("./server/scenarioCatalog.mjs");
const { createApp, purgeExpired, RETENTION_DAYS, PURGE_INTERVAL_MS } =
  await import("./server.mjs");

const server = await new Promise((resolve) => {
  const s = createApp().listen(0, "127.0.0.1", () => resolve(s));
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
const admin = { "x-admin-token": "test-token-p1p2" };

test("P1-01 redactForServer: adresa, PSČ, škola, datum, mezinárodní telefon", () => {
  const cases = [
    ["Bydlím na ulici Slunečná 12, Pardubice 530 02.", "Slunečná"],
    ["Adresa je Hlavní 123/4, Semín.", "Hlavní"],
    ["Bydlím v Pardubicích.", "Pardubicích"],
    ["Chodím do školy v Semíně.", "Semíně"],
    ["Moje škola je ZŠ Slunečná.", "Slunečná"],
    ["Základní škola v Pardubicích hoří.", "Pardubicích"],
    ["Narodil jsem se 30. 12. 2017.", "2017"],
    ["Volej +49 171 2345678.", "2345678"],
    ["Volej +1 202 555 0123.", "555"],
    ["Volej 00421 905 123 456.", "905"],
    ["Jmenuju se Tomášek Novák.", "Tomášek"],
  ];
  for (const [input, leak] of cases) {
    const out = redactForServer(input);
    assert.ok(!out.includes(leak), `uniklo „${leak}": ${input} -> ${out}`);
  }
  assert.equal(redactForServer("Volej 112 nebo 150."), "Volej 112 nebo 150.");
  assert.equal(redactForServer("Hoří ve škole."), "Hoří ve škole.");
});

test("P1-01 endpoint: vlastní scénář bez názvu i ID, text silně zredigovaný", async () => {
  const payload = {
    consent: true,
    appVersion: "1.19.3",
    language: "cs",
    logs: [
      {
        kind: "scenario",
        scenarioId: "SYN-SAM-SCENARIO-123",
        scenarioTitle: "Požár u Tomáška doma v Semíně",
        line: "150",
        personaName: "Hasič Tom",
        day: "2026-12-13",
        profileName: "Tomášek",
        entries: [
          {
            role: "child",
            text: "Bydlím na Slunečná 12, Pardubice 530 02, chodím do školy v Semíně, narodil jsem se 30. 12. 2017, volej +49 171 2345678.",
          },
        ],
      },
      {
        kind: "scenario",
        scenarioId: "pozar",
        scenarioTitle: "Požár",
        line: "150",
        personaName: "Hasič Tom",
        day: "2026-12-13",
        entries: [{ role: "dispatcher", text: "Kde to hoří?", source: "ai" }],
      },
    ],
  };
  const ok = await req("/api/call-log-reports", { method: "POST", body: JSON.stringify(payload) });
  assert.equal(ok.status, 201);
  const detail = await req(`/api/admin/call-log-reports/${ok.body.id}`, { headers: admin });
  const [custom, builtin] = detail.body.report.logs;
  assert.equal(custom.scenarioId, undefined);
  assert.equal(custom.scenarioTitle, undefined);
  assert.equal(builtin.scenarioId, "pozar");
  assert.equal(builtin.scenarioTitle, "Požár");
  const text = JSON.stringify(detail.body.report.logs);
  for (const leak of ["Tomáška", "Slunečná", "Pardubice", "530", "Semíně", "2017", "2345678", "SYN-SAM"]) {
    assert.ok(!text.includes(leak), `uniklo ${leak}: ${text}`);
  }
});

test("P1-02 purgeExpired maže call_log_reports po 180 dnech, čerstvé nechá", () => {
  assert.equal(RETENTION_DAYS.callLogReports, 180);
  assert.ok(PURGE_INTERVAL_MS > 0 && PURGE_INTERVAL_MS <= 24 * 60 * 60 * 1000);
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(`
      CREATE TABLE feedback (status TEXT, created_at TEXT);
      CREATE TABLE events (created_at TEXT);
      CREATE TABLE call_log_reports (id INTEGER PRIMARY KEY, created_at TEXT);
    `);
    const old = new Date(Date.now() - 181 * 86400000).toISOString().slice(0, 19).replace("T", " ");
    const fresh = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 19).replace("T", " ");
    db.prepare("INSERT INTO call_log_reports (created_at) VALUES (?)").run(old);
    db.prepare("INSERT INTO call_log_reports (created_at) VALUES (?)").run(fresh);
    const purged = purgeExpired(db);
    assert.equal(purged.callLogReports, 1);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM call_log_reports").get().n, 1);
    // Druhý běh už nic nemaže.
    assert.equal(purgeExpired(db).callLogReports, 0);
  } finally {
    db.close();
  }
});

test("P1-03 limity: max. 2 věty a 30 slov v promptu i validátoru", () => {
  assert.equal(validateServerReply("Rozumím. Kde jsi teď?").ok, true);
  assert.equal(validateServerReply("Rozumím. Kde jsi? Co vidíš?").ok, false);
  const words31 = `${"klidně ".repeat(30)}prosím.`;
  assert.equal(validateServerReply(words31).ok, false);
  const prompt = buildServerSystemPrompt({ personaId: "operator112", line: "112" });
  assert.ok(prompt.includes("max. 2 věty"));
  assert.ok(prompt.includes("nejvýš 30 slov"));
  assert.ok(!prompt.includes("25 slov"));
  const promptSk = buildServerSystemPrompt({ personaId: "operator112", line: "112", language: "sk" });
  assert.ok(promptSk.includes("najviac 30 slov"));
});

test("P1-03 bez schválené odpovědi: nebezpečná slovesa a negace neprojdou", () => {
  for (const bad of [
    "Utíkej pryč a schovej se.",
    "Zavěs telefon.",
    "Jdi ven z domu.",
    "Nevolej 112, to není potřeba.",
    "Nemusíš volat, počkej doma.",
    "Nezůstávej venku.",
    "Nechoď ven, zůstaň uvnitř.",
  ]) {
    assert.equal(validateServerReply(bad).ok, false, `prošlo: „${bad}"`);
  }
  for (const good of [
    "Rozumím. Kde jsi teď?",
    "Zůstaň venku a nechoď dovnitř.",
    "Nezavěšuj první, zůstaň na lince.",
    "Počkej na bezpečném místě venku.",
  ]) {
    assert.equal(validateServerReply(good).ok, true, `odmítnuto: „${good}"`);
  }
});

test("P1-03 katalog: schválená odpověď podle ID a významová validace", () => {
  const approved = approvedReplyFor("pozar", "bezpeci", 0);
  assert.equal(approved, "Dobře. Zůstaň venku.");
  assert.equal(approvedReplyFor("pozar", "neexistuje", 0), null);
  assert.equal(approvedReplyFor("vlastni", "co", 0), null);
  assert.equal(approvedReplyFor("pozar", "bezpeci", 99), null);
  // Přeformulování projde, negace a nová akce ne.
  assert.equal(validateServerReply("Dobře, zůstaň venku.", approved).ok, true);
  assert.equal(validateServerReply("Nezůstávej venku, jdi dovnitř.", approved).ok, false);
  assert.equal(validateServerReply("Dobře, zůstaň venku a utíkej pryč.", approved).ok, false);
  assert.equal(validateServerReply("Máš rád zmrzlinu?", approved).ok, false);
  // Prompt se schválenou odpovědí ji nese a nežádá otázku navíc.
  const prompt = buildServerSystemPrompt({
    personaId: "hasic",
    line: "150",
    approvedReply: approved,
  });
  assert.ok(prompt.includes("schválené odpovědi"));
  assert.ok(prompt.includes(approved));
  // Slovensky se český schválený text do promptu nedává.
  const promptSk = buildServerSystemPrompt({
    personaId: "hasic",
    line: "150",
    language: "sk",
    approvedReply: approved,
  });
  assert.ok(!promptSk.includes(approved));
});

test("P2-03 postJson: timeout drží přes tělo odpovědi", async () => {
  const slowBody = new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"ok":true'));
        // Tělo se nikdy nedokončí — timeout ho musí přerušit.
      },
    }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
  await assert.rejects(
    postJson("http://provider.invalid/chat", {}, {}, {
      timeoutMs: 50,
      fetchImpl: async () => slowBody,
    }),
    (err) => err?.name === "AbortError",
  );
});

test("P2-03 postJson: limit velikosti těla a normální odpověď", async () => {
  assert.ok(MAX_PROVIDER_BODY_BYTES > 0);
  await assert.rejects(
    postJson("http://provider.invalid/chat", {}, {}, {
      maxBytes: 100,
      fetchImpl: async () => new Response("x".repeat(1000), { status: 200 }),
    }),
    /příliš velká/,
  );
  const ok = await postJson("http://provider.invalid/chat", {}, { a: 1 }, {
    fetchImpl: async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: "Dobře." } }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.choices[0].message.content, "Dobře.");
});
