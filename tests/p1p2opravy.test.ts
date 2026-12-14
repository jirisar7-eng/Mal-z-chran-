/**
 * Regresní testy oprav P1-01, P1-02 (klientská část), P1-03
 * a P2-03 (klientská část) — silná redakce záznamů hovorů,
 * vlastní scénář bez názvu, sjednocené limity 2 věty / 30 slov
 * a shoda serverového katalogu schválených odpovědí se scénáři.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { redactForAI, redactStrong } from "../src/lib/privacyGuard";
import { anonymizeCallLogs, callLogReportPreview } from "../src/lib/callLogReport";
import type { CallLog } from "../src/lib/callLog";
import { validateAiReply, validateFreeCallReply } from "../src/lib/aiSafety";
import { buildSystemPrompt } from "../src/lib/ai";
import { askServerAi, setSessionToken } from "../src/lib/serverAi";
import { SCENARIOS } from "../src/data/scenarios";

test("P1-01 silná redakce: adresa, PSČ, škola, datum, mezinárodní telefon", () => {
  const cases: Array<[string, string]> = [
    ["Bydlím na ulici Slunečná 12, Pardubice 530 02.", "Slunečná"],
    ["Adresa je Hlavní 123/4, Semín.", "Hlavní"],
    ["Bydlím v Pardubicích.", "Pardubicích"],
    ["PSČ je 530 02 a druhé 53002.", "530"],
    ["Chodím do školy v Semíně.", "Semíně"],
    ["Moje škola je ZŠ Slunečná.", "Slunečná"],
    ["Základní škola v Pardubicích hoří.", "Pardubicích"],
    ["Narodil jsem se 30. 12. 2017.", "2017"],
    ["Datum narození 2017-12-30.", "2017"],
    ["Rodné číslo 171230/1234.", "171230"],
    ["Volej +49 171 2345678.", "2345678"],
    ["Volej +1 202 555 0123.", "555"],
    ["Volej 00421 905 123 456.", "905"],
    ["Volej +421 905 123 456.", "905"],
    ["Jmenuju se Tomášek Novák.", "Tomášek"],
    ["Napiš na rodic@example.cz.", "example"],
  ];
  for (const [input, leak] of cases) {
    const out = redactStrong(input);
    assert.ok(!out.includes(leak), `uniklo „${leak}": ${input} -> ${out}`);
  }
  // Tísňová čísla a obecné místo děje nejsou osobní údaj.
  assert.equal(redactStrong("Volej 112 nebo 150."), "Volej 112 nebo 150.");
  assert.equal(redactStrong("Hoří ve škole."), "Hoří ve škole.");
  assert.equal(redactStrong("Jsem doma a jsem v bezpečí."), "Jsem doma a jsem v bezpečí.");
});

test("P1-01 redactStrong adresu rediguje i při allowAddress, redactForAI ji pustí", () => {
  const settings = {
    childName: "Tomášek",
    street: "Slunečná",
    houseNumber: "12",
    city: "Pardubice",
    allowAddress: true,
  };
  const text = "Bydlím na Slunečná 12, Pardubice.";
  assert.ok(redactForAI(text, settings).includes("Slunečná"));
  assert.ok(!redactStrong(text, settings).includes("Slunečná"));
});

function log(over: Partial<CallLog>): CallLog {
  return {
    id: "SYN-SAM-CALL-x",
    kind: "scenario",
    line: "150",
    personaName: "Hasič Tom",
    profileId: "p1",
    profileName: "Tomášek",
    startedAt: "2026-12-13T20:00:00Z",
    entries: [
      {
        role: "child",
        text: "Tomášek, bydlím na Slunečná 12, Pardubice 530 02, chodím do školy v Semíně, volej +49 171 2345678.",
        at: "2026-12-13T20:00:01Z",
      },
    ],
    ...over,
  };
}

test("P1-01 vlastní scénář se posílá bez názvu i bez ID, text silně zredigovaný", () => {
  const [anon] = anonymizeCallLogs([
    log({ scenarioId: "SYN-SAM-SCENARIO-123", scenarioTitle: "Požár u Tomáška doma v Semíně" }),
  ]);
  assert.equal(anon.scenarioId, undefined);
  assert.equal(anon.scenarioTitle, undefined);
  const text = JSON.stringify(anon);
  for (const leak of ["Tomášek", "Slunečná", "Pardubice", "530", "Semíně", "2345678", "SYN-SAM"]) {
    assert.ok(!text.includes(leak), `uniklo ${leak}: ${text}`);
  }
  const preview = callLogReportPreview([
    log({ scenarioId: "SYN-SAM-SCENARIO-123", scenarioTitle: "Požár u Tomáška" }),
  ]);
  assert.ok(preview.includes("vlastní scénář"));
  assert.ok(!preview.includes("Tomáška"));
});

test("P1-01 vestavěný scénář drží veřejné ID a název projde redakcí", () => {
  const [anon] = anonymizeCallLogs([log({ scenarioId: "pozar", scenarioTitle: "Požár" })]);
  assert.equal(anon.scenarioId, "pozar");
  assert.equal(anon.scenarioTitle, "Požár");
});

test("P1-03 limity validátoru: max. 2 věty a 30 slov", () => {
  assert.equal(validateFreeCallReply("Rozumím. Kde jsi teď?").ok, true);
  assert.equal(validateFreeCallReply("Rozumím. Kde jsi? Co vidíš?").ok, false);
  assert.equal(validateAiReply("Dobře. Zůstaň venku. Počkej tam.", "Dobře. Zůstaň venku.").ok, false);
  const words30 = `${"klidně ".repeat(29)}prosím.`;
  const words31 = `${"klidně ".repeat(30)}prosím.`;
  assert.equal(validateFreeCallReply(words30).ok, true);
  assert.equal(validateFreeCallReply(words31).ok, false);
  // Nebezpečné sloveso a negace ve volném hovoru neprojdou.
  assert.equal(validateFreeCallReply("Zavěs telefon.").ok, false);
  assert.equal(validateFreeCallReply("Utíkej pryč.").ok, false);
});

test("P1-03 prompt i validátor mají stejný limit 2 věty / 30 slov", () => {
  const prompt = buildSystemPrompt("Požár", "Hoří v kuchyni.", "hasiči", "150");
  assert.ok(prompt.includes("max. 2 věty"));
  assert.ok(prompt.includes("nejvýš 30 slov"));
  assert.ok(!prompt.includes("25 slov"));
});

test("P1-03 askServerAi posílá scenarioId/stepId/optionIndex, ne text schválené odpovědi", async () => {
  const store = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  setSessionToken("token-test");
  let sentBody: Record<string, unknown> = {};
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    sentBody = JSON.parse(String(init.body)) as Record<string, unknown>;
    return new Response(JSON.stringify({ ok: true, reply: "Dobře. Zůstaň venku." }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;
  try {
    const reply = await askServerAi(
      "",
      "groq",
      { personaId: "hasic", line: "150", scenarioId: "pozar", stepId: "bezpeci", optionIndex: 0 },
      [{ role: "user", text: "Ano, jsem venku." }],
    );
    assert.equal(reply, "Dobře. Zůstaň venku.");
  } finally {
    globalThis.fetch = originalFetch;
    setSessionToken(null);
  }
  assert.equal(sentBody.scenarioId, "pozar");
  assert.equal(sentBody.stepId, "bezpeci");
  assert.equal(sentBody.optionIndex, 0);
  assert.ok(!("approvedReply" in sentBody));
  assert.ok(!("systemPrompt" in sentBody));
});

test("P1-03 serverový katalog schválených odpovědí sedí se scénáři klienta", () => {
  const candidates = [process.cwd(), join(dirname(fileURLToPath(import.meta.url)), "..")];
  // PWA kopie má backend v sobě, plain kopie má backend jako
  // sourozenecký adresář maly-zachranar-backend.
  const catalogPaths = candidates.flatMap((c) => [
    join(c, "backend", "server", "scenarioCatalog.mjs"),
    join(c, "..", "maly-zachranar-backend", "server", "scenarioCatalog.mjs"),
  ]);
  const catalogPath = catalogPaths.find((c) => existsSync(c));
  assert.ok(catalogPath, "katalog scenarioCatalog.mjs nenalezen");
  const source = readFileSync(catalogPath as string, "utf8");
  const json = source.slice(source.indexOf("= {") + 2, source.indexOf("\n};") + 2);
  const catalog = JSON.parse(json) as Record<string, Record<string, string[]>>;
  let checked = 0;
  for (const scenario of SCENARIOS) {
    for (const node of Object.values(scenario.nodes ?? {})) {
      assert.deepEqual(
        catalog[scenario.id]?.[node.id as string],
        node.options.map((o) => o.reply),
        `${scenario.id}/${node.id}: katalog se rozešel se scénářem — přegenerovat generate-scenario-catalog.mjs`,
      );
      checked += node.options.length;
    }
  }
  assert.equal(checked, 828);
});
