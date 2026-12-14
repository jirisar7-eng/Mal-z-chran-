import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CONTROL_BASE_URL,
  activateOrHeartbeat,
  cachedControlFeatures,
  controlInstallationId,
  deleteControlInstallation,
  isControlOptOut,
  loadControlLicense,
  loadControlLicenseKey,
  normalizeControlFeatures,
  setControlCountry,
  setControlOptOut,
} from "../src/lib/control";
import { clearAllData } from "../src/lib/localData";
import { translateSk } from "../src/lib/i18n";

/**
 * Synthesis Control 1.19.0 — klient: pseudonymní ID instalace,
 * aktivace/heartbeat s throttlingem, země jen po výslovné volbě
 * rodiče, opt-out nic neposílá ani negeneruje, normalizace
 * přepínačů do sdílené mezipaměti, výmaz lokálních klíčů
 * i serverový výmaz při smazání všech dat.
 */

const candidates = [process.cwd(), join(dirname(fileURLToPath(import.meta.url)), "..")];
const root = candidates.find((c) => existsSync(join(c, "src", "lib", "control.ts")));
assert.ok(root, "kořen projektu nenalezen");
const read = (p: string) => readFileSync(join(root, p), "utf8");

class MemoryStorage {
  map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}

interface FetchCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: Record<string, unknown> | null;
}

const g = globalThis as unknown as Record<string, unknown>;
let storage: MemoryStorage;
let calls: FetchCall[];
let fetchHandler: (call: FetchCall) => { status: number; data: unknown } | Promise<never>;

function setup(handler?: typeof fetchHandler) {
  storage = new MemoryStorage();
  g.localStorage = storage;
  g.sessionStorage = new MemoryStorage();
  calls = [];
  fetchHandler =
    handler ??
    ((call) => {
      if (call.url.endsWith("/v1/installations/activate")) {
        return {
          status: 200,
          data: {
            ok: true,
            license: {
              licenseId: "lic-1",
              edition: "COMMUNITY",
              entitlements: ["sam.training.core"],
              status: "active",
            },
            licenseKey: "klic-1",
            publicKeyJwk: { kty: "OKP", crv: "Ed25519", x: "abc" },
            features: { freeCall: false, neznamaFunkce: true, sync: "ano" },
            serverTime: "2026-12-13T12:00:00Z",
          },
        };
      }
      if (call.url.endsWith("/v1/installations/heartbeat")) {
        return {
          status: 200,
          data: {
            ok: true,
            license: {
              licenseId: "lic-1",
              edition: "COMMUNITY",
              entitlements: ["sam.training.core"],
              status: "active",
            },
            features: [{ key: "feedback", enabled: false }],
          },
        };
      }
      return { status: 200, data: { ok: true } };
    });
  g.fetch = async (url: string, init: RequestInit = {}) => {
    const call: FetchCall = {
      url: String(url),
      method: init.method ?? "GET",
      headers: (init.headers ?? {}) as Record<string, string>,
      body: init.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null,
    };
    calls.push(call);
    const { status, data } = await fetchHandler(call);
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => data,
    };
  };
}

const NOW = new Date("2026-12-13T12:00:00Z");
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

test("výchozí adresa služby je https://control.tatovacesta.cz", () => {
  assert.equal(CONTROL_BASE_URL, "https://control.tatovacesta.cz");
  const lib = read("src/lib/control.ts");
  assert.ok(!lib.includes("/control/v1"), "cesty bez prefixu /control");
});

test("ID instalace: UUID, generuje se jednou a drží", () => {
  setup();
  const id = controlInstallationId();
  assert.ok(id && UUID_RE.test(id), "ID je UUID");
  assert.equal(controlInstallationId(), id, "druhé volání vrací stejné ID");
  assert.equal(storage.getItem("mz_control_installation"), id);
});

test("aktivace: tělo bez země a bez údajů dítěte, klíč a metadata uložené", async () => {
  setup();
  const result = await activateOrHeartbeat("https://example.cz/", { now: NOW });
  assert.ok(result);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://example.cz/v1/installations/activate", "parametr přepíše výchozí adresu");
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].body?.productId, "BEZPECNE_SE_SAMEM");
  assert.ok(UUID_RE.test(String(calls[0].body?.installationId)));
  assert.equal(calls[0].body?.platform, "web");
  assert.ok(typeof calls[0].body?.appVersion === "string");
  assert.ok(!("country" in (calls[0].body ?? {})), "bez výslovné volby se země neposílá");
  assert.equal(loadControlLicenseKey(), "klic-1");
  const meta = loadControlLicense();
  assert.equal(meta?.licenseId, "lic-1");
  assert.equal(meta?.edition, "COMMUNITY");
  assert.equal(meta?.status, "active");
  assert.equal(meta?.issuedAt, NOW.toISOString());
  assert.equal(meta?.lastSyncAt, NOW.toISOString());
  assert.equal(meta?.countryChosen, false);
  // Přepínače: jen známé klíče s boolean, do sdílené mezipaměti.
  assert.equal(result.features?.freeCall, false);
  assert.equal(result.features?.sync, true, "neboolean hodnota se ignoruje");
  const cache = JSON.parse(storage.getItem("mz_feature_flags") ?? "{}") as {
    flags: Record<string, boolean>;
  };
  assert.equal(cache.flags.freeCall, false);
  assert.ok(!("neznamaFunkce" in cache.flags));
  assert.equal(cachedControlFeatures()?.freeCall, false);
});

test("throttling: heartbeat nejvýš 1× za 24 h, změna verze ho uvolní", async () => {
  setup();
  await activateOrHeartbeat(undefined, { now: NOW });
  assert.equal(calls.length, 1);
  assert.equal(
    calls[0].url,
    "https://control.tatovacesta.cz/v1/installations/activate",
    "výchozí adresa služby je subdoména control.tatovacesta.cz",
  );

  const throttled = await activateOrHeartbeat(undefined, {
    now: new Date(NOW.getTime() + 60 * 60 * 1000),
  });
  assert.equal(calls.length, 1, "po hodině se nic neposílá");
  assert.equal(throttled?.throttled, true);
  assert.equal(throttled?.features?.freeCall, false, "přednost Controlu drží i mezi heartbeaty");

  const afterDay = await activateOrHeartbeat(undefined, {
    now: new Date(NOW.getTime() + 24 * 60 * 60 * 1000),
  });
  assert.equal(calls.length, 2, "po 24 hodinách heartbeat odejde");
  assert.equal(calls[1].url, "https://control.tatovacesta.cz/v1/installations/heartbeat");
  assert.equal(calls[1].headers.Authorization, "Bearer klic-1");
  assert.equal(afterDay?.features?.feedback, false);
  assert.equal(afterDay?.features?.freeCall, false, "chybějící klíč citlivou funkci nezapne (P0)");

  const newVersion = await activateOrHeartbeat(undefined, {
    now: new Date(NOW.getTime() + 25 * 60 * 60 * 1000),
    appVersion: "9.9.9",
  });
  assert.equal(calls.length, 3, "změna verze heartbeat uvolní dřív");
  assert.equal(calls[2].body?.appVersion, "9.9.9");
  assert.ok(newVersion);
});

test("země jen při výslovné volbě rodiče", async () => {
  setup();
  // Ani navržená země od volajícího se bez volby neposílá
  // (výchozí safetyExit.country výslovná volba není).
  await activateOrHeartbeat(undefined, { now: NOW, country: "CZ" });
  assert.ok(!("country" in (calls[0].body ?? {})));

  setControlCountry("SK");
  assert.equal(loadControlLicense()?.countryChosen, true);
  await activateOrHeartbeat(undefined, { now: NOW, force: true });
  assert.equal(calls[1].body?.country, "SK", "po volbě se země posílá");

  setControlCountry(null);
  assert.equal(loadControlLicense()?.countryChosen, false);
  assert.equal(loadControlLicense()?.country, null);
  await activateOrHeartbeat(undefined, { now: NOW, force: true, country: "SK" });
  assert.ok(!("country" in (calls[2].body ?? {})), "Neuvedeno = země se neposílá");
});

test("opt-out: nic se neposílá a nic negeneruje", async () => {
  setup();
  setControlOptOut(true);
  assert.equal(isControlOptOut(), true);
  assert.equal(controlInstallationId(), null);
  assert.equal(storage.getItem("mz_control_installation"), null, "ID se negeneruje");
  const result = await activateOrHeartbeat(undefined, { now: NOW, force: true });
  assert.equal(result, null);
  assert.equal(calls.length, 0, "žádný požadavek na server");
  assert.equal(cachedControlFeatures(), null);
});

test("offline a nenasazený Control (404): tichý režim, žádná chyba", async () => {
  setup(async () => {
    throw new Error("síť nedostupná");
  });
  assert.equal(await activateOrHeartbeat(undefined, { now: NOW }), null);
  assert.equal(loadControlLicense(), null, "metadata se při selhání nezakládají");

  setup(() => ({ status: 404, data: null }));
  assert.equal(await activateOrHeartbeat(undefined, { now: NOW }), null);
  assert.equal(loadControlLicenseKey(), null);
});

test("zneplatněný klíč (403 revoked): klíč pryč, core běží, další pokus až za 24 h", async () => {
  setup((call) =>
    call.url.endsWith("/activate")
      ? {
          status: 200,
          data: {
            ok: true,
            license: { licenseId: "lic-1", edition: "COMMUNITY", status: "active" },
            licenseKey: "klic-1",
            features: { freeCall: true },
          },
        }
      : { status: 403, data: { ok: false, status: "revoked" } },
  );
  await activateOrHeartbeat(undefined, { now: NOW });
  const revoked = await activateOrHeartbeat(undefined, { now: NOW, force: true });
  assert.equal(revoked?.status, "revoked");
  assert.equal(revoked?.features, null, "zneplatněný klíč přepínače nerozhoduje");
  assert.equal(loadControlLicenseKey(), null);
  assert.equal(loadControlLicense()?.status, "revoked");
  assert.equal(cachedControlFeatures(), null);

  const callsBefore = calls.length;
  const throttled = await activateOrHeartbeat(undefined, {
    now: new Date(NOW.getTime() + 60 * 60 * 1000),
  });
  assert.equal(calls.length, callsBefore, "zneplatněný klíč se nezkouší pořád dokola");
  assert.equal(throttled?.status, "revoked");
});

test("normalizeControlFeatures: tvary odpovědi a jen známé klíče", () => {
  assert.equal(normalizeControlFeatures(null), null);
  assert.equal(normalizeControlFeatures({ neznama: true }), null);
  assert.equal(normalizeControlFeatures({ flags: { sync: false } })?.sync, false);
  assert.equal(
    normalizeControlFeatures({ flags: [{ key: "sync", enabled: false }] })?.sync,
    false,
  );
  assert.equal(normalizeControlFeatures([{ key: "sync", enabled: false }])?.sync, false);
  const flags = normalizeControlFeatures({ safetyExit: true, sync: 1 });
  assert.equal(flags?.safetyExit, true);
  assert.equal(flags?.sync, true, "neboolean se ignoruje, platí výchozí");
});

test("výmaz: DELETE na server a lokální klíče pryč", async () => {
  setup();
  await activateOrHeartbeat(undefined, { now: NOW });
  setControlCountry("CZ");
  assert.ok(storage.getItem("mz_control_license_key"));

  const deleted = await deleteControlInstallation();
  assert.equal(deleted, true);
  const del = calls.find((c) => c.method === "DELETE");
  assert.equal(del?.url, "https://control.tatovacesta.cz/v1/installations/me");
  assert.equal(del?.headers.Authorization, "Bearer klic-1");
  assert.equal(storage.getItem("mz_control_license_key"), null);
  assert.equal(storage.getItem("mz_control_license"), null);
  assert.equal(storage.getItem("mz_control_installation"), null);
});

test("clearAllData: serverový výmaz instalace před smazáním mz_control_*", async () => {
  setup();
  await activateOrHeartbeat(undefined, { now: NOW });
    storage.setItem("mz_control_opt_out", "1");
  await clearAllData();
  const del = calls.find((c) => c.method === "DELETE");
  assert.equal(del?.url, "https://control.tatovacesta.cz/v1/installations/me");
  assert.equal(storage.getItem("mz_control_license_key"), null);
  assert.equal(storage.getItem("mz_control_license"), null);
  assert.equal(storage.getItem("mz_control_installation"), null);
  assert.equal(storage.getItem("mz_control_opt_out"), null, "stav jako po první instalaci");
});

test("UI: Licence, administrace a App napojení", () => {
  const license = read("src/components/settings/account/SettingsAccountLicense.tsx");
  assert.ok(license.includes("Automatický bezplatný klíč této instalace"));
  assert.ok(license.includes("žádné údaje dítěte, žádnou polohu"));
  assert.ok(license.includes("Neuvedeno") && license.includes("Česko") && license.includes("Slovensko"));
  assert.ok(license.includes("Vypnout a smazat klíč"));
  assert.ok(license.includes("Znovu zapnout klíč instalace"));
  assert.ok(license.includes("Licenční token od školy nebo partnera"), "partnerský token zůstává");

  const admin = read("src/components/settings/account/SettingsAccountAdmin.tsx");
  assert.ok(admin.includes("Synthesis Control"));
  assert.ok(admin.includes("CONTROL_BASE_URL") && admin.includes("/admin"));
  assert.ok(admin.includes('target="_blank"'));
  assert.ok(admin.includes("AdminFeatureFlags") && admin.includes("AdminLicenses"), "stávající sekce zůstávají");

  const app = read("src/App.tsx");
  assert.ok(app.includes("activateOrHeartbeat"));
  assert.ok(app.includes("cachedControlFeatures"));
  assert.ok(app.includes('"online"'), "sync i při návratu online");

  const changelog = read("src/data/changelog.ts");
  assert.ok(changelog.includes("Automatický bezplatný klíč instalace"));
});

test("SK fráze nových textů", () => {
  assert.equal(
    translateSk("Automatický bezplatný klíč této instalace"),
    "Automatický bezplatný kľúč tejto inštalácie",
  );
  assert.equal(translateSk("Vypnout a smazat klíč"), "Vypnúť a zmazať kľúč");
  assert.equal(translateSk("Neuvedeno"), "Neuvedené");
  assert.ok(translateSk("Otevřít administraci Synthesis Control").includes("Synthesis Control"));
  const changelogSk = translateSk(
    "Automatický bezplatný klíč instalace: při prvním spojení se serverem si aplikace sama zdarma aktivuje pseudonymní klíč edice COMMUNITY pro službu Synthesis Control, která spravuje přepínače funkcí všech aplikací Synthesis. Server dostane jen náhodné číslo instalace a verzi aplikace — žádné údaje dítěte ani polohu; země se posílá jen tehdy, když ji rodič výslovně zvolí na stránce Licence, kde jde klíč i vypnout a smazat v zařízení i na serveru. Bez spojení aplikace funguje dál jako dosud a základní funkce klíč nikdy neblokuje",
  );
  assert.ok(changelogSk.startsWith("Automatický bezplatný kľúč inštalácie:"));
  assert.ok(!changelogSk.includes("žádné údaje dítěte"));
});
