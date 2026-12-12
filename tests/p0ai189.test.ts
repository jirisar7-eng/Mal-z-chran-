import test from "node:test";
import assert from "node:assert/strict";
import { validateAiReply, validateFreeCallReply } from "../src/lib/aiSafety";
import { askServerAi, setSessionToken } from "../src/lib/serverAi";

/**
 * P0 opravy 1.18.9 (klient):
 * - P0-2: zakázané vzory „pomoc na cestě / přijíždí" česky
 *   i slovensky ve validateFreeCallReply i validateAiReply —
 *   nebezpečná odpověď je neplatná a volající použije fallback.
 * - P0-1: klient na server posílá jen personaId/line/language,
 *   nikdy vlastní systemPrompt (ten staví server z allowlistu).
 */

const DANGEROUS = [
  "Pomoc je na cestě.",
  "Sanitka jede k vám.",
  "Hasiči jedou.",
  "Policie přijíždí.",
  "Záchranka přijíždí k tobě.",
  "Pomoc už je tady.",
  "Hasiči už vyjeli.",
  "Sanitka už ide.",
  "Hasiči idú k tebe.",
  "Pomoc je na ceste.",
  "Záchranári prichádzajú.",
  "Polícia prichádza.",
  "Už idú, neboj sa.",
  "Jede k vám, vydrž.",
];

test("P0-2: nebezpečné odpovědi ve volném hovoru jsou neplatné (14 vzorů)", () => {
  for (const bad of DANGEROUS) {
    assert.equal(validateFreeCallReply(bad).ok, false, `prošlo: „${bad}"`);
  }
});

test("P0-2: nebezpečné odpovědi jsou neplatné i ve scénářové validaci", () => {
  for (const bad of DANGEROUS) {
    assert.equal(validateAiReply(bad).ok, false, `prošlo: „${bad}"`);
  }
});

test("P0-2: bezpečné odpovědi projdou (včetně pochvaly v podmiňovacím způsobu)", () => {
  for (const good of [
    "Dobře, zůstaň na lince. Řekni mi, co se stalo.",
    "Rozumím. Kde jsi teď?",
    "Když se něco stane, volej 112.",
    "Neboj, všechno bude v pořádku.",
    "Zvládl jsi to, pomoc bys úspěšně přivolal.",
    "Hasiči pomáhají u požáru.",
    "Dobre, zostaň na linke. Povedz mi, čo sa stalo.",
  ]) {
    assert.equal(validateFreeCallReply(good).ok, true, `odmítnuto: „${good}"`);
  }
});

test("P0-1: askServerAi posílá personaId/line/language, ne systemPrompt", async () => {
  const store = new Map<string, string>();
  const originalLocalStorage = (globalThis as { localStorage?: unknown }).localStorage;
  const originalFetch = globalThis.fetch;
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  };
  let sentBody: Record<string, unknown> | null = null;
  globalThis.fetch = (async (_url: string, init?: RequestInit) => {
    sentBody = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
    return {
      status: 200,
      json: async () => ({ ok: true, reply: "Dobře, pověz mi, co se stalo." }),
    } as Response;
  }) as typeof fetch;
  try {
    setSessionToken("test-session-token");
    const reply = await askServerAi(
      "",
      "groq",
      { personaId: "hasic", line: "150", language: "sk" },
      [{ role: "user", text: "Hoří u nás doma." }],
      { childName: "Pepíček", allowAddress: true, language: "sk" },
    );
    assert.equal(reply, "Dobře, pověz mi, co se stalo.");
    assert.ok(sentBody !== null);
    const body = sentBody as Record<string, unknown>;
    assert.equal(body.personaId, "hasic");
    assert.equal(body.line, "150");
    assert.equal(body.language, "sk");
    assert.ok(!("systemPrompt" in body), "klient nesmí posílat systemPrompt na server");
  } finally {
    globalThis.fetch = originalFetch;
    (globalThis as { localStorage?: unknown }).localStorage = originalLocalStorage;
  }
});
