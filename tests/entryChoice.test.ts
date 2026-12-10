import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ENTRY_CHOICE_KEY,
  loadEntryChoice,
  saveEntryChoice,
} from "../src/lib/entryChoice";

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

test("entryChoice: prázdné úložiště = první návštěva (null)", () => {
  installFakeStorage();
  assert.equal(loadEntryChoice(), null);
});

test("entryChoice: uložení a načtení všech tří voleb", () => {
  installFakeStorage();
  for (const choice of ["web", "pwa", "apk"] as const) {
    saveEntryChoice(choice);
    assert.equal(loadEntryChoice(), choice);
  }
});

test("entryChoice: klíč je mz_entry_choice", () => {
  const store = installFakeStorage();
  saveEntryChoice("web");
  assert.equal(store.get(ENTRY_CHOICE_KEY), "web");
});

test("entryChoice: poškozená hodnota = null (první návštěva)", () => {
  const store = installFakeStorage();
  store.set(ENTRY_CHOICE_KEY, "nonsense");
  assert.equal(loadEntryChoice(), null);
});

test("entryChoice: bez localStorage nespadne (load i save)", () => {
  delete (globalThis as Record<string, unknown>).localStorage;
  assert.equal(loadEntryChoice(), null);
  saveEntryChoice("web");
});
