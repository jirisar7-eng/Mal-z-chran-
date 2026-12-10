import test from "node:test";
import assert from "node:assert/strict";
import { shouldShowUpdateBanner } from "../src/lib/updateManager";

/**
 * PWA update manager (1.15.4): výzva k aktualizaci se ukáže JEN na
 * domovské obrazovce — nikdy během tréninku, aby aktualizace
 * neukončila rozpracovaný scénář.
 */

test("banner se ukáže jen na domově, když je nová verze", () => {
  assert.equal(shouldShowUpdateBanner(true, "home", false), true);
});

test("banner se neukáže během tréninku (číselník, hovor, hodnocení)", () => {
  for (const screen of ["dial", "call", "score"]) {
    assert.equal(shouldShowUpdateBanner(true, screen, false), false, screen);
  }
});

test("banner se neukáže na ostatních obrazovkách", () => {
  for (const screen of ["landing", "installPwa", "more", "settings", "help", "stats", "feedback", "terms", "parents", "profiles", "downloadApk", "support", "changelog", "address", "custom", "badges", "crisisCard"]) {
    assert.equal(shouldShowUpdateBanner(true, screen, false), false, screen);
  }
});

test("banner se neukáže bez nové verze ani po odložení", () => {
  assert.equal(shouldShowUpdateBanner(false, "home", false), false);
  assert.equal(shouldShowUpdateBanner(true, "home", true), false);
});
