import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FEEDBACK_DRAFT_KEY,
  clearFeedbackDraft,
  loadApprovedFeedback,
  loadFeedbackDraft,
  saveFeedbackDraft,
  submitFeedback,
  validateFeedback,
} from "../src/lib/feedback";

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

const goodText = "Přidejte prosím situaci, kdy se dítě ztratí v obchodě.";

test("feedback: platný podnět projde validací", () => {
  assert.deepEqual(validateFeedback(goodText, "", true), { ok: true, errors: [] });
  assert.deepEqual(validateFeedback(goodText, "rodic@example.cz", true), {
    ok: true,
    errors: [],
  });
});

test("feedback: text kratší než 10 znaků neprojde", () => {
  const result = validateFeedback("Krátký.", "", true);
  assert.equal(result.ok, false);
  assert.ok(result.errors.length > 0);
});

test("feedback: prázdný text neprojde", () => {
  assert.equal(validateFeedback("   ", "", true).ok, false);
});

test("feedback: text delší než 1000 znaků neprojde", () => {
  assert.equal(validateFeedback("x".repeat(1001), "", true).ok, false);
  assert.equal(validateFeedback("x".repeat(1000), "", true).ok, true);
});

test("feedback: kontakt delší než 120 znaků neprojde", () => {
  assert.equal(validateFeedback(goodText, "x".repeat(121), true).ok, false);
  assert.equal(validateFeedback(goodText, "x".repeat(120), true).ok, true);
});

test("feedback: bez souhlasu se zveřejněním se podnět neodesílá", () => {
  const result = validateFeedback(goodText, "", false);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("souhlasu")));
});

test("feedback: neplatný podnět se na backend vůbec neposílá", async () => {
  let called = false;
  const fetchImpl = (async () => {
    called = true;
    return new Response("{}", { status: 201 });
  }) as typeof fetch;
  const result = await submitFeedback({ text: "krátký", contact: "", publishConsent: true }, fetchImpl);
  assert.deepEqual(result, { ok: false, error: "invalid" });
  assert.equal(called, false);
});

test("feedback: odeslání na dostupný backend vrátí ok + id", async () => {
  const fetchImpl = (async () =>
    new Response(JSON.stringify({ ok: true, id: 42 }), { status: 201 })) as typeof fetch;
  const result = await submitFeedback(
    { text: goodText, contact: "", publishConsent: true },
    fetchImpl,
  );
  assert.deepEqual(result, { ok: true, id: 42 });
});

test("feedback: při nedostupném backendu vrátí error backend (pro koncept)", async () => {
  const fetchImpl = (async () => {
    throw new Error("network down");
  }) as typeof fetch;
  const result = await submitFeedback(
    { text: goodText, contact: "", publishConsent: true },
    fetchImpl,
  );
  assert.deepEqual(result, { ok: false, error: "backend" });
});

test("feedback: koncept se uloží a načte (mz_feedback_draft)", () => {
  const store = installFakeStorage();
  saveFeedbackDraft({ text: goodText, contact: "a@b.cz", publishConsent: true });
  assert.ok(store.get(FEEDBACK_DRAFT_KEY));
  assert.deepEqual(loadFeedbackDraft(), {
    text: goodText,
    contact: "a@b.cz",
    publishConsent: true,
  });
  clearFeedbackDraft();
  assert.equal(loadFeedbackDraft(), null);
  assert.equal(store.get(FEEDBACK_DRAFT_KEY), undefined);
});

test("feedback: poškozený koncept = null", () => {
  const store = installFakeStorage();
  store.set(FEEDBACK_DRAFT_KEY, "{neplatny json");
  assert.equal(loadFeedbackDraft(), null);
});

test("feedback: načtení schválených podnětů z backendu", async () => {
  const fetchImpl = (async () =>
    new Response(
      JSON.stringify({
        feedback: [
          { id: 1, text: "Super aplikace!", createdAt: "2026-12-10T08:00:00Z" },
          { id: 2, text: "Chybí mi situace v lese.", createdAt: "2026-12-10T09:00:00Z" },
        ],
      }),
      { status: 200 },
    )) as typeof fetch;
  const items = await loadApprovedFeedback(fetchImpl);
  assert.equal(items?.length, 2);
  assert.equal(items?.[0].text, "Super aplikace!");
});

test("feedback: při nedostupném backendu je seznam null", async () => {
  const fetchImpl = (async () => {
    throw new Error("network down");
  }) as typeof fetch;
  assert.equal(await loadApprovedFeedback(fetchImpl), null);
});

test("feedback: neplatné položky v seznamu se zahodí", async () => {
  const fetchImpl = (async () =>
    new Response(
      JSON.stringify({
        feedback: [
          { id: 1, text: "OK", createdAt: "2026-12-10T08:00:00Z" },
          { id: "x", text: "bez čísla" },
          null,
        ],
      }),
      { status: 200 },
    )) as typeof fetch;
  const items = await loadApprovedFeedback(fetchImpl);
  assert.equal(items?.length, 1);
});
