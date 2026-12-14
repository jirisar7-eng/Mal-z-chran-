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
import {
  BADGE_IDS,
  loadBadgesByProfile,
  saveBadgesByProfile,
  type BadgeId,
} from "./badges";
import {
  loadCustomScenarios,
  numberName,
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
import {
  validateBadgesByProfile,
  validateProfile,
  validateProgress,
  validateSettings,
} from "./storageValidator";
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

/**
 * Shape-first guardy a limity (P2-02): dokumenty ze serveru i
 * lokální sync stav mohou být libovolně poškozené. Každá funkce
 * níže ověří tvar, drží stropy a izoluje poškozené záznamy —
 * jeden vadný záznam nesmí shodit synchronizaci ostatních.
 */
const MAX_SYNC_RECORDS = 512;
const MAX_SYNC_PROFILES = 128;
const MAX_SYNC_ID = 200;
const MAX_SYNC_COUNT = 10_000_000;

type RecordLike = Record<string, unknown>;

function isRecord(value: unknown): value is RecordLike {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function get(obj: RecordLike, key: string): unknown {
  try {
    return obj[key];
  } catch {
    return undefined;
  }
}

function isId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= MAX_SYNC_ID;
}

/** Pole záznamů s platným id, do stropu; ostatní se přeskočí. */
function recordList<T extends { id: string }>(value: unknown): T[] {
  if (!Array.isArray(value)) return [];
  const out: T[] = [];
  for (const record of value.slice(0, MAX_SYNC_RECORDS)) {
    try {
      if (isRecord(record) && isId(get(record, "id"))) out.push(record as T);
    } catch {
      // Poškozený záznam se přeskočí.
    }
  }
  return out;
}

/** Objekt mapy (byProfile apod.) jako bezpečné položky do stropu. */
function mapEntries(value: unknown, max = MAX_SYNC_PROFILES): [string, unknown][] {
  if (!isRecord(value)) return [];
  const out: [string, unknown][] = [];
  try {
    for (const key of Object.keys(value)) {
      if (out.length >= max) break;
      if (!isId(key)) continue;
      try {
        out.push([key, value[key]]);
      } catch {
        // Poškozená položka se přeskočí.
      }
    }
  } catch {
    return out;
  }
  return out;
}

function safeCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(MAX_SYNC_COUNT, Math.max(0, Math.floor(value)))
    : 0;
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
    const parsedRaw = JSON.parse(raw) as unknown;
    if (!isRecord(parsedRaw)) return fallback;
    const parsed = parsedRaw as Partial<SyncState>;
    const versions: Partial<Record<SyncDocKey, number>> = {};
    for (const [key, value] of mapEntries(parsed.versions, SYNC_DOC_KEYS.length)) {
      if (
        (SYNC_DOC_KEYS as string[]).includes(key) &&
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0
      ) {
        versions[key as SyncDocKey] = Math.floor(value);
      }
    }
    const tombstonesRaw = isRecord(parsed.tombstones) ? parsed.tombstones : {};
    return {
      deviceId: isSynthesisId(parsed.deviceId, "DEVICE")
        ? parsed.deviceId
        : fallback.deviceId,
      enabled: parsed.enabled === true,
      accountEmail:
        typeof parsed.accountEmail === "string"
          ? parsed.accountEmail.slice(0, 320)
          : null,
      versions,
      dirty: Array.isArray(parsed.dirty)
        ? parsed.dirty.filter(
            (d): d is SyncDocKey =>
              typeof d === "string" && (SYNC_DOC_KEYS as string[]).includes(d),
          )
        : [],
      lastSyncAt:
        typeof parsed.lastSyncAt === "string" ? parsed.lastSyncAt.slice(0, 64) : null,
      lastError:
        typeof parsed.lastError === "string" ? parsed.lastError.slice(0, 500) : null,
      tombstones: {
        profiles: recordList(get(tombstonesRaw, "profiles")),
        custom_scenarios: recordList(get(tombstonesRaw, "custom_scenarios")),
      },
      settingsUpdatedAt:
        typeof parsed.settingsUpdatedAt === "string"
          ? parsed.settingsUpdatedAt.slice(0, 64)
          : null,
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
  if (!isRecord(record) || !isId(record.id)) return;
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
      const rawProgressParsed = JSON.parse(
        localStorage.getItem("mz_progress_profiles") ?? "{}",
      ) as unknown;
      const rawProgress = (
        isRecord(rawProgressParsed) ? rawProgressParsed : {}
      ) as Record<string, Progress>;
      saveProgressByProfile(remap(rawProgress));
      const rawBadgesParsed = JSON.parse(
        localStorage.getItem("mz_badges_profiles") ?? "{}",
      ) as unknown;
      const rawBadges = (
        isRecord(rawBadgesParsed) ? rawBadgesParsed : {}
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
      const progressParsed = JSON.parse(
        localStorage.getItem("mz_progress_profiles") ?? "{}",
      ) as unknown;
      const progress = (
        isRecord(progressParsed) ? progressParsed : {}
      ) as Record<string, Progress>;
      for (const [profileId, byScenario] of mapEntries(progress)) {
        if (!isRecord(byScenario)) continue;
        const out: Progress = {};
        for (const [id, value] of mapEntries(byScenario, MAX_SYNC_RECORDS)) {
          out[scenarioMap.get(id) ?? id] = value as Progress[string];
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
  const safeSettings = (isRecord(settings) ? settings : DEFAULT_SETTINGS) as Settings;
  settings = safeSettings;
  const ai = (isRecord(settings.ai) ? settings.ai : DEFAULT_SETTINGS.ai) as Settings["ai"];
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
  const stamp =
    typeof r.deletedAt === "string"
      ? r.deletedAt
      : typeof r.updatedAt === "string"
        ? r.updatedAt
        : "";
  const t = Date.parse(stamp.slice(0, 64));
  return Number.isNaN(t) ? 0 : t;
}

/** Slučování po záznamech: novější updatedAt vyhrává, tombstone maže. */
export function mergeRecords<T extends { id: string; updatedAt?: string; deletedAt?: string }>(
  local: T[],
  remote: T[],
): T[] {
  const byId = new Map<string, T>();
  for (const r of [...recordList<T>(remote), ...recordList<T>(local)]) {
    try {
      const prev = byId.get(r.id);
      if (!prev || recordTime(r) >= recordTime(prev)) byId.set(r.id, r);
    } catch {
      // Poškozený záznam se přeskočí, ostatní se sloučí.
    }
  }
  return [...byId.values()];
}

/** Pokrok bez ztráty: hvězdy, počty i dovednosti = max. */
export function mergeProgress(
  local: Record<string, Progress>,
  remote: Record<string, Progress>,
): Record<string, Progress> {
  const localMap = new Map(mapEntries(local));
  const remoteMap = new Map(mapEntries(remote));
  const out: Record<string, Progress> = {};
  for (const profileId of new Set([...remoteMap.keys(), ...localMap.keys()])) {
    const localByScenario = new Map(
      mapEntries(localMap.get(profileId), MAX_SYNC_RECORDS),
    );
    const remoteByScenario = new Map(
      mapEntries(remoteMap.get(profileId), MAX_SYNC_RECORDS),
    );
    const merged: Progress = {};
    for (const id of new Set([
      ...remoteByScenario.keys(),
      ...localByScenario.keys(),
    ])) {
      try {
        const a = localByScenario.get(id);
        const b = remoteByScenario.get(id);
        const aRec = isRecord(a) ? a : {};
        const bRec = isRecord(b) ? b : {};
        const aSkills = new Map(mapEntries(get(aRec, "skills"), 64));
        const bSkills = new Map(mapEntries(get(bRec, "skills"), 64));
        const skills: Record<string, number> = {};
        for (const skill of new Set([...aSkills.keys(), ...bSkills.keys()])) {
          skills[skill] = Math.max(
            safeCount(aSkills.get(skill)),
            safeCount(bSkills.get(skill)),
          );
        }
        merged[id] = {
          stars: Math.min(
            3,
            Math.max(safeCount(get(aRec, "stars")), safeCount(get(bRec, "stars"))),
          ),
          count: Math.max(
            safeCount(get(aRec, "count")),
            safeCount(get(bRec, "count")),
          ),
          skills: skills as Progress[string]["skills"],
        };
      } catch {
        // Poškozený záznam pokroku se přeskočí.
      }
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
  const localMap = new Map(mapEntries(local));
  const remoteMap = new Map(mapEntries(remote));
  const badgeList = (value: unknown): BadgeId[] =>
    Array.isArray(value)
      ? (value
          .slice(0, MAX_SYNC_RECORDS)
          .filter(
            (b): b is BadgeId =>
              typeof b === "string" && (BADGE_IDS as string[]).includes(b),
          ) as BadgeId[])
      : [];
  const out: Record<string, BadgeId[]> = {};
  for (const id of new Set([...remoteMap.keys(), ...localMap.keys()])) {
    out[id] = [
      ...new Set([...badgeList(remoteMap.get(id)), ...badgeList(localMap.get(id))]),
    ];
  }
  return out;
}

/** Bezpečné vytažení části dokumentu (tvaru ze serveru se nevěří). */
function docPart(docs: unknown, key: SyncDocKey): RecordLike {
  if (!isRecord(docs)) return {};
  const part = get(docs, key);
  return isRecord(part) ? part : {};
}

function settingsTime(settings: RecordLike): number {
  const stamp = get(settings, "updatedAt");
  const t = typeof stamp === "string" ? Date.parse(stamp.slice(0, 64)) : NaN;
  return Number.isNaN(t) ? 0 : t;
}

/** Sloučení dvou sad dokumentů (lokální + serverové). */
export function mergeDocuments(
  local: SyncDocuments,
  remote: Partial<SyncDocuments>,
): SyncDocuments {
  const localSettings = docPart(local, "settings");
  const remoteSettings = docPart(remote, "settings");
  const useRemoteSettings =
    Object.keys(remoteSettings).length > 0 &&
    settingsTime(remoteSettings) > settingsTime(localSettings);
  return {
    profiles: {
      records: mergeRecords(
        recordList(get(docPart(local, "profiles"), "records")),
        recordList(get(docPart(remote, "profiles"), "records")),
      ),
    },
    progress: {
      byProfile: mergeProgress(
        (get(docPart(local, "progress"), "byProfile") ?? {}) as Record<
          string,
          Progress
        >,
        (get(docPart(remote, "progress"), "byProfile") ?? {}) as Record<
          string,
          Progress
        >,
      ),
    },
    badges: {
      byProfile: mergeBadges(
        (get(docPart(local, "badges"), "byProfile") ?? {}) as Record<
          string,
          BadgeId[]
        >,
        (get(docPart(remote, "badges"), "byProfile") ?? {}) as Record<
          string,
          BadgeId[]
        >,
      ),
    },
    custom_scenarios: {
      records: mergeRecords(
        recordList(get(docPart(local, "custom_scenarios"), "records")),
        recordList(get(docPart(remote, "custom_scenarios"), "records")),
      ),
    },
    settings: useRemoteSettings ? remoteSettings : localSettings,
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
  // Shape-first + izolace per záznam (P2-02): dokumenty mohou být
  // poškozené, jeden vadný záznam nesmí shodit zbytek.
  const profileRecords = recordList<SyncRecord<ChildProfile>>(
    get(docPart(docs, "profiles"), "records"),
  );
  const liveProfiles: ChildProfile[] = [];
  for (const record of profileRecords) {
    if (record.deletedAt) continue;
    try {
      liveProfiles.push(validateProfile(record));
    } catch {
      // Poškozený profil se přeskočí.
    }
  }
  const profiles = liveProfiles.length > 0 ? liveProfiles : current.profiles;
  const activeId = profiles.some((p) => p.id === current.activeId)
    ? current.activeId
    : profiles[0].id;
  saveProfiles({ profiles, activeId });
  state.tombstones.profiles = profileRecords.filter((r) => r.deletedAt);

  const scenarioRecords = recordList<SyncRecord<Scenario>>(
    get(docPart(docs, "custom_scenarios"), "records"),
  );
  const liveScenarios: Scenario[] = [];
  for (const record of scenarioRecords) {
    if (record.deletedAt) continue;
    try {
      if (validateScenario(record).length === 0) {
        // numberName se normalizuje z čísla (P2-01).
        liveScenarios.push({
          ...record,
          custom: true,
          numberName: numberName(record.number),
        });
      }
    } catch {
      // Poškozená situace se přeskočí.
    }
  }
  saveCustomScenarios(liveScenarios);
  state.tombstones.custom_scenarios = scenarioRecords.filter((r) => r.deletedAt);

  const progress: Record<string, Progress> = {};
  for (const [pid, byScenario] of mapEntries(
    get(docPart(docs, "progress"), "byProfile"),
  )) {
    try {
      progress[pid] = validateProgress(byScenario, [
        ...liveScenarios.map((s) => s.id),
        // Vestavěná id validace zná sama; tady navíc povolíme id,
        // která přišla z vlastního účtu rodiče, po oříznutí na
        // rozumný tvar validateProgress.
        ...(isRecord(byScenario)
          ? Object.keys(byScenario).slice(0, MAX_SYNC_RECORDS)
          : []),
      ]);
    } catch {
      // Poškozený pokrok jednoho profilu nesmí shodit ostatní.
    }
  }
  saveProgressByProfile(progress);
  saveBadgesByProfile(
    validateBadgesByProfile(get(docPart(docs, "badges"), "byProfile"), BADGE_IDS),
  );
  const docsSettings = docPart(docs, "settings");

  // Nastavení: synchronizované hodnoty + lokální citlivé klíče a
  // údaje aktivního profilu z tohoto zařízení.
  const mergedSettings = validateSettings(
    {
      ...currentSettings,
      ...docsSettings,
      ai: {
        ...currentSettings.ai,
        ...(isRecord(get(docsSettings, "ai"))
          ? (get(docsSettings, "ai") as Record<string, unknown>)
          : {}),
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
  if (typeof docsSettings.updatedAt === "string") {
    state.settingsUpdatedAt = docsSettings.updatedAt.slice(0, 64);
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
  // Tvaru odpovědi se nevěří: projdou jen známé dokumenty
  // s celočíselnou verzí.
  if (!Array.isArray(data.documents)) return [];
  return data.documents.filter(
    (entry): entry is SyncManifestEntry =>
      isRecord(entry) &&
      (SYNC_DOC_KEYS as string[]).includes(entry.docKey as string) &&
      typeof entry.version === "number" &&
      Number.isInteger(entry.version) &&
      entry.version >= 0,
  );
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
