import test from "node:test";
import assert from "node:assert/strict";
import {
  checkVersionJson,
  decideAutoUpdate,
  isSafeScreenForUpdate,
} from "../src/lib/updateManager";

/**
 * Automatické aktualizace (1.18.22): tichý přechod jen na bezpečné
 * obrazovce, odložení během hovoru/tréninku/omalovánky, vypnuté
 * automatické aktualizace = banner na domově, simulace nové verze
 * přes version.json.
 */

test("bezpečné obrazovky: domov ano, hovor/trénink/omalovánka ne", () => {
  for (const s of ["home", "landing", "train", "more", "profiles", "badges"]) {
    assert.equal(isSafeScreenForUpdate(s), true, s);
  }
  for (const s of ["dial", "call", "freeCall", "score", "coloring", "customEditor", "profileEditor", "settings", "feedback", "contact", "songs"]) {
    assert.equal(isSafeScreenForUpdate(s), false, s);
  }
});

test("zapnuté automatické: na domově přechod, v hovoru odložení", () => {
  assert.equal(decideAutoUpdate({ available: true, autoEnabled: true, screenName: "home", dismissed: false }), "apply");
  assert.equal(decideAutoUpdate({ available: true, autoEnabled: true, screenName: "call", dismissed: false }), "wait");
  assert.equal(decideAutoUpdate({ available: true, autoEnabled: true, screenName: "coloring", dismissed: false }), "wait");
  assert.equal(decideAutoUpdate({ available: true, autoEnabled: true, screenName: "dial", dismissed: true }), "apply".replace("apply", "wait"));
});

test("vypnuté automatické: banner jen na domově, Později ho schová", () => {
  assert.equal(decideAutoUpdate({ available: true, autoEnabled: false, screenName: "home", dismissed: false }), "banner");
  assert.equal(decideAutoUpdate({ available: true, autoEnabled: false, screenName: "home", dismissed: true }), "none");
  assert.equal(decideAutoUpdate({ available: true, autoEnabled: false, screenName: "call", dismissed: false }), "none");
});

test("bez nové verze se nic neděje", () => {
  assert.equal(decideAutoUpdate({ available: false, autoEnabled: true, screenName: "home", dismissed: false }), "none");
});

test("simulace nové verze přes version.json", async () => {
  const fetchNew = async () => ({ ok: true, json: async () => ({ version: "1.18.25", build: "x" }) }) as Response;
  const fetchSame = async () => ({ ok: true, json: async () => ({ version: "1.18.24", build: "x" }) }) as Response;
  const fetchFail = async () => { throw new Error("offline"); };
  assert.equal(await checkVersionJson(fetchNew as typeof fetch, "1.18.24"), true);
  assert.equal(await checkVersionJson(fetchSame as typeof fetch, "1.18.24"), false);
  assert.equal(await checkVersionJson(fetchFail as typeof fetch, "1.18.24"), false);
});
