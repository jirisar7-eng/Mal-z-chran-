import test from "node:test";
import assert from "node:assert/strict";
import {
  checkVersionJson,
  isNewerVersion,
  parseVersionJson,
  resolveUpdateAvailable,
  shouldShowUpdateBanner,
} from "../src/lib/updateManager";

/**
 * Automatické aktualizace (1.15.5): kontrola version.json při
 * startu, porovnání verzí a pravidlo, že banner se ukáže jen na
 * domově — nikdy během tréninku, i když se nová verze zjistí
 * uprostřed hovoru (odloží se do návratu na domov).
 */

test("parseVersionJson: platný tvar projde, cokoli jiného ne", () => {
  assert.deepEqual(parseVersionJson({ version: "1.15.5", build: "2026-12-10T10:00:00.000Z" }), {
    version: "1.15.5",
    build: "2026-12-10T10:00:00.000Z",
  });
  assert.equal(parseVersionJson(null), null);
  assert.equal(parseVersionJson("1.15.5"), null);
  assert.equal(parseVersionJson({ version: "1.15.5" }), null);
  assert.equal(parseVersionJson({ version: "1.15.5", build: "" }), null);
  assert.equal(parseVersionJson({ version: "", build: "x" }), null);
  assert.equal(parseVersionJson({ version: 1155, build: "x" }), null);
});

test("isNewerVersion: číselné porovnání po částech, přípony se ignorují", () => {
  assert.equal(isNewerVersion("1.15.4", "1.15.5"), true);
  assert.equal(isNewerVersion("1.15.5", "1.15.5"), false);
  assert.equal(isNewerVersion("1.15.5", "1.15.4"), false);
  assert.equal(isNewerVersion("1.15.4", "1.15.5 beta"), true);
  assert.equal(isNewerVersion("1.15.5 beta", "1.15.5"), false);
  assert.equal(isNewerVersion("1.9.0", "1.15.4"), true);
  assert.equal(isNewerVersion("1.15", "1.15.1"), true);
  assert.equal(isNewerVersion("2.0.0", "1.99.99"), false);
});

/** Stub fetch, který vrátí daný version.json (nebo chybu). */
function stubFetch(body: unknown, ok = true) {
  return (async () => ({
    ok,
    json: async () => body,
  })) as unknown as typeof fetch;
}

test("checkVersionJson: novější verze → true, stejná/starší/neplatná → false", async () => {
  assert.equal(
    await checkVersionJson(stubFetch({ version: "1.15.6", build: "b1" }), "1.15.5"),
    true,
  );
  assert.equal(
    await checkVersionJson(stubFetch({ version: "1.15.5", build: "b1" }), "1.15.5"),
    false,
  );
  assert.equal(
    await checkVersionJson(stubFetch({ version: "1.15.4", build: "b1" }), "1.15.5"),
    false,
  );
  assert.equal(
    await checkVersionJson(stubFetch({ version: "1.15.6" }), "1.15.5"),
    false,
  );
  assert.equal(
    await checkVersionJson(stubFetch({ version: "1.15.6", build: "b1" }, false), "1.15.5"),
    false,
  );
  assert.equal(
    await checkVersionJson(
      (async () => {
        throw new Error("síť nedostupná");
      }) as unknown as typeof fetch,
      "1.15.5",
    ),
    false,
  );
});

test("checkVersionJson: fetch jde s cache no-store na /version.json", async () => {
  let seenUrl = "";
  let seenInit: RequestInit | undefined;
  const fetching = (async (url: string, init?: RequestInit) => {
    seenUrl = url;
    seenInit = init;
    return { ok: true, json: async () => ({ version: "1.15.6", build: "b1" }) };
  }) as unknown as typeof fetch;
  assert.equal(await checkVersionJson(fetching, "1.15.5"), true);
  assert.equal(seenUrl, "/version.json");
  assert.equal(seenInit?.cache, "no-store");
});

test("resolveUpdateAvailable: stačí jeden ze zdrojů", () => {
  assert.equal(resolveUpdateAvailable(true, false), true);
  assert.equal(resolveUpdateAvailable(false, true), true);
  assert.equal(resolveUpdateAvailable(true, true), true);
  assert.equal(resolveUpdateAvailable(false, false), false);
});

test("banner z version.json: jen na domově, nikdy během tréninku", () => {
  // Nová verze zjištěná během tréninku se jen odloží — banner
  // se neukáže v číselníku, hovoru ani hodnocení, ale po návratu
  // na domov ano.
  for (const screen of ["dial", "call", "score"]) {
    assert.equal(shouldShowUpdateBanner(true, screen, false), false, screen);
  }
  assert.equal(shouldShowUpdateBanner(true, "home", false), true);
  assert.equal(shouldShowUpdateBanner(true, "home", true), false);
  assert.equal(shouldShowUpdateBanner(true, "landing", false), false);
  assert.equal(shouldShowUpdateBanner(true, "settings", false), false);
});
