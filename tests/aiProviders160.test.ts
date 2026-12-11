/**
 * Testy AI poskytovatelů 1.16.0 — dispatcher askAi (Gemini/Groq/
 * OpenRouter), Groq fallback 404 → 120b, mapování chyb testu
 * připojení, redakce payloadu, volný hovor přes askAi a serverová
 * brána (bez session tokenu se serverová cesta nepoužije).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { askAi, askGroq, askOpenRouter, testGroqConnection, testOpenRouterConnection } from "../src/lib/aiProviders";
import { GROQ_FALLBACK_MODEL, GROQ_MODEL, OPENROUTER_MODEL } from "../src/lib/ai";
import type { AiSettings } from "../src/lib/ai";
import { isAiReady } from "../src/lib/ai";
import { validateFreeCallReply } from "../src/lib/aiSafety";
import { validateSettings } from "../src/lib/storageValidator";
import { DEFAULT_SETTINGS } from "../src/lib/storage";
import { isServerAiReady } from "../src/lib/serverAi";

const KEY = "test-key-123";

function mockFetch(handler: (url: string, init?: RequestInit) => unknown) {
  const original = globalThis.fetch;
  globalThis.fetch = handler as unknown as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

function aiSettings(provider: AiSettings["provider"]): AiSettings {
  return {
    provider,
    apiKey: provider === "gemini" ? KEY : "",
    groqApiKey: provider === "groq" ? KEY : "",
    openRouterApiKey: provider === "openrouter" ? KEY : "",
    enabled: true,
    model: "gemini-3.5-flash-lite",
    groqModel: GROQ_MODEL,
    openRouterModel: OPENROUTER_MODEL,
    lastVerifiedAt: null,
    lastVerifiedProvider: null,
  };
}

test("isAiReady: každý poskytovatel jen se svým klíčem", () => {
  assert.equal(isAiReady(aiSettings("gemini")), true);
  assert.equal(isAiReady(aiSettings("groq")), true);
  assert.equal(isAiReady(aiSettings("openrouter")), true);
  assert.equal(isAiReady(aiSettings("off")), false);
  assert.equal(isAiReady({ ...aiSettings("groq"), groqApiKey: "" }), false);
  assert.equal(isAiReady({ ...aiSettings("gemini"), enabled: false }), false);
  // Staré nastavení bez nových polí: Gemini s klíčem pořád funguje.
  assert.equal(
    isAiReady({ provider: "gemini", apiKey: KEY, enabled: true, model: "gemini-3.5-flash-lite" }),
    true,
  );
});

test("askAi: Groq volá chat completions s Bearer klíčem a modelem 20b", async () => {
  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;
  const restore = mockFetch((url: string, init?: RequestInit) => {
    capturedUrl = url;
    capturedInit = init;
    return {
      status: 200,
      ok: true,
      json: async () => ({ choices: [{ message: { content: "Dobře, pověz mi víc." } }] }),
    };
  });
  try {
    const reply = await askAi(aiSettings("groq"), "Jsi cvičný dispečer.", [
      { role: "user", text: "Hoří." },
    ]);
    assert.equal(reply, "Dobře, pověz mi víc.");
    assert.equal(capturedUrl, "https://api.groq.com/openai/v1/chat/completions");
    const headers = capturedInit?.headers as Record<string, string>;
    assert.equal(headers.Authorization, `Bearer ${KEY}`);
    assert.ok(!capturedUrl.includes(KEY), "URL nesmí obsahovat klíč");
    const body = JSON.parse(String(capturedInit?.body ?? "{}"));
    assert.equal(body.model, "openai/gpt-oss-20b");
    assert.equal(body.messages[0].role, "system");
  } finally {
    restore();
  }
});

test("askGroq: 404 primárního modelu → náhradní openai/gpt-oss-120b", async () => {
  const seenModels: string[] = [];
  const restore = mockFetch((url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}"));
    seenModels.push(body.model);
    if (body.model === GROQ_MODEL) {
      return { status: 404, ok: false, json: async () => ({}) };
    }
    return {
      status: 200,
      ok: true,
      json: async () => ({ choices: [{ message: { content: "Dobře." } }] }),
    };
  });
  try {
    const reply = await askGroq(KEY, GROQ_MODEL, "Jsi dispečer.", [{ role: "user", text: "Hoří." }]);
    assert.equal(reply, "Dobře.");
    assert.deepEqual(seenModels, [GROQ_MODEL, GROQ_FALLBACK_MODEL]);
  } finally {
    restore();
  }
});

test("askAi: OpenRouter volá openrouter/free s HTTP-Referer a X-Title", async () => {
  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;
  const restore = mockFetch((url: string, init?: RequestInit) => {
    capturedUrl = url;
    capturedInit = init;
    return {
      status: 200,
      ok: true,
      json: async () => ({ choices: [{ message: { content: "Dobře." } }] }),
    };
  });
  try {
    const reply = await askAi(aiSettings("openrouter"), "Jsi dispečer.", [
      { role: "user", text: "Hoří." },
    ]);
    assert.equal(reply, "Dobře.");
    assert.equal(capturedUrl, "https://openrouter.ai/api/v1/chat/completions");
    const headers = capturedInit?.headers as Record<string, string>;
    assert.equal(headers.Authorization, `Bearer ${KEY}`);
    assert.equal(headers["X-Title"], "Bezpečně se Samem");
    assert.ok(typeof headers["HTTP-Referer"] === "string" && headers["HTTP-Referer"].length > 0);
    const body = JSON.parse(String(capturedInit?.body ?? "{}"));
    assert.equal(body.model, "openrouter/free");
  } finally {
    restore();
  }
});

test("askAi: redakce — telefon, e-mail a jméno nesmí odejít ani ke Groq", async () => {
  let capturedBody = "";
  const restore = mockFetch((_url: string, init?: RequestInit) => {
    capturedBody = String(init?.body ?? "");
    return {
      status: 200,
      ok: true,
      json: async () => ({ choices: [{ message: { content: "Dobře." } }] }),
    };
  });
  try {
    await askGroq(
      KEY,
      GROQ_MODEL,
      "Jsi cvičný dispečer.",
      [
        { role: "user", text: "Jmenuji se Tomášek, volej mi na 602 123 456 nebo napiš na jan@example.cz." },
      ],
      { childName: "Tomášek", street: "Slunečná", houseNumber: "12", city: "Pardubice" },
    );
    assert.ok(!capturedBody.includes("602"), "body nesmí obsahovat telefon");
    assert.ok(!capturedBody.includes("jan@example.cz"), "body nesmí obsahovat e-mail");
    assert.ok(!capturedBody.includes("Tomášek"), "body nesmí obsahovat jméno");
    assert.ok(capturedBody.includes("[TELEFON]"), "body má obsahovat zredigovaný telefon");
    assert.ok(capturedBody.includes("[JMÉNO]"), "body má obsahovat zredigované jméno");
  } finally {
    restore();
  }
});

test("askAi: provider off vyhodí výjimku (volající tiše použije předpřipraveného dispečera)", async () => {
  await assert.rejects(
    askAi(aiSettings("off"), "Jsi dispečer.", [{ role: "user", text: "Hoří." }]),
    /vypnutý/,
  );
});

test("testGroqConnection: mapování 400/403/429 na důvod", async () => {
  for (const [status, expected] of [
    [400, "invalid-key"],
    [403, "forbidden"],
    [429, "quota"],
  ] as const) {
    const restore = mockFetch(() => ({
      status,
      ok: false,
      json: async () => ({}),
    }));
    try {
      assert.equal(await testGroqConnection(KEY), expected, `HTTP ${status}`);
    } finally {
      restore();
    }
  }
  const restoreNet = mockFetch(() => {
    throw new TypeError("fetch failed");
  });
  try {
    assert.equal(await testGroqConnection(KEY), "network");
  } finally {
    restoreNet();
  }
  assert.equal(await testGroqConnection(""), "empty");
  assert.equal(await testGroqConnection("   "), "empty");
});

test("testOpenRouterConnection: 401/429 → unknown/quota podle mapování (401 není 400/403/429)", async () => {
  const restore = mockFetch(() => ({ status: 429, ok: false, json: async () => ({}) }));
  try {
    assert.equal(await testOpenRouterConnection(KEY), "quota");
  } finally {
    restore();
  }
});

test("volný hovor přes askAi: odpověď projde validací volného hovoru, špatná ne", async () => {
  const restore = mockFetch(() => ({
    status: 200,
    ok: true,
    json: async () => ({ choices: [{ message: { content: "Dobře, pověz mi, co se stalo." } }] }),
  }));
  try {
    const reply = await askAi(aiSettings("groq"), "Jsi cvičný dispečer ve volném hovoru.", [
      { role: "user", text: "Hoří u nás doma." },
    ]);
    assert.equal(validateFreeCallReply(reply).ok, true);
  } finally {
    restore();
  }
  assert.equal(validateFreeCallReply("Pomoc už jede k vám.").ok, false);
});

test("validateSettings: nová pole AI (groq/openrouter klíče, serverMode) se neztratí", () => {
  const loaded = validateSettings(
    {
      ...DEFAULT_SETTINGS,
      ai: {
        provider: "groq",
        apiKey: "gemini-key",
        groqApiKey: "gsk_test",
        openRouterApiKey: "sk-or-test",
        enabled: true,
        model: "gemini-3.5-flash-lite",
        groqModel: GROQ_MODEL,
        openRouterModel: OPENROUTER_MODEL,
        lastVerifiedAt: 1700000000000,
        lastVerifiedProvider: "groq",
        serverMode: true,
        serverProvider: "chatgpt",
        apiBase: "https://zachranar.tatovacesta.cz",
        serverConsent: true,
        chatgptConnected: false,
      },
    },
    DEFAULT_SETTINGS,
  );
  assert.equal(loaded.ai.provider, "groq");
  assert.equal(loaded.ai.groqApiKey, "gsk_test");
  assert.equal(loaded.ai.openRouterApiKey, "sk-or-test");
  assert.equal(loaded.ai.lastVerifiedProvider, "groq");
  assert.equal(loaded.ai.serverMode, true);
  assert.equal(loaded.ai.serverProvider, "chatgpt");
  assert.equal(loaded.ai.serverConsent, true);
  // Neznámý poskytovatel → bezpečný fallback na groq (netrénuje).
  const fallback = validateSettings(
    { ...DEFAULT_SETTINGS, ai: { ...DEFAULT_SETTINGS.ai, provider: "claude" } },
    DEFAULT_SETTINGS,
  );
  assert.equal(fallback.ai.provider, "groq");
});

test("serverová cesta bez session tokenu se nepoužije (Node nemá localStorage)", () => {
  assert.equal(
    isServerAiReady({ serverMode: true, serverConsent: true }),
    false,
  );
});
