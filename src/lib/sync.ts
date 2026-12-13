/**
 * Synchronizace dat mezi zařízeními (1.18.22) — klient.
 *
 * Lokální data jsou primární: aplikace funguje plně offline a bez
 * účtu. Synchronizace je opt-in pro přihlášeného rodiče s vlastním
 * souhlasem sync_storage (odděleným od server_ai). Synchronizují se
 * profily vč. krizové karty, pokrok, odznaky, vlastní situace a
 * nastavení bez citlivých klíčů. Nikdy AI klíče, rodičovský PIN,
 * session ani aktivní profil (volba zařízení).
 *
 * Dokumentový model: pět dokumentů (profiles / progress / badges /
 * custom_scenarios / settings), každý s verzí na serveru. Konflikt
 * 409 se řeší slučováním na klientu: pokrok a odznaky bez ztráty
 * (max / sjednocení), profily a situace po záznamech podle
 * updatedAt s tombstony, nastavení poslední zápis. Uživatel konflikt
 * nikdy neřeší ručně; jen při prvním zapnutí volí sloučit / server /
 * zařízení (výchozí sloučit).
 *
 * ID záznamů: SYN-SAM-<TYP>-<uuid> (lib/ids). Staré id (p1,
 * custom_<čas>) se při migraci přemapují a odkazy v pokroku,
 * odznacích a aktivním profilu se přepíšou. ID se nerecyklují.
 */

import { isSynthesisId, newSynthesisId } from "./ids";
import { loadBadgesByProfile, saveBadgesByProfile, type BadgeId } from "./badges";
import {
  loadCustomScenarios,
  saveCustomScenarios,
  saveSettings,
  DEFAULT_SETTINGS,
} from "./storage";
import {
  loadProfilesAndSettings,
  loadProgressByProfile,
  profileToSettings,
  saveProfiles,
  saveProgressByProfile,
} from "./profiles";
import { getSessionToken } from "./serverAi";
import { validateProfile, validateProgress, validateSettings } from "./storageValidator";
import { validateScenario } from "./scenarioValidator";
import type { ChildProfile, Progress, Scenario, Settings } from "../types";

export const SYNC_STATE_KEY = "mz_sync_state";
export const SYNC_DIRTY_EVENT = "mz-sync-dirty";
export const SYNC_APPLIED_EVENT = "mz-sync-applied";
export const SYNC_CONSENT_VERSION = "sync-souhlas-1.18.22";

export type SyncDocKey =
  | "profiles"
  | "progress"
  | "badges"
  | "custom_scenarios"
  | "settings";

export const SYNC_DOC_KEYS: SyncDocKey[] = [
  "profiles",
  "progress",
  "badges",
  "custom_scenarios",
  "settings",
];

export type SyncRecord<T> = T & { updatedAt?: string; deletedAt?: string };

export interface SyncDocuments {
  profiles: { records: SyncRecord<ChildProfile>[] };
  progress: { byProfile: Record<string, Progress> };
  badges: { byProfile: Record<string, BadgeId[]> };
  custom_scenarios: { records: SyncRecord<Scenario>[] };
  settings: Record<string, unknown>;
}

export interface SyncState {
  deviceId: string;
  enabled: boolean;
  accountEmail: string | null;
  versions: Partial<Record<SyncDocKey, number>>;
  dirty: SyncDocKey[];
  lastSyncAt: string | null;
  lastError: string | null;
  tombstones: {
    profiles: SyncRecord<ChildProfile>[];
    custom_scenarios: SyncRecord<Scenario>[];
  };
  settingsUpdatedAt: string | null;
}

function nowIso(): string {
  return new Date().toISOString();
}

export function loadSyncState(): SyncState {
  const fallback: SyncState = {
    deviceId: newSynthesisId("DEVICE"),
    enabled: false,
    accountEmail: null,
    versions: {},
    dirty: [],
    lastSyncAt: null,
    lastError: null,
    tombstones: { profiles: [], custom_scenarios: [] },
    settingsUpdatedAt: null,
  };
  try {
    const raw = localStorage.getItem(SYNC_STATE_KEY);
    if (!raw) {
      localStorage.setItem(SYNC_STATE_KEY, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<SyncState>;
    return {
      ...fallback,
      ...parsed,
      deviceId: isSynthesisId(parsed.deviceId, "DEVICE")
        ? parsed.deviceId
        : fallback.deviceId,
      versions: parsed.versions ?? {},
      dirty: Array.isArray(parsed.dirty) ? parsed.dirty : [],
      tombstones: {
        profiles: parsed.tombstones?.profiles ?? [],
        custom_scenarios: parsed.tombstones?.custom_scenarios ?? [],
      },
    };
  } catch {
    return fallback;
  }
}

export function saveSyncState(state: SyncState): void {
  try {
    localStorage.setItem(SYNC_STATE_KEY, JSON.stringify(state));
  } catch {
    // Úložiště nedostupné — synchronizace se příště zkusí znovu.
  }
}

/** Označí dokument jako změněný (offline fronta) a probudí engine. */
export function markSyncDirty(doc: SyncDocKey): void {
  try {
    const state = loadSyncState();
    if (!state.dirty.includes(doc)) {
      state.dirty = [...state.dirty, doc];
      saveSyncState(state);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(SYNC_DIRTY_EVENT, { detail: doc }));
    }
  } catch {
    // Bez úložiště není co řadit do fronty.
  }
}

/** Tombstone smazaného záznamu — stejné ID, nikdy se nerecykluje. */
export function markRecordDeleted(
  doc: "profiles" | "custom_scenarios",
  record: ChildProfile | Scenario,
): void {
  const state = loadSyncState();
  const tombstone = { ...record, updatedAt: nowIso(), deletedAt: nowIso() };
  const list = state.tombstones[doc].filter((r) => r.id !== record.id);
  (state.tombstones[doc] as unknown[]).length = 0;
  (state.tombstones[doc] as unknown[]).push(...list, tombstone);
  saveSyncState(state);
  markSyncDirty(doc);
}

/**
 * Migrace starých ID na SYN-SAM-… bez ztráty odkazů: profily
 * (aktivní, pokrok, odznaky) i vlastní situace (pokrok). Mapa se
 * použije jednou a uloží se výsledek; opakované volání nic nemění.
 */
export function migrateLocalIds(): { profiles: number; scenarios: number } {
  let migratedProfiles = 0;
  let migratedScenarios = 0;
  try {
    const { profiles } = loadProfilesAndSettings();
    const idMap = new Map<string, string>();
    const nextProfiles = profiles.profiles.map((p) => {
      if (isSynthesisId(p.id, "PROFILE")) return p;
      const next = newSynthesisId("PROFILE");
      idMap.set(p.id, next);
      migratedProfiles += 1;
      return { ...p, id: next, updatedAt: p.updatedAt ?? nowIso() };
    });
    if (migratedProfiles > 0) {
      saveProfiles({
        profiles: nextProfiles,
        activeId: idMap.get(profiles.activeId) ?? profiles.activeId,
      });
      const remap = <T,>(map: Record<string, T>): Record<string, T> => {
        const out: Record<string, T> = {};
        for (const [id, value] of Object.entries(map)) out[idMap.get(id) ?? id] = value;
        return out;
      };
      // Surové čtení: validace by pokrok vlastní situace se starým
      // id zahodila dřív, než ho stihneme přemapovat.
      const rawProgress = JSON.parse(
        localStorage.getItem("mz_progress_profiles") ?? "{}",
      ) as Record<string, Progress>;
      saveProgressByProfile(remap(rawProgress));
      const rawBadges = JSON.parse(
        localStorage.getItem("mz_badges_profiles") ?? "{}",
      ) as Record<string, BadgeId[]>;
      saveBadgesByProfile(remap(rawBadges));
    }
    const custom = loadCustomScenarios();
    const scenarioMap = new Map<string, string>();
    const nextCustom = custom.map((s) => {
      if (isSynthesisId(s.id, "SCENARIO")) return s;
      const next = newSynthesisId("SCENARIO");
      scenarioMap.set(s.id, next);
      migratedScenarios += 1;
      return { ...s, id: next, updatedAt: s.updatedAt ?? nowIso() };
    });
    if (migratedScenarios > 0) {
      saveCustomScenarios(nextCustom);
      const progress = JSON.parse(
        localStorage.getItem("mz_progress_profiles") ?? "{}",
      ) as Record<string, Progress>;
      for (const [profileId, byScenario] of Object.entries(progress)) {
        const out: Progress = {};
        for (const [id, value] of Object.entries(byScenario)) {
          out[scenarioMap.get(id) ?? id] = value;
        }
        progress[profileId] = out;
      }
      saveProgressByProfile(progress);
    }
  } catch {
    // Migrace je best-effort; stará data zůstávají použitelná lokálně.
  }
  return { profiles: migratedProfiles, scenarios: migratedScenarios };
}

/** Nastavení bez citlivých klíčů a bez údajů profilu (ty patří profilům). */
export function sanitizeSettingsForSync(settings: Settings): Record<string, unknown> {
  const ai = settings.ai;
  return {
    language: settings.language ?? "cs",
    voice: settings.voice,
    tts: settings.tts,
    calmMode: settings.calmMode,
    rescueButton: settings.rescueButton,
    sttEnabled: settings.sttEnabled,
    pictograms: settings.pictograms,
    statsEnabled: settings.statsEnabled,
    topics: settings.topics ?? {},
    musicEnabled: settings.musicEnabled ?? false,
    musicTrack: settings.musicTrack ?? "dream",
    musicVolume: settings.musicVolume ?? 0.25,
    autoUpdate: settings.autoUpdate ?? true,
    christmasTheme: settings.christmasTheme,
    ai: {
      provider: ai.provider,
      enabled: ai.enabled,
      model: ai.model,
      groqModel: ai.groqModel,
      openRouterModel: ai.openRouterModel,
      cloudflareModel: ai.cloudflareModel,
      zaiModel: ai.zaiModel,
      sambanovaModel: ai.sambanovaModel,
      nvidiaModel: ai.nvidiaModel,
      cohereModel: ai.cohereModel,
      ovhModel: ai.ovhModel,
      customModel: ai.customModel,
      trainingAckProviders: ai.trainingAckProviders ?? [],
      serverMode: ai.serverMode ?? false,
      serverProvider: ai.serverProvider ?? "groq",
      apiBase: ai.apiBase ?? "",
    },
  };
}

/** Dokumenty z lokálních dat (vč. tombstonů) připravené k odeslání. */
export function buildLocalDocuments(): SyncDocuments {
  const state = loadSyncState();
  const { profiles, settings } = loadProfilesAndSettings();
  const profileRecords = new Map<string, SyncRecord<ChildProfile>>();
  for (const t of state.tombstones.profiles) profileRecords.set(t.id, t);
  for (const p of profiles.profiles) {
    profileRecords.set(p.id, { ...p, updatedAt: p.updatedAt ?? nowIso() });
  }
  const scenarioRecords = new Map<string, SyncRecord<Scenario>>();
  for (const t of state.tombstones.custom_scenarios) scenarioRecords.set(t.id, t);
  for (const s of loadCustomScenarios()) {
    scenarioRecords.set(s.id, { ...s, updatedAt: s.updatedAt ?? nowIso() });
  }
  return {
    profiles: { records: [...profileRecords.values()] },
    progress: { byProfile: loadProgressByProfile() },
    badges: { byProfile: loadBadgesByProfile() },
    custom_scenarios: { records: [...scenarioRecords.values()] },
    settings: {
      ...sanitizeSettingsForSync(settings),
      updatedAt: state.settingsUpdatedAt ?? nowIso(),
    },
  };
}

function recordTime(r: { updatedAt?: string; deletedAt?: string }): number {
  const t = Date.parse(r.deletedAt ?? r.updatedAt ?? "");
  return Number.isNaN(t) ? 0 : t;
}

/** Slučování po záznamech: novější updatedAt vyhrává, tombstone maže. */
export function mergeRecords<T extends { id: string; updatedAt?: string; deletedAt?: string }>(
  local: T[],
  remote: T[],
): T[] {
  const byId = new Map<string, T>();
  for (const r of [...remote, ...local]) {
    const prev = byId.get(r.id);
    if (!prev || recordTime(r) >= recordTime(prev)) byId.set(r.id, r);
  }
  return [...byId.values()];
}

/** Pokrok bez ztráty: hvězdy, počty i dovednosti = max. */
export function mergeProgress(
  local: Record<string, Progress>,
  remote: Record<string, Progress>,
): Record<string, Progress> {
  const out: Record<string, Progress> = {};
  for (const profileId of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    const merged: Progress = {};
    const scenarioIds = new Set([
      ...Object.keys(remote[profileId] ?? {}),
      ...Object.keys(local[profileId] ?? {}),
    ]);
    for (const id of scenarioIds) {
      const a = local[profileId]?.[id];
      const b = remote[profileId]?.[id];
      const skills: Record<string, number> = {};
      for (const skill of new Set([
        ...Object.keys(a?.skills ?? {}),
        ...Object.keys(b?.skills ?? {}),
      ])) {
        skills[skill] = Math.max(
          (a?.skills as Record<string, number> | undefined)?.[skill] ?? 0,
          (b?.skills as Record<string, number> | undefined)?.[skill] ?? 0,
        );
      }
      merged[id] = {
        stars: Math.max(a?.stars ?? 0, b?.stars ?? 0),
        count: Math.max(a?.count ?? 0, b?.count ?? 0),
        skills: skills as Progress[string]["skills"],
      };
    }
    out[profileId] = merged;
  }
  return out;
}

/** Odznaky bez ztráty: sjednocení množin. */
export function mergeBadges(
  local: Record<string, BadgeId[]>,
  remote: Record<string, BadgeId[]>,
): Record<string, BadgeId[]> {
  const out: Record<string, BadgeId[]> = {};
  for (const id of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    out[id] = [...new Set([...(remote[id] ?? []), ...(local[id] ?? [])])];
  }
  return out;
}

/** Sloučení dvou sad dokumentů (lokální + serverové). */
export function mergeDocuments(
  local: SyncDocuments,
  remote: Partial<SyncDocuments>,
): SyncDocuments {
  const localSettingsTime = Date.parse(String(local.settings.updatedAt ?? "")) || 0;
  const remoteSettingsTime =
    Date.parse(String(remote.settings?.updatedAt ?? "")) || 0;
  return {
    profiles: {
      records: mergeRecords(local.profiles.records, remote.profiles?.records ?? []),
    },
    progress: {
      byProfile: mergeProgress(local.progress.byProfile, remote.progress?.byProfile ?? {}),
    },
    badges: {
      byProfile: mergeBadges(local.badges.byProfile, remote.badges?.byProfile ?? {}),
    },
    custom_scenarios: {
      records: mergeRecords(
        local.custom_scenarios.records,
        remote.custom_scenarios?.records ?? [],
      ),
    },
    settings:
      remote.settings && remoteSettingsTime > localSettingsTime
        ? remote.settings
        : local.settings,
  };
}

/**
 * Zapíše dokumenty do lokálních dat. Aktivní profil, AI klíče a
 * ostatní citlivé lokální nastavení zůstávají z tohoto zařízení.
 * Tombstony se uloží do sync stavu, živé záznamy do dat aplikace.
 */
export function applyDocuments(docs: SyncDocuments): void {
  const state = loadSyncState();
  const { profiles: current, settings: currentSettings } = loadProfilesAndSettings();
  const liveProfiles = docs.profiles.records
    .filter((r) => !r.deletedAt)
    .map((r) => validateProfile(r));
  const profiles = liveProfiles.length > 0 ? liveProfiles : current.profiles;
  const activeId = profiles.some((p) => p.id === current.activeId)
    ? current.activeId
    : profiles[0].id;
  saveProfiles({ profiles, activeId });
  state.tombstones.profiles = docs.profiles.records.filter((r) => r.deletedAt);

  const liveScenarios = docs.custom_scenarios.records
    .filter((r) => !r.deletedAt && validateScenario(r).length === 0)
    .map((r) => ({ ...r, custom: true }));
  saveCustomScenarios(liveScenarios);
  state.tombstones.custom_scenarios = docs.custom_scenarios.records.filter(
    (r) => r.deletedAt,
  );

  const knownIds = [
    ...Object.keys(docs.progress.byProfile).flatMap((pid) =>
      Object.keys(docs.progress.byProfile[pid] ?? {}),
    ),
  ];
  const progress: Record<string, Progress> = {};
  for (const [pid, byScenario] of Object.entries(docs.progress.byProfile)) {
    progress[pid] = validateProgress(byScenario, [
      ...knownIds,
      ...liveScenarios.map((s) => s.id),
      // Vestavěná id validace zná přes knownProgressIds v loadProgress;
      // tady povolíme vše, co přišlo z vlastního účtu rodiče, po
      // oříznutí na rozumný tvar validateProgress.
      ...Object.keys(byScenario ?? {}),
    ]);
  }
  saveProgressByProfile(progress);
  saveBadgesByProfile(docs.badges.byProfile);

  // Nastavení: synchronizované hodnoty + lokální citlivé klíče a
  // údaje aktivního profilu z tohoto zařízení.
  const mergedSettings = validateSettings(
    {
      ...currentSettings,
      ...docs.settings,
      ai: {
        ...currentSettings.ai,
        ...((docs.settings.ai as Record<string, unknown> | undefined) ?? {}),
        // Citlivé klíče vždy jen z tohoto zařízení.
        apiKey: currentSettings.ai.apiKey,
        groqApiKey: currentSettings.ai.groqApiKey,
        openRouterApiKey: currentSettings.ai.openRouterApiKey,
        cloudflareAccountId: currentSettings.ai.cloudflareAccountId,
        cloudflareApiKey: currentSettings.ai.cloudflareApiKey,
        zaiApiKey: currentSettings.ai.zaiApiKey,
        sambanovaApiKey: currentSettings.ai.sambanovaApiKey,
        nvidiaApiKey: currentSettings.ai.nvidiaApiKey,
        cohereApiKey: currentSettings.ai.cohereApiKey,
        ovhApiKey: currentSettings.ai.ovhApiKey,
        customBaseUrl: currentSettings.ai.customBaseUrl,
        customApiKey: currentSettings.ai.customApiKey,
        serverConsent: currentSettings.ai.serverConsent,
        chatgptConnected: currentSettings.ai.chatgptConnected,
        accountEmailVerified: currentSettings.ai.accountEmailVerified,
      },
    },
    DEFAULT_SETTINGS,
  );
  const active = profiles.find((p) => p.id === activeId) ?? profiles[0];
  saveSettings(profileToSettings(active, mergedSettings));
  if (typeof docs.settings.updatedAt === "string") {
    state.settingsUpdatedAt = docs.settings.updatedAt;
  }
  saveSyncState(state);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SYNC_APPLIED_EVENT));
  }
}

interface SyncApiResult<T> {
  status: number;
  data: T;
}

async function syncFetch<T>(
  apiBase: string,
  path: string,
  init: RequestInit = {},
): Promise<SyncApiResult<T>> {
  const token = getSessionToken();
  const res = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  const data = (await res.json().catch(() => ({ ok: false }))) as T;
  return { status: res.status, data };
}

export interface SyncManifestEntry {
  docKey: SyncDocKey;
  docId: string;
  version: number;
  updatedAt: string;
  updatedBy: string | null;
}

export async function fetchSyncManifest(
  apiBase: string,
): Promise<SyncManifestEntry[]> {
  const { status, data } = await syncFetch<{
    ok: boolean;
    documents?: SyncManifestEntry[];
    error?: string;
  }>(apiBase, "/api/sync");
  if (status !== 200 || !data.ok) {
    throw new Error(data.error ?? "Synchronizaci se nepodařilo načíst.");
  }
  return data.documents ?? [];
}

export type InitialSyncMode = "merge" | "server" | "device";

/**
 * Jedna synchronizace: stáhne novější dokumenty, sloučí a nahraje
 * lokální změny. Offline selhání nechá dokumenty ve frontě (dirty)
 * a nikdy neblokuje trénink. Vrací stav pro UI rodiče.
 */
export async function syncNow(
  apiBase: string,
  mode: InitialSyncMode = "merge",
): Promise<SyncState> {
  const state = loadSyncState();
  if (!getSessionToken()) {
    state.lastError = "Nejste přihlášeni.";
    saveSyncState(state);
    return state;
  }
  try {
    migrateLocalIds();
    const manifest = await fetchSyncManifest(apiBase);
    const remote: Partial<SyncDocuments> = {};
    const remoteVersions: Partial<Record<SyncDocKey, number>> = {};
    for (const entry of manifest) {
      remoteVersions[entry.docKey] = entry.version;
      if (mode !== "device" && (state.versions[entry.docKey] ?? 0) !== entry.version) {
        const { status, data } = await syncFetch<{
          ok: boolean;
          payload?: unknown;
          version?: number;
        }>(apiBase, `/api/sync/${entry.docKey}`);
        if (status === 200 && data.ok && data.payload) {
          (remote as Record<string, unknown>)[entry.docKey] = data.payload;
        }
      }
    }
    const local = buildLocalDocuments();
    const merged =
      mode === "server" && Object.keys(remote).length > 0
        ? mergeDocuments(
            {
              profiles: remote.profiles ?? local.profiles,
              progress: remote.progress ?? local.progress,
              badges: remote.badges ?? local.badges,
              custom_scenarios: remote.custom_scenarios ?? local.custom_scenarios,
              settings: remote.settings ?? local.settings,
            },
            {},
          )
        : mode === "device"
          ? local
          : mergeDocuments(local, remote);
    applyDocuments(merged);

    for (const docKey of SYNC_DOC_KEYS) {
      const payload = merged[docKey];
      const baseVersion = remoteVersions[docKey] ?? 0;
      const unchanged =
        mode === "merge" &&
        remote[docKey] !== undefined &&
        JSON.stringify(remote[docKey]) === JSON.stringify(payload);
      if (unchanged) {
        state.versions[docKey] = baseVersion;
        continue;
      }
      let attempt = await syncFetch<{
        ok: boolean;
        version?: number;
        current?: { version: number; payload: unknown };
        error?: string;
      }>(apiBase, `/api/sync/${docKey}`, {
        method: "PUT",
        body: JSON.stringify({ payload, baseVersion, deviceId: state.deviceId }),
      });
      if (attempt.status === 409 && attempt.data.current) {
        // Konflikt: stáhnout serverovou verzi, sloučit, nahrát znovu.
        const remoteDoc = {
          [docKey]: attempt.data.current.payload,
        } as Partial<SyncDocuments>;
        const remerged = mergeDocuments(merged, remoteDoc);
        applyDocuments(remerged);
        attempt = await syncFetch(apiBase, `/api/sync/${docKey}`, {
          method: "PUT",
          body: JSON.stringify({
            payload: remerged[docKey],
            baseVersion: attempt.data.current.version,
            deviceId: state.deviceId,
          }),
        });
      }
      if (attempt.status !== 200 || !attempt.data.ok) {
        throw new Error(attempt.data.error ?? "Synchronizace se nezdařila.");
      }
      state.versions[docKey] = attempt.data.version ?? baseVersion + 1;
    }
    state.dirty = [];
    state.lastSyncAt = nowIso();
    state.lastError = null;
  } catch (e) {
    state.lastError =
      e instanceof Error ? e.message : "Synchronizace čeká na připojení.";
    // Dokumenty zůstávají ve frontě pro další pokus.
    if (state.dirty.length === 0) state.dirty = [...SYNC_DOC_KEYS];
  }
  saveSyncState(state);
  return state;
}

let syncTimer: number | undefined;
let syncRunning = false;

/**
 * Automatická synchronizace na pozadí: při startu, návratu online,
 * návratu do popředí, po změně dat (debounce) a každých 15 minut.
 * Běží jen když je zapnutá a rodič je přihlášený.
 */
export function initAutoSync(apiBase: string): () => void {
  const run = () => {
    const state = loadSyncState();
    if (!state.enabled || !getSessionToken() || syncRunning) return;
    syncRunning = true;
    void syncNow(apiBase).finally(() => {
      syncRunning = false;
    });
  };
  const debounced = () => {
    window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(run, 5000);
  };
  const onVisible = () => {
    if (document.visibilityState === "visible") run();
  };
  window.addEventListener("online", run);
  window.addEventListener(SYNC_DIRTY_EVENT, debounced);
  document.addEventListener("visibilitychange", onVisible);
  const interval = window.setInterval(run, 15 * 60 * 1000);
  run();
  return () => {
    window.removeEventListener("online", run);
    window.removeEventListener(SYNC_DIRTY_EVENT, debounced);
    document.removeEventListener("visibilitychange", onVisible);
    window.clearInterval(interval);
    window.clearTimeout(syncTimer);
  };
}

/** Export synchronizovaných dat rodiči (právo na přenositelnost). */
export async function exportSyncData(apiBase: string): Promise<unknown> {
  const { status, data } = await syncFetch<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/sync/export",
  );
  if (status !== 200 || !data.ok) {
    throw new Error(data.error ?? "Export se nezdařil.");
  }
  return data;
}
