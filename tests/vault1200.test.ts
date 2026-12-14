/**
 * Plná synchronizace 1.20.0 — klientská knihovní část:
 * E2E trezor (lib/vault.ts), klient vault API + offline fronta
 * (lib/vaultSync.ts), rozšířené dokumenty coloring/ui_state
 * (lib/sync.ts) a přepínače vault/extendedSync (lib/featureFlags.ts).
 *
 * Adversariální jádro: server payload nikdy neobsahuje plaintext
 * API klíče, záznamu hovoru ani konceptu; špatná fráze, poškozený
 * ciphertext i záměna záznamu (AAD) dešifrování shodí; vypnutý
 * přepínač = nové dokumenty ani trezor neběží.
 */
import test from "node:test";
import assert from "node:assert/strict";

// localStorage + window před importem modulů aplikace.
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

const vault = await import("../src/lib/vault");
const vaultSync = await import("../src/lib/vaultSync");
const sync = await import("../src/lib/sync");
const flags = await import("../src/lib/featureFlags");
const { DEFAULT_SETTINGS } = await import("../src/lib/storage");

const PASSPHRASE = "spravna fraze trezoru pro test";
const API_KEY = "sk-TAJNY-KLIC-123456";
const LOG_TEXT = "TAJNA-REPLIKA-DITETE";
const DRAFT_TEXT = "TAJNY-KONCEPT-PODNETU";
const SESSION = "session-token-nikdy-do-trezoru";
const PIN_HASH = "hash-pinu-nikdy-do-trezoru";

function seedLocalData() {
  storage.clear();
  const settings = structuredClone(DEFAULT_SETTINGS) as typeof DEFAULT_SETTINGS & {
    safetyExit?: { parentEnabled: boolean; country: "cz" | "sk" };
  };
  settings.ai.apiKey = API_KEY;
  settings.ai.cloudflareApiKey = "cf-TAJNY-TOKEN";
  settings.ai.cloudflareAccountId = "cf-account-123";
  settings.ai.customApiKey = "custom-TAJNY-KLIC";
  settings.ai.customBaseUrl = "https://vlastni.example.cz/v1";
  settings.safetyExit = { parentEnabled: true, country: "cz" };
  storage.setItem("mz_settings", JSON.stringify(settings));
  storage.setItem("mz_server_session", SESSION);
  storage.setItem("mz_parent_pin", JSON.stringify({ salt: "s", hash: PIN_HASH }));
  storage.setItem("mz_call_logs", JSON.stringify([{
    id: "SYN-SAM-CALL-test-1", kind: "free", line: "112", personaName: "Sam",
    startedAt: new Date().toISOString(),
    entries: [{ role: "child", text: LOG_TEXT, at: new Date().toISOString() }],
  }]));
  storage.setItem("mz_feedback_draft", JSON.stringify({
    text: DRAFT_TEXT, contact: "rodic@example.cz", publishConsent: false,
  }));
  storage.setItem("mz_contact_draft", JSON.stringify({
    name: "Rodic", email: "rodic@example.cz", category: "bug", message: "TAJNA-ZPRAVA",
  }));
}

/* Falešný server: sync dokumenty + vault záznamy, zachytává payloady. */
function fakeServer() {
  const docs = new Map<string, { payload: unknown; version: number }>();
  const records = new Map<string, Record<string, unknown> & { version: number }>();
  const bodies: string[] = [];
  const paths: string[] = [];
  const fetchImpl = async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    const path = url.replace(/^https?:\/\/[^/]+/, "");
    paths.push(`${init?.method ?? "GET"} ${path}`);
    if (typeof init?.body === "string") bodies.push(init.body);
    const reply = (status: number, data: unknown) => ({
      status, ok: status < 300, json: async () => data,
    });
    if (path === "/api/sync") {
      return reply(200, {
        ok: true,
        documents: [...docs.entries()].map(([docKey, d]) => ({
          docKey, docId: `doc-${docKey}`, version: d.version,
          updatedAt: new Date().toISOString(), updatedBy: null,
        })),
      });
    }
    const docMatch = path.match(/^\/api\/sync\/(.+)$/);
    if (docMatch && (init?.method ?? "GET") === "GET") {
      const doc = docs.get(docMatch[1]);
      return doc
        ? reply(200, { ok: true, payload: doc.payload, version: doc.version })
        : reply(404, { ok: false });
    }
    if (docMatch && init?.method === "PUT") {
      const body = JSON.parse(String(init.body)) as { payload: unknown; baseVersion: number };
      const current = docs.get(docMatch[1]);
      if (current && body.baseVersion !== current.version) {
        return reply(409, { ok: false, current: { version: current.version, payload: current.payload } });
      }
      const version = (current?.version ?? 0) + 1;
      docs.set(docMatch[1], { payload: body.payload, version });
      return reply(200, { ok: true, version });
    }
    if (path === "/api/vault/records") {
      return reply(200, { ok: true, records: [...records.values()] });
    }
    const recMatch = path.match(/^\/api\/vault\/records\/(.+)$/);
    if (recMatch && (init?.method === "PUT" || init?.method === "DELETE")) {
      const body = JSON.parse(String(init.body)) as {
        recordType?: string; ciphertext?: string; iv?: string; baseVersion: number;
      };
      const id = decodeURIComponent(recMatch[1]);
      const current = records.get(id);
      if (current && body.baseVersion !== current.version) {
        return reply(409, { ok: false, current });
      }
      const version = (current?.version ?? 0) + 1;
      const now = new Date().toISOString();
      const record = init?.method === "DELETE"
        ? { recordId: id, recordType: current?.recordType ?? "deleted", ciphertext: null, iv: null, version, updatedAt: now, deletedAt: now }
        : { recordId: id, recordType: body.recordType, ciphertext: body.ciphertext, iv: body.iv, version, updatedAt: now, deletedAt: null };
      records.set(id, record);
      return reply(200, { ok: true, record });
    }
    return reply(404, { ok: false, error: "nenalezeno" });
  };
  return { docs, records, bodies, paths, fetchImpl };
}

test("trezor: roundtrip záznamů všech typů, jedinečné IV", async () => {
  const { vault: unlocked, meta, recoveryCode } = await vault.createVault(PASSPHRASE);
  assert.equal(meta.schemaVersion, vault.VAULT_SCHEMA_VERSION);
  assert.ok(meta.passphraseWrap.iterations >= 600_000);
  assert.match(recoveryCode, /^[0-9A-Z]{5}(-[0-9A-Z]{5}){4}$/);

  const apiKey = await vault.encryptRecord(unlocked, {
    id: "api_key:cloudflare", type: "api_key", updatedAt: "2026-12-14T00:00:00.000Z",
    data: { provider: "cloudflare", apiKey: API_KEY, accountId: "cf-account-123" },
  });
  const again = await vault.encryptRecord(unlocked, {
    id: "api_key:cloudflare", type: "api_key", updatedAt: "2026-12-14T00:00:00.000Z",
    data: { provider: "cloudflare", apiKey: API_KEY, accountId: "cf-account-123" },
  });
  assert.notEqual(apiKey.iv, again.iv);
  assert.notEqual(apiKey.ciphertext, again.ciphertext);
  assert.ok(!JSON.stringify(apiKey).includes(API_KEY));

  const decrypted = await vault.decryptRecord(unlocked, apiKey);
  assert.deepEqual(decrypted.data, {
    provider: "cloudflare", apiKey: API_KEY, accountId: "cf-account-123",
  });

  const log = await vault.encryptRecord(unlocked, {
    id: "SYN-SAM-CALL-1", type: "call_log", updatedAt: "2026-12-14T00:00:00.000Z",
    data: {
      id: "SYN-SAM-CALL-1", kind: "free", line: "112", personaName: "Sam",
      startedAt: "2026-12-14T00:00:00.000Z",
      entries: [{ role: "child", text: LOG_TEXT, at: "2026-12-14T00:00:00.000Z" }],
    },
  });
  assert.ok(!JSON.stringify(log).includes(LOG_TEXT));
  const logBack = await vault.decryptRecord(unlocked, log);
  assert.equal((logBack.data as { entries: { text: string }[] }).entries[0].text, LOG_TEXT);
});

test("trezor: špatná fráze i recovery selžou, správná recovery odemkne", async () => {
  const { meta, recoveryCode, vault: unlocked } = await vault.createVault(PASSPHRASE);
  const record = await vault.encryptRecord(unlocked, {
    id: "draft:feedback", type: "draft", updatedAt: "2026-12-14T00:00:00.000Z",
    data: { kind: "feedback", draft: { text: DRAFT_TEXT } },
  });
  await assert.rejects(vault.unlockWithPassphrase(meta, "spatna fraze uplne jina"));
  await assert.rejects(vault.unlockWithRecovery(meta, "AAAAA-AAAAA-AAAAA-AAAAA-AAAAA"));
  // Recovery tolerantní k malým písmenům a chybějícím pomlčkám.
  const viaRecovery = await vault.unlockWithRecovery(
    meta, recoveryCode.toLowerCase().replace(/-/g, " "),
  );
  const back = await vault.decryptRecord(viaRecovery, record);
  assert.equal((back.data as { draft: { text: string } }).draft.text, DRAFT_TEXT);
  const viaPassphrase = await vault.unlockWithPassphrase(meta, PASSPHRASE);
  await vault.decryptRecord(viaPassphrase, record);
});

test("trezor: poškozený ciphertext, záměna id (AAD) i typu selžou", async () => {
  const { vault: unlocked } = await vault.createVault(PASSPHRASE);
  const record = await vault.encryptRecord(unlocked, {
    id: "api_key:gemini", type: "api_key", updatedAt: "2026-12-14T00:00:00.000Z",
    data: { provider: "gemini", apiKey: API_KEY },
  });
  const corrupted = { ...record, ciphertext: record.ciphertext.replace(/^./, record.ciphertext[0] === "A" ? "B" : "A") };
  await assert.rejects(vault.decryptRecord(unlocked, corrupted));
  await assert.rejects(vault.decryptRecord(unlocked, { ...record, id: "api_key:groq" }));
  await assert.rejects(vault.decryptRecord(unlocked, { ...record, type: "draft" as const }));
  await assert.rejects(
    vault.decryptRecord(unlocked, vault.makeVaultTombstone(record.id, record.type)),
  );
});

test("trezor: rotace fráze je přebalení, záznamy dál čitelné", async () => {
  const { meta, vault: unlocked } = await vault.createVault(PASSPHRASE);
  const record = await vault.encryptRecord(unlocked, {
    id: "api_key:gemini", type: "api_key", updatedAt: "2026-12-14T00:00:00.000Z",
    data: { provider: "gemini", apiKey: API_KEY },
  });
  const newWrap = await vault.rewrap(unlocked, "nova fraze trezoru po rotaci");
  const rotatedMeta = { ...meta, passphraseWrap: newWrap };
  await assert.rejects(vault.unlockWithPassphrase(rotatedMeta, PASSPHRASE));
  const reopened = await vault.unlockWithPassphrase(rotatedMeta, "nova fraze trezoru po rotaci");
  const back = await vault.decryptRecord(reopened, record);
  assert.equal((back.data as { apiKey: string }).apiKey, API_KEY);

  const { recoveryCode: newCode, recoveryWrap } = await vault.rewrapRecovery(unlocked);
  const meta2 = { ...rotatedMeta, recoveryWrap };
  await vault.unlockWithRecovery(meta2, newCode);
});

test("párování ECDH: QR bez masteru/fráze, obě strany odvodí stejný klíč", async () => {
  const { vault: unlocked } = await vault.createVault(PASSPHRASE);
  const record = await vault.encryptRecord(unlocked, {
    id: "api_key:gemini", type: "api_key", updatedAt: "2026-12-14T00:00:00.000Z",
    data: { provider: "gemini", apiKey: API_KEY },
  });
  const offerState = await vault.createPairingOffer();
  const qr = vault.encodePairingOffer(offerState.offer);
  assert.ok(!qr.includes(PASSPHRASE));
  assert.ok(!qr.includes(API_KEY));
  assert.deepEqual(
    Object.keys(JSON.parse(qr)).sort(),
    ["expiresAt", "kind", "pairingId", "publicKeyJwk", "secret", "v"],
  );
  const decoded = vault.decodePairingOffer(qr);
  const acceptState = await vault.acceptPairingOffer(decoded);
  const message = await vault.sealMasterForPairing(offerState, acceptState.response, unlocked);
  assert.ok(!JSON.stringify(message).includes(API_KEY));
  const paired = await vault.openPairedMaster(acceptState, message);
  const back = await vault.decryptRecord(paired, record);
  assert.equal((back.data as { apiKey: string }).apiKey, API_KEY);

  // Vypršelá nabídka a cizí zpráva selžou.
  await assert.rejects(
    vault.acceptPairingOffer(decoded, Date.now() + vault.PAIRING_OFFER_TTL_MS + 1000),
  );
  await assert.rejects(
    vault.openPairedMaster(acceptState, { ...message, pairingId: "cizi" }),
  );
  assert.throws(() => vault.decodePairingOffer('{"kind":"neco-jineho"}'));
});

test("zapamatování na zařízení: bez IndexedDB poctivě false/null", async () => {
  if (typeof (globalThis as Record<string, unknown>).indexedDB !== "undefined") return;
  const { vault: unlocked } = await vault.createVault(PASSPHRASE);
  assert.equal(await vault.isVaultRememberedOnDevice(), false);
  assert.equal(await vault.rememberVaultOnDevice(unlocked), false);
  assert.equal(await vault.unlockRememberedVault(), null);
  await vault.forgetVaultOnDevice();
});

test("přepínače vault/extendedSync: citlivé, výchozí i initial vypnuté", () => {
  assert.equal(flags.DEFAULT_FEATURE_FLAGS.vault, false);
  assert.equal(flags.DEFAULT_FEATURE_FLAGS.extendedSync, false);
  assert.ok(flags.SENSITIVE_FEATURE_KEYS.includes("vault"));
  assert.ok(flags.SENSITIVE_FEATURE_KEYS.includes("extendedSync"));
  const cachedOn = { ...flags.DEFAULT_FEATURE_FLAGS, vault: true, extendedSync: true };
  const initial = flags.initialFeatureFlags(cachedOn, cachedOn);
  assert.equal(initial.vault, false);
  assert.equal(initial.extendedSync, false);
  const expired = flags.expireSensitiveFlags(cachedOn, Date.now() - flags.FEATURE_FLAGS_STALE_TTL_MS - 1);
  assert.equal(expired.vault, false);
  assert.equal(expired.extendedSync, false);
  assert.equal(
    flags.normalizeFeatureFlags({ flags: { vault: true, extendedSync: true } }).vault,
    true,
  );
});

test("převod lokálních dat: klíče/logy/koncepty ano, session/PIN/safetyExit nikdy", async () => {
  seedLocalData();
  const plaintexts = vaultSync.collectLocalVaultPlaintexts();
  const ids = plaintexts.map((p) => p.id).sort();
  assert.deepEqual(ids, [
    "SYN-SAM-CALL-test-1", "api_key:cloudflare", "api_key:custom",
    "api_key:gemini", "draft:contact", "draft:feedback",
  ]);
  const plainJson = JSON.stringify(plaintexts);
  assert.ok(plainJson.includes(API_KEY)); // plaintext jen v zařízení
  assert.ok(plainJson.includes("cf-account-123"));
  assert.ok(plainJson.includes("https://vlastni.example.cz/v1"));
  assert.ok(!plainJson.includes(SESSION));
  assert.ok(!plainJson.includes(PIN_HASH));
  assert.ok(!plainJson.includes("parentEnabled"));
  assert.ok(!plainJson.includes("mz_parent_pin"));

  // Server payload = jen ciphertext, žádný plaintext.
  const { vault: unlocked } = await vault.createVault(PASSPHRASE);
  const encrypted = [];
  for (const p of plaintexts) encrypted.push(await vault.encryptRecord(unlocked, p));
  const serverPayload = JSON.stringify(encrypted);
  for (const secret of [API_KEY, "cf-TAJNY-TOKEN", "custom-TAJNY-KLIC", LOG_TEXT, DRAFT_TEXT, "TAJNA-ZPRAVA", SESSION, PIN_HASH]) {
    assert.ok(!serverPayload.includes(secret), `payload nesmí obsahovat ${secret}`);
  }
});

test("applyVaultPlaintexts: zápis zpět a tombstony mažou", () => {
  seedLocalData();
  storage.setItem("mz_settings", JSON.stringify(structuredClone(DEFAULT_SETTINGS)));
  storage.removeItem("mz_call_logs");
  storage.removeItem("mz_feedback_draft");
  vaultSync.applyVaultPlaintexts([
    { id: "api_key:gemini", type: "api_key", updatedAt: "2026-12-14T00:00:00.000Z",
      data: { provider: "gemini", apiKey: API_KEY } },
    { id: "SYN-SAM-CALL-test-1", type: "call_log", updatedAt: "2026-12-14T00:00:00.000Z",
      data: { id: "SYN-SAM-CALL-test-1", kind: "free", line: "112", personaName: "Sam",
        startedAt: new Date().toISOString(),
        entries: [{ role: "child", text: LOG_TEXT, at: new Date().toISOString() }] } },
    { id: "draft:feedback", type: "draft", updatedAt: "2026-12-14T00:00:00.000Z",
      data: { kind: "feedback", draft: { text: DRAFT_TEXT, contact: "", publishConsent: false } } },
  ]);
  assert.ok(storage.getItem("mz_settings")!.includes(API_KEY));
  assert.ok(storage.getItem("mz_call_logs")!.includes(LOG_TEXT));
  assert.ok(storage.getItem("mz_feedback_draft")!.includes(DRAFT_TEXT));

  vaultSync.applyVaultPlaintexts([], [
    vault.makeVaultTombstone("api_key:gemini", "api_key"),
    vault.makeVaultTombstone("SYN-SAM-CALL-test-1", "call_log"),
    vault.makeVaultTombstone("draft:feedback", "draft"),
  ]);
  assert.ok(!storage.getItem("mz_settings")!.includes(API_KEY));
  assert.ok(!storage.getItem("mz_call_logs")!.includes(LOG_TEXT));
  assert.equal(storage.getItem("mz_feedback_draft"), null);
});

test("retence logů 30/90 dnů a slučování záznamů s příznakem konfliktu", async () => {
  const now = Date.now();
  const logs = Array.from({ length: 35 }, (_, i) => ({
    id: `log-${i}`, startedAt: new Date(now - i * 60_000).toISOString(),
  }));
  logs.push({ id: "stary", startedAt: new Date(now - 91 * 24 * 3600_000).toISOString() });
  const kept = vaultSync.applyCallLogRetention(logs, now);
  assert.equal(kept.length, 30);
  assert.ok(!kept.some((l) => l.id === "stary"));

  const { vault: unlocked } = await vault.createVault(PASSPHRASE);
  const older = await vault.encryptRecord(unlocked, {
    id: "api_key:gemini", type: "api_key", updatedAt: "2026-12-13T00:00:00.000Z",
    data: { provider: "gemini", apiKey: "stary-klic" },
  });
  const newer = await vault.encryptRecord(unlocked, {
    id: "api_key:gemini", type: "api_key", updatedAt: "2026-12-14T00:00:00.000Z",
    data: { provider: "gemini", apiKey: "novy-klic" },
  });
  const merged = vaultSync.mergeVaultRecords([older], [newer]);
  assert.equal(merged.merged[0].ciphertext, newer.ciphertext);
  assert.deepEqual(merged.conflicts, [{ recordId: "api_key:gemini", type: "api_key" }]);
  const tombstone = vault.makeVaultTombstone("api_key:gemini", "api_key", "2026-12-15T00:00:00.000Z");
  const deleted = vaultSync.mergeVaultRecords([newer], [tombstone]);
  assert.ok(vault.isVaultTombstone(deleted.merged[0]));
});

test("vaultSyncNow: vypnutý přepínač neběží, zapnutý nahraje jen ciphertext", async () => {
  seedLocalData();
  const server = fakeServer();
  const originalFetch = globalThis.fetch;
  (globalThis as Record<string, unknown>).fetch = server.fetchImpl;
  try {
    const { vault: unlocked } = await vault.createVault(PASSPHRASE);
    const off = await vaultSync.vaultSyncNow("https://example.cz", unlocked, { enabled: false });
    assert.equal(off.lastSyncAt, null);
    assert.equal(server.paths.length, 0);

    const on = await vaultSync.vaultSyncNow("https://example.cz", unlocked, {
      enabled: true, importLocal: true,
    });
    assert.equal(on.lastError, null);
    assert.ok(on.lastSyncAt);
    assert.equal(vaultSync.loadPendingVaultRecords().length, 0);
    assert.ok(server.records.size >= 6);
    const allBodies = server.bodies.join("\n");
    for (const secret of [API_KEY, LOG_TEXT, DRAFT_TEXT, SESSION, PIN_HASH]) {
      assert.ok(!allBodies.includes(secret), `server nesmí vidět ${secret}`);
    }

    // Druhé zařízení: lokální klíče pryč, sync je vrátí z trezoru.
    const settings = structuredClone(DEFAULT_SETTINGS);
    storage.setItem("mz_settings", JSON.stringify(settings));
    storage.removeItem("mz_call_logs");
    const again = await vaultSync.vaultSyncNow("https://example.cz", unlocked, { enabled: true });
    assert.equal(again.lastError, null);
    assert.ok(storage.getItem("mz_settings")!.includes(API_KEY));
    assert.ok(storage.getItem("mz_call_logs")!.includes(LOG_TEXT));
  } finally {
    (globalThis as Record<string, unknown>).fetch = originalFetch;
  }
});

test("coloring: slučování po stránkách, tombstone, build/apply roundtrip", () => {
  storage.clear();
  const local = { pages: {
    "strana-1": { ops: [{ x: 1, y: 2, c: "#ff0000" }], updatedAt: "2026-12-14T10:00:00.000Z" },
    "strana-2": { ops: [{ x: 3, y: 4, c: "#00ff00" }], updatedAt: "2026-12-13T10:00:00.000Z" },
  } };
  const remote = { pages: {
    "strana-1": { ops: [{ x: 9, y: 9, c: "#0000ff" }], updatedAt: "2026-12-13T10:00:00.000Z" },
    "strana-2": { ops: [], updatedAt: "2026-12-14T11:00:00.000Z", deletedAt: "2026-12-14T11:00:00.000Z" },
    "strana-3": { ops: [{ x: 5, y: 5, c: "#123456" }], updatedAt: "2026-12-14T09:00:00.000Z" },
  } };
  const merged = sync.mergeColoring(local, remote);
  assert.equal(merged.pages["strana-1"].ops[0].c, "#ff0000"); // novější lokální
  assert.equal(merged.pages["strana-2"].deletedAt, "2026-12-14T11:00:00.000Z");
  assert.equal(merged.pages["strana-3"].ops[0].c, "#123456");

  sync.applyColoringDocument(merged);
  const stored = JSON.parse(storage.getItem("mz_coloring_ops")!);
  assert.deepEqual(Object.keys(stored).sort(), ["strana-1", "strana-3"]);
  const rebuilt = sync.buildColoringDocument("2026-12-14T12:00:00.000Z");
  assert.equal(rebuilt.pages["strana-1"].updatedAt, "2026-12-14T10:00:00.000Z");
  assert.equal(rebuilt.pages["strana-2"].deletedAt, "2026-12-14T11:00:00.000Z");
});

test("ui_state: poslední zápis vyhrává, cookie/safetyExit se nedotýká", () => {
  storage.clear();
  storage.setItem("mz_cookie_consent", "jen-nezbytne");
  const older = {
    introAcknowledged: "1.19.0", guideStep: 2, guideDone: false,
    guideOffered: true, entryChoice: "web", updatedAt: "2026-12-13T10:00:00.000Z",
  };
  const newer = {
    introAcknowledged: "1.20.0", guideStep: 0, guideDone: true,
    guideOffered: true, entryChoice: "pwa", updatedAt: "2026-12-14T10:00:00.000Z",
  };
  assert.equal(sync.mergeUiState(older, newer).entryChoice, "pwa");
  assert.equal(sync.mergeUiState(newer, older).entryChoice, "pwa");
  sync.applyUiStateDocument(newer);
  assert.equal(storage.getItem("mz_intro_acknowledged"), "1.20.0");
  assert.equal(storage.getItem("mz_parents_guide_done"), "1");
  assert.equal(storage.getItem("mz_entry_choice"), "pwa");
  assert.equal(storage.getItem("mz_cookie_consent"), "jen-nezbytne");
  const built = sync.buildUiStateDocument();
  assert.equal(built.guideDone, true);
  assert.equal(built.entryChoice, "pwa");
});

test("extendedSync vypnutý: nové dokumenty se nestahují ani nenahrávají", async () => {
  seedLocalData();
  const server = fakeServer();
  server.docs.set("coloring", {
    version: 3,
    payload: { pages: { "server-strana": {
      ops: [{ x: 1, y: 1, c: "#abcdef" }], updatedAt: "2026-12-14T10:00:00.000Z",
    } } },
  });
  server.docs.set("ui_state", {
    version: 2,
    payload: { introAcknowledged: "1.20.0", guideStep: 0, guideDone: true,
      guideOffered: true, entryChoice: "apk", updatedAt: "2027-12-14T10:00:00.000Z" },
  });
  const originalFetch = globalThis.fetch;
  (globalThis as Record<string, unknown>).fetch = server.fetchImpl;
  try {
    // Starý režim: buildLocalDocuments bez nových dokumentů.
    const localDocs = sync.buildLocalDocuments();
    assert.equal("coloring" in localDocs, false);
    assert.equal("ui_state" in localDocs, false);
    const mergedPlain = sync.mergeDocuments(localDocs, {});
    assert.equal("coloring" in mergedPlain, false);

    const off = await sync.syncNow("https://example.cz", "merge", { extendedSync: false });
    assert.equal(off.lastError, null);
    assert.ok(!server.paths.some((p) => p.includes("coloring") || p.includes("ui_state")));
    assert.equal(storage.getItem("mz_coloring_ops"), null);
    assert.equal(storage.getItem("mz_entry_choice"), null);
    assert.equal(server.docs.get("coloring")!.version, 3); // server beze změny

    const on = await sync.syncNow("https://example.cz", "merge", { extendedSync: true });
    assert.equal(on.lastError, null);
    assert.ok(server.paths.some((p) => p.includes("/api/sync/coloring")));
    assert.ok(storage.getItem("mz_coloring_ops")!.includes("server-strana"));
    assert.equal(storage.getItem("mz_entry_choice"), "apk");
  } finally {
    (globalThis as Record<string, unknown>).fetch = originalFetch;
  }
});
