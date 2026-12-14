/**
 * Adversariální testy opravné fáze P1-04 / P2-01 / P2-02
 * (frontend část; záloha databáze má backend/test-backup.mjs).
 *
 * P2-01: číselník nesmí vkládat text jako HTML a název linky se
 *        normalizuje z čísla, ne z uložených dat.
 * P2-02: validátor scénářů, graf, storage validace a sync musí
 *        přežít libovolně poškozený vstup (špatné tvary, obří
 *        kolekce, cykly, gettery, proto-klíče) bez pádu a jeden
 *        poškozený záznam nesmí zahodit ostatní.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// localStorage + window před importem modulů aplikace (jako sync1822).
class MemoryStorage {
  private map = new Map<string, string>();
  get length() { return this.map.size; }
  key(i: number) { return [...this.map.keys()][i] ?? null; }
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { this.map.set(k, String(v)); }
  removeItem(k: string) { this.map.delete(k); }
  clear() { this.map.clear(); }
}
const storage = new MemoryStorage();
(globalThis as Record<string, unknown>).localStorage = storage;
(globalThis as Record<string, unknown>).window = globalThis;
(globalThis as Record<string, unknown>).CustomEvent = class {
  constructor(public type: string, public detail?: unknown) {}
};
(globalThis as Record<string, unknown>).addEventListener = () => {};
(globalThis as Record<string, unknown>).removeEventListener = () => {};
(globalThis as Record<string, unknown>).dispatchEvent = () => true;

const { validateScenario, validateScenarios, scenariosNeedingExpertReview } =
  await import("../src/lib/scenarioValidator");
const { validateScenarioGraph, graphPaths, graphNode, isBranched } =
  await import("../src/lib/scenarioGraph");
const storageValidator = await import("../src/lib/storageValidator");
const { loadCustomScenarios, numberName, DEFAULT_SETTINGS } =
  await import("../src/lib/storage");
const sync = await import("../src/lib/sync");
const { SCENARIOS } = await import("../src/data/scenarios");

function validCustom(id: string, numberNameOverride?: string) {
  return {
    id,
    custom: true,
    icon: "x",
    title: "Vlastní situace",
    description: "Popis",
    number: "155",
    numberName: numberNameOverride ?? "záchranka",
    steps: [
      {
        question: "Co se stalo?",
        options: [
          { text: "Někdo spadl.", ok: true, reply: "Rozumím." },
          { text: "Nevím.", ok: false, reply: "Zkus to jinak." },
        ],
      },
      {
        question: "Kde jsi?",
        options: [
          { text: "Doma.", ok: true, reply: "Dobře." },
          { text: "Nevím.", ok: false, reply: "Rozhlédni se." },
        ],
      },
    ],
    closing: "Zvládl/a jsi to.",
  };
}

// ── P2-01 ────────────────────────────────────────────────────

test("P2-01: Dialer nevkládá hint jako HTML a normalizuje numberName z čísla", () => {
  const dialer = readFileSync("src/components/Dialer.tsx", "utf8");
  assert.ok(!dialer.includes("dangerouslySetInnerHTML"), "Dialer nesmí používat innerHTML");
  assert.ok(dialer.includes("numberName(scenario.number)"), "název linky z čísla");
  assert.ok(!dialer.includes("scenario.numberName"), "uloženému numberName se nevěří");
  assert.equal(numberName("150"), "hasiči");
  assert.equal(numberName("155"), "záchranka");
  assert.equal(numberName("158"), "policie");
  assert.equal(numberName("112"), "tísňová linka");
  assert.equal(numberName("<script>"), "tísňová linka");
});

test("P2-01: uložený škodlivý numberName se při načtení přepíše podle čísla", () => {
  storage.clear();
  storage.setItem(
    "mz_custom_scenarios",
    JSON.stringify([validCustom("utok", '<img src=x onerror="alert(1)">')]),
  );
  const loaded = loadCustomScenarios();
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].numberName, "záchranka");
});

// ── P2-02: validátor scénářů ─────────────────────────────────

test("P2-02: validateScenario nikdy nepadá na poškozených tvarech", () => {
  const cyclic: Record<string, unknown> = { id: "cyklus", title: "T", number: {} };
  cyclic.self = cyclic;
  const getterBomb = {};
  Object.defineProperty(getterBomb, "steps", {
    get() { throw new Error("bum"); },
  });
  const inputs: unknown[] = [
    null, undefined, 42, "text", true, [], [null],
    { steps: "nepole" },
    { id: 1, title: {}, number: 155n, steps: [null, { options: "x" }] },
    { id: "a", title: "T", number: "155", steps: [{ question: "q", options: [null, 7] }, null] },
    cyclic,
    getterBomb,
    { id: "a", title: "T", number: "155", steps: new Array(100_000).fill(null) },
    {
      id: "a", title: "x".repeat(100_000), number: "155",
      steps: validCustom("a").steps,
    },
    { id: "a", title: "T", number: "155", steps: validCustom("a").steps, nodes: "graf" },
    { id: "a", title: "T", number: "155", steps: validCustom("a").steps, nodes: { n1: null }, startNode: "n1" },
  ];
  for (const input of inputs) {
    const errors = validateScenario(input);
    assert.ok(Array.isArray(errors) && errors.length > 0, `vstup má hlásit chyby: ${String(input)}`);
    assert.ok(errors.length <= 101, "počet chyb má strop");
  }
  // Platný scénář dál prochází.
  assert.deepEqual(validateScenario(validCustom("ok")), []);
  assert.deepEqual(validateScenarios(SCENARIOS), []);
});

test("P2-02: validateScenarios izoluje záznamy a hlásí duplicitní id", () => {
  const errors = validateScenarios([
    validCustom("stejne"),
    null,
    validCustom("stejne"),
    validCustom("jine"),
  ]);
  assert.ok(errors.some((e) => e.includes("duplicitní")));
  assert.ok(errors.some((e) => e.includes("není objekt")));
  assert.equal(validateScenarios("nepole").length, 1);
  assert.deepEqual(scenariosNeedingExpertReview([null, { id: "plyn" }, 42]).length, 1);
});

// ── P2-02: graf ──────────────────────────────────────────────

function graphScenario(nodes: Record<string, unknown>, startNode = "a") {
  const steps = Array.from({ length: 7 }, (_, i) => nodes[`s${i + 1}`] ?? {
    id: `s${i + 1}`,
    stage: i + 1,
    question: "q",
    options: [
      { text: "a", ok: true, reply: "r", next: "konec" },
      { text: "b", ok: false, reply: "r", next: "konec" },
    ],
  });
  return { id: "graf", steps, nodes, startNode };
}

test("P2-02: graf s poškozenými uzly/odpověďmi nepadá", () => {
  const inputs: unknown[] = [
    null, {}, { nodes: [] }, { nodes: { a: null }, startNode: "a" },
    { nodes: { a: { id: "a", stage: 1, question: "q" } }, startNode: "a" },
    { nodes: { a: { id: "a", stage: "1", question: "q", options: [null, { next: 5 }] } }, startNode: "a", steps: null },
    { nodes: { a: { id: "a", stage: 1, question: "q", options: [{ text: "t", reply: "r", next: "constructor" }, { text: "t", reply: "r", next: "__proto__" }] } }, startNode: "a", steps: [] },
    graphScenario(Object.fromEntries(
      Array.from({ length: 500 }, (_, i) => [`n${i}`, { id: `n${i}` }]),
    )),
  ];
  for (const input of inputs) {
    const errors = validateScenarioGraph(input as never);
    assert.ok(Array.isArray(errors) && errors.length > 0);
  }
  assert.equal(graphNode(null as never, "a"), undefined);
  assert.equal(graphNode({ nodes: {} } as never, "constructor"), undefined);
  assert.equal(isBranched(null as never), false);
  assert.deepEqual(graphPaths(null as never), []);
});

test("P2-02: cyklický a exponenciální graf se nezasekne, cesty mají strop", () => {
  // Cyklus a -> b -> a, žádný východ.
  const cyclic = graphScenario({
    a: { id: "a", stage: 1, question: "q", options: [
      { text: "x", ok: true, reply: "r", next: "b" },
      { text: "y", ok: false, reply: "r", next: "b" }] },
    b: { id: "b", stage: 1, question: "q", options: [
      { text: "x", ok: true, reply: "r", next: "a" },
      { text: "y", ok: false, reply: "r", next: "a" }] },
  });
  const errors = validateScenarioGraph(cyclic as never);
  assert.ok(errors.some((e) => e.includes("cyklus")));
  assert.ok(errors.some((e) => e.includes("slepý")));
  assert.deepEqual(graphPaths(cyclic as never), []);

  // Hluboký řetěz 120 uzlů: iterativní DFS, žádný stack overflow.
  const chain: Record<string, unknown> = {};
  for (let i = 0; i < 120; i += 1) {
    chain[`n${i}`] = {
      id: `n${i}`, stage: 1, question: "q",
      options: [
        { text: "x", ok: true, reply: "r", next: i === 119 ? "konec" : `n${i + 1}` },
        { text: "y", ok: false, reply: "r", next: i === 119 ? "konec" : `n${i + 1}` },
      ],
    };
  }
  const deep = { id: "hluboky", steps: [], nodes: chain, startNode: "n0" };
  assert.equal(graphPaths(deep as never).length >= 1, true);
  validateScenarioGraph(deep as never);

  // Exponenciální větvení: strop cest.
  const wide: Record<string, unknown> = {};
  for (let i = 0; i < 40; i += 1) {
    wide[`w${i}`] = {
      id: `w${i}`, stage: 1, question: "q",
      options: [
        { text: "x", ok: true, reply: "r", next: i === 39 ? "konec" : `w${i + 1}` },
        { text: "y", ok: false, reply: "r", next: i === 39 ? "konec" : `w${i + 1}` },
        { text: "z", ok: false, reply: "r", next: "konec" },
      ],
    };
  }
  const paths = graphPaths({ id: "siroky", steps: [], nodes: wide, startNode: "w0" } as never);
  assert.ok(paths.length <= 16_384, `cest je ${paths.length}`);
});

// ── P2-02: storage validace ──────────────────────────────────

test("P2-02: storage validace přežije proto-klíče, obří kolekce a gettery", () => {
  const profile = storageValidator.validateProfile({
    name: "Anička",
    access: { state: "constructor", note: "x".repeat(50_000) },
    street: "y".repeat(50_000),
  });
  assert.equal(profile.access.state, "neuvedeno");
  assert.ok(profile.access.note.length <= 500);
  assert.ok(profile.street.length <= 500);
  assert.equal(profile.name, "Anička");

  const progress = storageValidator.validateProgress(
    JSON.parse('{"pozar":{"stars":99,"count":1e30,"skills":{"constructor":5,"popsal-situaci":2}},"__proto__":{"stars":3}}'),
  );
  assert.equal(progress.pozar.stars, 3);
  assert.ok(progress.pozar.count <= 10_000_000);
  assert.deepEqual(progress.pozar.skills, { "popsal-situaci": 2 });
  assert.equal(({} as Record<string, unknown>).polluted, undefined);

  const huge: Record<string, unknown> = {};
  for (let i = 0; i < 50_000; i += 1) huge[`k${i}`] = true;
  assert.deepEqual(storageValidator.validateTopics(huge), {});
  assert.deepEqual(
    storageValidator.validateBadgesByProfile(
      { p1: ["first-training", "neznamy", 42], p2: "nepole" },
      ["first-training"],
    ),
    { p1: ["first-training"] },
  );

  const getterBomb: Record<string, unknown> = {};
  Object.defineProperty(getterBomb, "name", {
    get() { throw new Error("bum"); },
  });
  assert.equal(storageValidator.validateProfile(getterBomb).name, "Dítě");
  assert.equal(
    storageValidator.validateSettings(getterBomb, DEFAULT_SETTINGS).childName,
    DEFAULT_SETTINGS.childName,
  );
  assert.deepEqual(
    storageValidator.validateSettings(DEFAULT_SETTINGS, DEFAULT_SETTINGS),
    DEFAULT_SETTINGS,
  );
});

test("P2-02: loadCustomScenarios izoluje poškozené záznamy a duplicity", () => {
  storage.clear();
  storage.setItem("mz_custom_scenarios", JSON.stringify([
    validCustom("prvni"),
    null,
    { custom: true, id: "rozbita" },
    validCustom("prvni"),
    validCustom("druha"),
    "text",
  ]));
  assert.deepEqual(loadCustomScenarios().map((s) => s.id), ["prvni", "druha"]);
  storage.setItem("mz_custom_scenarios", '{"ne":"pole"}');
  assert.deepEqual(loadCustomScenarios(), []);
});

// ── P2-02: sync ──────────────────────────────────────────────

test("P2-02: sync slučování přežije poškozené dokumenty per záznam", () => {
  const merged = sync.mergeDocuments(
    {
      profiles: { records: [{ id: "p1", name: "Lokální" }] },
      progress: { byProfile: { p1: { pozar: { stars: 2, count: 1, skills: {} } } } },
      badges: { byProfile: { p1: ["first-training"] } },
      custom_scenarios: { records: [] },
      settings: { updatedAt: "2026-12-01T00:00:00.000Z" },
    } as never,
    {
      profiles: { records: [null, { name: "bez id" }, { id: "p2", name: "Vzdálený" }, "x"] },
      progress: { byProfile: { p1: { pozar: { stars: "hodně", count: null, skills: "x" } }, p2: null } },
      badges: { byProfile: { p1: ["calm-head", "vymysleny", 42], p2: "nepole" } },
      custom_scenarios: { records: "nepole" },
      settings: "neobjekt",
    } as never,
  );
  assert.deepEqual(merged.profiles.records.map((r) => r.id).sort(), ["p1", "p2"]);
  assert.equal(merged.progress.byProfile.p1.pozar.stars, 2);
  assert.deepEqual(merged.badges.byProfile.p1.sort(), ["calm-head", "first-training"]);
  assert.deepEqual(merged.custom_scenarios.records, []);
  assert.equal(merged.settings.updatedAt, "2026-12-01T00:00:00.000Z");

  // Úplně poškozené vstupy.
  const empty = sync.mergeDocuments(null as never, undefined as never);
  assert.deepEqual(empty.profiles.records, []);
  assert.deepEqual(sync.mergeRecords(null as never, [null, { id: "a" }] as never).length, 1);
  assert.deepEqual(sync.mergeProgress(null as never, { p: null } as never), { p: {} });
});

test("P2-02: applyDocuments s poškozenými dokumenty neztratí lokální profil", () => {
  storage.clear();
  const profileId = "SYN-SAM-PROFILE-11111111-1111-4111-8111-111111111111";
  storage.setItem("mz_profiles", JSON.stringify({
    profiles: [{
      id: profileId, name: "Lokální dítě", age: null, avatar: "sam",
      street: "", houseNumber: "", city: "", placeNote: "",
      access: { state: "neuvedeno", note: "" }, healthNotes: "",
      healthNotesAllowed: false, adultsAtHome: "", closeContact: "",
      theme: DEFAULT_SETTINGS.theme,
    }],
    activeId: profileId,
  }));
  sync.applyDocuments({
    profiles: { records: [null, { id: 42 }, "x"] },
    progress: { byProfile: { [profileId]: { pozar: { stars: 3, count: 1, skills: {} } }, rozbity: "x" } },
    badges: { byProfile: { [profileId]: ["first-training", "vymysleny"] } },
    custom_scenarios: {
      records: [
        { ...validCustom("SYN-SAM-SCENARIO-22222222-2222-4222-8222-222222222222", "<b>útok</b>") },
        { id: "rozbita" },
        null,
      ],
    },
    settings: { ai: "neobjekt", language: "sk" },
  } as never);
  const profiles = JSON.parse(storage.getItem("mz_profiles")!);
  assert.equal(profiles.profiles[0].name, "Lokální dítě");
  const custom = JSON.parse(storage.getItem("mz_custom_scenarios")!);
  assert.equal(custom.length, 1);
  assert.equal(custom[0].numberName, "záchranka");
  const badges = JSON.parse(storage.getItem("mz_badges_profiles")!);
  assert.deepEqual(badges[profileId], ["first-training"]);
});

test("P2-02: poškozený sync stav se načte do bezpečné podoby", () => {
  storage.clear();
  storage.setItem("mz_sync_state", JSON.stringify({
    deviceId: "rozbite",
    enabled: "ano",
    versions: { profiles: 3, neexistuje: 9, progress: "x" },
    dirty: ["profiles", "nesmysl", 42],
    tombstones: { profiles: "nepole", custom_scenarios: [null, { id: "x" }] },
    accountEmail: 42,
  }));
  const state = sync.loadSyncState();
  assert.equal(state.enabled, false);
  assert.deepEqual(state.versions, { profiles: 3 });
  assert.deepEqual(state.dirty, ["profiles"]);
  assert.deepEqual(state.tombstones.profiles, []);
  assert.equal(state.tombstones.custom_scenarios.length, 1);
  assert.equal(state.accountEmail, null);
});
