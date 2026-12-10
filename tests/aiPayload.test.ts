import test from "node:test";
import assert from "node:assert/strict";
import { askGemini, GEMINI_MODEL } from "../src/lib/ai";

const API_KEY = "test-key-123";

test("askGemini neposílá klíč v URL ani osobní údaje v body", async () => {
  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    capturedUrl = url;
    capturedInit = init;
    return {
      status: 200,
      ok: true,
      json: async () => ({
        candidates: [
          { content: { parts: [{ text: "Dobře, pověz mi víc." }] } },
        ],
      }),
    };
  }) as unknown as typeof fetch;
  try {
    const reply = await askGemini(
      API_KEY,
      GEMINI_MODEL,
      "Jsi cvičný dispečer.",
      [
        {
          role: "user",
          text: "Bydlím na Slunečná 12, Pardubice, jmenuji se Tomášek.",
        },
        { role: "model", text: "Dobře." },
        {
          role: "user",
          text: "Volej mi na 602 123 456 nebo napiš na jan@example.cz.",
        },
      ],
      {
        childName: "Tomášek",
        street: "Slunečná",
        houseNumber: "12",
        city: "Pardubice",
      },
    );
    assert.equal(reply, "Dobře, pověz mi víc.");
    assert.ok(!capturedUrl.includes(API_KEY), "URL nesmí obsahovat API klíč");
    assert.ok(!capturedUrl.includes("key="), "URL nesmí mít parametr key");
    const headers = capturedInit?.headers as Record<string, string>;
    assert.equal(headers["x-goog-api-key"], API_KEY);
    const body = String(capturedInit?.body ?? "");
    assert.ok(!body.includes("Slunečná"), "body nesmí obsahovat ulici");
    assert.ok(!body.includes("Pardubice"), "body nesmí obsahovat město");
    assert.ok(!body.includes("Tomášek"), "body nesmí obsahovat jméno");
    assert.ok(!body.includes("602"), "body nesmí obsahovat telefon");
    assert.ok(!body.includes("jan@example.cz"), "body nesmí obsahovat e-mail");
    assert.ok(body.includes("[ADRESA]"), "body má obsahovat zredigovanou adresu");
    assert.ok(body.includes("[JMÉNO]"), "body má obsahovat zredigované jméno");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("askGemini rediguje telefon a e-mail i bez settings (obrana do hloubky)", async () => {
  let capturedInit: RequestInit | undefined;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (_url: string, init?: RequestInit) => {
    capturedInit = init;
    return {
      status: 200,
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: "Dobře." }] } }],
      }),
    };
  }) as unknown as typeof fetch;
  try {
    await askGemini(API_KEY, GEMINI_MODEL, "Jsi cvičný dispečer.", [
      { role: "user", text: "Volej 602 123 456 nebo napiš na jan@example.cz." },
    ]);
    const body = String(capturedInit?.body ?? "");
    assert.ok(!body.includes("602"), "body nesmí obsahovat telefon");
    assert.ok(!body.includes("jan@example.cz"), "body nesmí obsahovat e-mail");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
