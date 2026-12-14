/**
 * Klient synchronizace E2E trezoru (1.20.0) — vrstva B plné
 * synchronizace (navrh-plna-synchronizace-2026-12-14.md §3.2, §5).
 *
 * Na server odchází jen ciphertext (lib/vault.ts): metadata trezoru
 * se zabaleným master klíčem, šifrované záznamy a jednorázové
 * párovací zprávy. Nikdy session token jako data, rodičovský PIN
 * (plaintext ani hash), reset/ověřovací tokeny ani povolení
 * safetyExit — ty se do trezoru vůbec nedostanou, protože převod
 * lokálních dat níže bere jen vyjmenovaná pole.
 *
 * Offline: změněné záznamy čekají v lokální frontě (ciphertext
 * v localStorage, klíč mz_vault_pending) a odešlou se při dalším
 * vaultSyncNow. Mazání = tombstone, aby se záznam nevzkřísil
 * ze starého zařízení. Konflikt téhož záznamu: poslední zápis
 * podle updatedAt vyhrává a rodič dostane příznak upozornění
 * (conflictWarnings ve stavu) při dalším odemčení.
 *
 * Retence záznamů hovorů stejná jako lokálně: max 30 / 90 dnů,
 * uplatní se i na serverové ciphertexty (přebytečné se tombstonují).
 *
 * Celá vrstva běží jen za přepínačem vault (lib/featureFlags,
 * citlivý, výchozí vypnutý, fail closed): vaultSyncNow bez
 * enabled=true nic nestahuje ani nenahrává.
 *
 * Předpokládané backend endpointy (implementuje koordinátor/backend):
 *  GET    /api/vault/meta            → { ok, meta: VaultMeta|null, version }
 *  PUT    /api/vault/meta            { meta, baseVersion, deviceId }
 *  GET    /api/vault/records         → { ok, records: EncryptedVaultRecord[] }
 *  PUT    /api/vault/records/:id     { record, baseVersion, deviceId }
 *                                    → 409 { ok:false, current } při konfliktu verze
 *  PUT    /api/vault/pairing/:id     { message }   (jednorázová zpráva)
 *  GET    /api/vault/pairing/:id     → { ok, message|null }
 *  DELETE /api/vault/pairing/:id
 *  PUT    /api/vault/pairing/:id/response { response }
 *  GET    /api/vault/pairing/:id/response → { ok, response|null }
 * Autorizace jako sync: Bearer session token, souhlas vault_storage
 * a přepínač vault vynucuje backend.
 */

import { getSessionToken } from "./serverAi";
import { loadSettings, saveSettings } from "./storage";
import {
  CALL_LOG_KEY,
  CALL_LOG_MAX_AGE_DAYS,
  CALL_LOG_MAX_COUNT,
  loadCallLogs,
  type CallLog,
} from "./callLog";
import { loadFeedbackDraft, saveFeedbackDraft, clearFeedbackDraft } from "./feedback";
import { loadContactDraft, saveContactDraft, clearContactDraft } from "./contact";
import { loadSyncState } from "./sync";
import {
  VAULT_MAX_RECORDS,
  VAULT_MAX_TOTAL_BYTES,
  base64ToBytes,
  decryptRecord,
  encryptRecord,
  isVaultTombstone,
  makeVaultTombstone,
  type EncryptedVaultRecord,
  type PairingMessage,
  type UnlockedVault,
  type VaultApiKeyData,
  type VaultCallLogData,
  type VaultDraftData,
  type VaultMeta,
  type VaultRecordData,
  type VaultRecordPlaintext,
  type VaultRecordType,
} from "./vault";
import type { AiSettings } from "./ai";

export const VAULT_SYNC_STATE_KEY = "mz_vault_sync_state";
export const VAULT_PENDING_KEY = "mz_vault_pending";
export const VAULT_CONSENT_VERSION = "vault-souhlas-1.20.0";

export interface VaultConflictWarning {
  recordId: string;
  type: VaultRecordType;
  /** Kdy ke konfliktu došlo (ISO). UI ukáže při dalším odemčení. */
  at: string;
}

export interface VaultSyncState {
  /** Verze meta na serveru (optimistické zamykání). */
  metaVersion: number;
  /** Verze záznamů na serveru podle id. */
  versions: Record<string, number>;
  lastSyncAt: string | null;
  lastError: string | null;
  conflictWarnings: VaultConflictWarning[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function loadVaultSyncState(): VaultSyncState {
  const fallback: VaultSyncState = {
    metaVersion: 0,
    versions: {},
    lastSyncAt: null,
    lastError: null,
    conflictWarnings: [],
  };
  try {
    const raw = localStorage.getItem(VAULT_SYNC_STATE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) return fallback;
    const versions: Record<string, number> = {};
    if (isRecord(parsed.versions)) {
      for (const [id, version] of Object.entries(parsed.versions).slice(0, VAULT_MAX_RECORDS * 2)) {
        if (typeof version === "number" && Number.isInteger(version) && version >= 0) {
          versions[id.slice(0, 200)] = version;
        }
      }
    }
    return {
      metaVersion:
        typeof parsed.metaVersion === "number" && parsed.metaVersion >= 0
          ? Math.floor(parsed.metaVersion)
          : 0,
      versions,
      lastSyncAt: typeof parsed.lastSyncAt === "string" ? parsed.lastSyncAt.slice(0, 64) : null,
      lastError: typeof parsed.lastError === "string" ? parsed.lastError.slice(0, 500) : null,
      conflictWarnings: Array.isArray(parsed.conflictWarnings)
        ? parsed.conflictWarnings
            .filter(
              (w): w is VaultConflictWarning =>
                isRecord(w) &&
                typeof w.recordId === "string" &&
                (w.type === "api_key" || w.type === "call_log" || w.type === "draft") &&
                typeof w.at === "string",
            )
            .slice(-20)
        : [],
    };
  } catch {
    return fallback;
  }
}

export function saveVaultSyncState(state: VaultSyncState): void {
  try {
    localStorage.setItem(VAULT_SYNC_STATE_KEY, JSON.stringify(state));
  } catch {
    /* úložiště nedostupné — příště se zkusí znovu */
  }
}

/** Smaže příznaky upozornění na konflikt (po zobrazení rodiči). */
export function clearVaultConflictWarnings(): void {
  const state = loadVaultSyncState();
  state.conflictWarnings = [];
  saveVaultSyncState(state);
}

/* ------------------------------------------------------------------ */
/* Offline fronta (jen ciphertext)                                     */
/* ------------------------------------------------------------------ */

function sanitizeEncryptedRecord(value: unknown): EncryptedVaultRecord | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" || value.id.length === 0 || value.id.length > 200 ||
    (value.type !== "api_key" && value.type !== "call_log" && value.type !== "draft") ||
    typeof value.schemaVersion !== "number" ||
    typeof value.iv !== "string" ||
    typeof value.ciphertext !== "string" ||
    typeof value.updatedAt !== "string"
  ) {
    return null;
  }
  return {
    id: value.id,
    type: value.type,
    schemaVersion: value.schemaVersion,
    iv: value.iv,
    ciphertext: value.ciphertext,
    updatedAt: value.updatedAt.slice(0, 64),
    deletedAt: typeof value.deletedAt === "string" ? value.deletedAt.slice(0, 64) : null,
    ...(typeof value.version === "number" ? { version: value.version } : {}),
  };
}

/** Čekající šifrované záznamy (offline fronta vč. tombstonů). */
export function loadPendingVaultRecords(): EncryptedVaultRecord[] {
  try {
    const raw = localStorage.getItem(VAULT_PENDING_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (!Array.isArray(parsed)) return [];
    const out: EncryptedVaultRecord[] = [];
    for (const item of parsed.slice(0, VAULT_MAX_RECORDS * 2)) {
      const record = sanitizeEncryptedRecord(item);
      if (record) out.push(record);
    }
    return out;
  } catch {
    return [];
  }
}

function savePendingVaultRecords(records: EncryptedVaultRecord[]): void {
  try {
    localStorage.setItem(VAULT_PENDING_KEY, JSON.stringify(records));
  } catch {
    /* plné úložiště — záznam zůstane jen v paměti volajícího */
  }
}

/** Zařadí šifrovaný záznam do offline fronty (novější verze téhož id vyhrává). */
export function queueVaultRecord(record: EncryptedVaultRecord): void {
  const pending = loadPendingVaultRecords().filter((r) => r.id !== record.id);
  pending.push(record);
  savePendingVaultRecords(pending.slice(-VAULT_MAX_RECORDS * 2));
}

/** Zařadí tombstone smazání záznamu do offline fronty. */
export function queueVaultDeletion(id: string, type: VaultRecordType): void {
  queueVaultRecord(makeVaultTombstone(id, type));
}

/* ------------------------------------------------------------------ */
/* Převod lokálních dat ↔ záznamy trezoru                              */
/* ------------------------------------------------------------------ */

/**
 * Poskytovatelé a jejich pole v nastavení. Jen vyjmenovaná pole —
 * session, PIN, tokeny ani safetyExit se do trezoru nedostanou.
 */
const API_KEY_FIELDS: {
  provider: string;
  keyField: keyof AiSettings;
  accountField?: keyof AiSettings;
  baseUrlField?: keyof AiSettings;
}[] = [
  { provider: "gemini", keyField: "apiKey" },
  { provider: "groq", keyField: "groqApiKey" },
  { provider: "openrouter", keyField: "openRouterApiKey" },
  { provider: "cloudflare", keyField: "cloudflareApiKey", accountField: "cloudflareAccountId" },
  { provider: "zai", keyField: "zaiApiKey" },
  { provider: "sambanova", keyField: "sambanovaApiKey" },
  { provider: "nvidia", keyField: "nvidiaApiKey" },
  { provider: "cohere", keyField: "cohereApiKey" },
  { provider: "ovh", keyField: "ovhApiKey" },
  { provider: "custom", keyField: "customApiKey", baseUrlField: "customBaseUrl" },
];

export function apiKeyRecordId(provider: string): string {
  return `api_key:${provider}`;
}
export function draftRecordId(kind: "feedback" | "contact"): string {
  return `draft:${kind}`;
}

/** Retence logů: max 30, max 90 dnů, nejnovější první. */
export function applyCallLogRetention<T extends { startedAt: string }>(
  logs: T[],
  nowMs = Date.now(),
): T[] {
  const cutoff = nowMs - CALL_LOG_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  return logs
    .filter((log) => {
      const started = Date.parse(log.startedAt);
      return Number.isFinite(started) && started >= cutoff;
    })
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, CALL_LOG_MAX_COUNT);
}

/**
 * Lokální citlivá data jako plaintext záznamy trezoru: API klíče
 * z nastavení (vč. Cloudflare account a custom URL), záznamy hovorů
 * (po retenci) a koncepty podnětu/kontaktu. Prázdné klíče/koncepty
 * se nepřenášejí.
 */
export function collectLocalVaultPlaintexts(
  now = nowIso(),
): VaultRecordPlaintext[] {
  const out: VaultRecordPlaintext[] = [];
  const settings = loadSettings();
  for (const field of API_KEY_FIELDS) {
    const apiKey = settings.ai[field.keyField];
    const accountId = field.accountField ? settings.ai[field.accountField] : undefined;
    const baseUrl = field.baseUrlField ? settings.ai[field.baseUrlField] : undefined;
    const hasKey = typeof apiKey === "string" && apiKey.length > 0;
    const hasEndpoint =
      (typeof accountId === "string" && accountId.length > 0) ||
      (typeof baseUrl === "string" && baseUrl.length > 0);
    if (!hasKey && !hasEndpoint) continue;
    const data: VaultApiKeyData = {
      provider: field.provider,
      apiKey: hasKey ? (apiKey as string) : "",
      ...(typeof accountId === "string" && accountId ? { accountId } : {}),
      ...(typeof baseUrl === "string" && baseUrl ? { baseUrl } : {}),
    };
    out.push({ id: apiKeyRecordId(field.provider), type: "api_key", updatedAt: now, data });
  }
  for (const log of applyCallLogRetention(loadCallLogs())) {
    out.push({
      id: log.id,
      type: "call_log",
      updatedAt: log.endedAt ?? log.startedAt,
      data: log as unknown as VaultCallLogData,
    });
  }
  const feedback = loadFeedbackDraft();
  if (feedback && (feedback.text || feedback.contact)) {
    out.push({
      id: draftRecordId("feedback"),
      type: "draft",
      updatedAt: now,
      data: { kind: "feedback", draft: { ...feedback } } satisfies VaultDraftData,
    });
  }
  const contact = loadContactDraft();
  if (contact && (contact.message || contact.email)) {
    out.push({
      id: draftRecordId("contact"),
      type: "draft",
      updatedAt: now,
      data: { kind: "contact", draft: { ...contact } } satisfies VaultDraftData,
    });
  }
  return out;
}

/**
 * Zapíše dešifrované záznamy zpět do lokálních dat. Tombstony mažou:
 * API klíč se vymaže z nastavení, log z mz_call_logs, koncept se smaže.
 * Neznámé typy/poskytovatelé se přeskočí. Session/PIN/safetyExit
 * se nedotýká.
 */
export function applyVaultPlaintexts(
  records: VaultRecordPlaintext[],
  tombstones: EncryptedVaultRecord[] = [],
): void {
  const settings = loadSettings();
  let settingsChanged = false;
  const logsById = new Map<string, CallLog>();
  for (const log of loadCallLogs()) logsById.set(log.id, log);
  let logsChanged = false;

  const applyApiKey = (data: VaultApiKeyData | null, provider: string) => {
    const field = API_KEY_FIELDS.find((f) => f.provider === provider);
    if (!field) return;
    const ai = settings.ai as unknown as Record<string, unknown>;
    ai[field.keyField] = data?.apiKey ?? "";
    if (field.accountField) ai[field.accountField] = data?.accountId ?? "";
    if (field.baseUrlField) ai[field.baseUrlField] = data?.baseUrl ?? "";
    settingsChanged = true;
  };

  for (const record of records) {
    if (record.type === "api_key") {
      const data = record.data as VaultApiKeyData;
      if (typeof data.provider === "string") applyApiKey(data, data.provider);
    } else if (record.type === "call_log") {
      const log = record.data as unknown as CallLog;
      if (log && typeof log.id === "string" && Array.isArray(log.entries)) {
        logsById.set(log.id, log);
        logsChanged = true;
      }
    } else if (record.type === "draft") {
      const data = record.data as VaultDraftData;
      if (data.kind === "feedback" && isRecord(data.draft)) {
        saveFeedbackDraft({
          text: typeof data.draft.text === "string" ? data.draft.text : "",
          contact: typeof data.draft.contact === "string" ? data.draft.contact : "",
          publishConsent: data.draft.publishConsent === true,
        });
      } else if (data.kind === "contact" && isRecord(data.draft)) {
        saveContactDraft({
          name: typeof data.draft.name === "string" ? data.draft.name : "",
          email: typeof data.draft.email === "string" ? data.draft.email : "",
          category:
            data.draft.category === "bug" ||
            data.draft.category === "question" ||
            data.draft.category === "idea"
              ? data.draft.category
              : "other",
          message: typeof data.draft.message === "string" ? data.draft.message : "",
        });
      }
    }
  }
  for (const tombstone of tombstones) {
    if (tombstone.type === "api_key" && tombstone.id.startsWith("api_key:")) {
      applyApiKey(null, tombstone.id.slice("api_key:".length));
    } else if (tombstone.type === "call_log") {
      if (logsById.delete(tombstone.id)) logsChanged = true;
    } else if (tombstone.type === "draft") {
      if (tombstone.id === draftRecordId("feedback")) clearFeedbackDraft();
      if (tombstone.id === draftRecordId("contact")) clearContactDraft();
    }
  }
  if (settingsChanged) saveSettings(settings);
  if (logsChanged) {
    try {
      localStorage.setItem(
        CALL_LOG_KEY,
        JSON.stringify(applyCallLogRetention([...logsById.values()])),
      );
    } catch {
      /* plné úložiště */
    }
  }
}

/* ------------------------------------------------------------------ */
/* Klient vault API                                                    */
/* ------------------------------------------------------------------ */

interface VaultApiResult<T> {
  status: number;
  data: T;
}

async function vaultFetch<T>(
  apiBase: string,
  path: string,
  init: RequestInit = {},
): Promise<VaultApiResult<T>> {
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

export interface VaultMetaResult {
  meta: VaultMeta | null;
  version: number;
}

/** Metadata trezoru ze serveru; meta=null = trezor ještě nezaložený.
 * Backend drží zabalené klíče jako řetězce; klient je balí do JSON. */
export async function fetchVaultMeta(apiBase: string): Promise<VaultMetaResult> {
  const { status, data } = await vaultFetch<{
    ok: boolean;
    meta?: {
      wrappedKeyPassphrase?: string;
      wrappedKeyRecovery?: string | null;
      vaultSchemaVersion?: number;
      version?: number;
      createdAt?: string;
    } | null;
    error?: string;
  }>(apiBase, "/api/vault/meta");
  if (status === 404) return { meta: null, version: 0 };
  if (status !== 200 || !data.ok || !data.meta) {
    throw new Error(data.error ?? "Trezor se nepodařilo načíst.");
  }
  try {
    return {
      meta: {
        schemaVersion: data.meta.vaultSchemaVersion ?? 1,
        createdAt: data.meta.createdAt ?? "",
        passphraseWrap: JSON.parse(data.meta.wrappedKeyPassphrase ?? "null"),
        recoveryWrap: JSON.parse(data.meta.wrappedKeyRecovery ?? "null"),
      },
      version: data.meta.version ?? 0,
    };
  } catch {
    throw new Error("Metadata trezoru na serveru jsou poškozená.");
  }
}

/** Uloží metadata trezoru (založení, rotace fráze/recovery). */
export async function putVaultMeta(
  apiBase: string,
  meta: VaultMeta,
  baseVersion: number,
): Promise<number> {
  const { status, data } = await vaultFetch<{
    ok: boolean;
    meta?: { version?: number };
    error?: string;
  }>(apiBase, "/api/vault/meta", {
    method: "PUT",
    body: JSON.stringify({
      baseVersion,
      deviceId: loadSyncState().deviceId,
      vaultSchemaVersion: meta.schemaVersion,
      wrappedKeyPassphrase: JSON.stringify(meta.passphraseWrap),
      wrappedKeyRecovery: JSON.stringify(meta.recoveryWrap),
      kdfParams: {
        kdf: meta.passphraseWrap.kdf,
        iterations: meta.passphraseWrap.iterations,
      },
    }),
  });
  if (status !== 200 || !data.ok) {
    throw new Error(data.error ?? "Metadata trezoru se nepodařilo uložit.");
  }
  const state = loadVaultSyncState();
  state.metaVersion = data.meta?.version ?? baseVersion + 1;
  saveVaultSyncState(state);
  return state.metaVersion;
}

/** Převod serverového tvaru záznamu na klientský. */
function serverRecordToClient(item: unknown): unknown {
  if (!item || typeof item !== "object") return item;
  const r = item as Record<string, unknown>;
  if (typeof r.recordId !== "string") return item;
  return {
    id: r.recordId,
    type: r.recordType === "deleted" ? "draft" : r.recordType,
    schemaVersion: 1,
    iv: typeof r.iv === "string" ? r.iv : "",
    ciphertext: typeof r.ciphertext === "string" ? r.ciphertext : "",
    updatedAt: r.updatedAt,
    deletedAt: r.deletedAt ?? null,
    version: r.version,
  };
}

/** Všechny šifrované záznamy ze serveru (vč. tombstonů). */
export async function fetchVaultRecords(
  apiBase: string,
): Promise<EncryptedVaultRecord[]> {
  const { status, data } = await vaultFetch<{
    ok: boolean;
    records?: unknown;
    error?: string;
  }>(apiBase, "/api/vault/records");
  if (status !== 200 || !data.ok) {
    throw new Error(data.error ?? "Záznamy trezoru se nepodařilo načíst.");
  }
  if (!Array.isArray(data.records)) return [];
  const out: EncryptedVaultRecord[] = [];
  for (const item of data.records.slice(0, VAULT_MAX_RECORDS * 2)) {
    const record = sanitizeEncryptedRecord(serverRecordToClient(item));
    if (record) out.push(record);
  }
  return out;
}

export type PushVaultRecordResult =
  | { ok: true; version: number }
  | { ok: false; conflict: EncryptedVaultRecord };

/** Nahraje jeden záznam; 409 vrací serverovou verzi pro sloučení. */
export async function pushVaultRecord(
  apiBase: string,
  record: EncryptedVaultRecord,
  baseVersion: number,
): Promise<PushVaultRecordResult> {
  const tombstone = isVaultTombstone(record);
  const { status, data } = await vaultFetch<{
    ok: boolean;
    record?: { version?: number };
    current?: unknown;
    error?: string;
  }>(apiBase, `/api/vault/records/${encodeURIComponent(record.id)}`, {
    method: tombstone ? "DELETE" : "PUT",
    body: JSON.stringify(
      tombstone
        ? { baseVersion, deviceId: loadSyncState().deviceId }
        : {
            baseVersion,
            deviceId: loadSyncState().deviceId,
            recordType: record.type,
            ciphertext: record.ciphertext,
            iv: record.iv,
          },
    ),
  });
  if (status === 409) {
    const current = sanitizeEncryptedRecord(serverRecordToClient(data.current));
    if (current) return { ok: false, conflict: current };
    throw new Error(data.error ?? "Konflikt záznamu trezoru.");
  }
  if (status !== 200 || !data.ok) {
    throw new Error(data.error ?? "Záznam trezoru se nepodařilo nahrát.");
  }
  return { ok: true, version: data.record?.version ?? baseVersion + 1 };
}

/* Párování: jednorázová zpráva přes server (jen ciphertext).
 * Odemčené zařízení zprávu uloží a nové zařízení ji jednou
 * převezme podle pairingId; server payload smaže. */

export async function putPairingMessage(
  apiBase: string,
  message: PairingMessage,
): Promise<string> {
  const { status, data } = await vaultFetch<{
    ok: boolean;
    pairingId?: string;
    error?: string;
  }>(apiBase, "/api/vault/pairing", {
    method: "POST",
    body: JSON.stringify({
      deviceId: loadSyncState().deviceId,
      payload: JSON.stringify(message),
      ttlMinutes: 5,
    }),
  });
  if ((status !== 200 && status !== 201) || !data.ok || !data.pairingId) {
    throw new Error(data.error ?? "Párování se nezdařilo.");
  }
  return data.pairingId;
}

export async function fetchPairingMessage(
  apiBase: string,
  pairingId: string,
): Promise<PairingMessage | null> {
  const { status, data } = await vaultFetch<{
    ok: boolean;
    payload?: string;
    error?: string;
  }>(apiBase, `/api/vault/pairing/${encodeURIComponent(pairingId)}/claim`, {
    method: "POST",
    body: JSON.stringify({ deviceId: loadSyncState().deviceId }),
  });
  if (status === 404) return null;
  if (status !== 200 || !data.ok || typeof data.payload !== "string") {
    throw new Error(data.error ?? "Párování se nezdařilo.");
  }
  try {
    return JSON.parse(data.payload) as PairingMessage;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Sloučení a celá synchronizace trezoru                               */
/* ------------------------------------------------------------------ */

function recordTime(record: EncryptedVaultRecord): number {
  const stamp = record.deletedAt ?? record.updatedAt;
  const t = Date.parse(stamp.slice(0, 64));
  return Number.isNaN(t) ? 0 : t;
}

export interface VaultMergeResult {
  /** Vítězné záznamy podle id (vč. tombstonů). */
  merged: EncryptedVaultRecord[];
  /** Id záznamů, kde se lokální a serverová verze lišily (upozornění). */
  conflicts: { recordId: string; type: VaultRecordType }[];
}

/**
 * Sloučení záznamů trezoru: poslední zápis podle updatedAt vyhrává,
 * tombstone maže. Lišící se ciphertext téhož id = konflikt
 * k upozornění rodiče (návrh §5).
 */
export function mergeVaultRecords(
  local: EncryptedVaultRecord[],
  remote: EncryptedVaultRecord[],
): VaultMergeResult {
  const byId = new Map<string, EncryptedVaultRecord>();
  const conflicts: VaultMergeResult["conflicts"] = [];
  for (const record of remote) byId.set(record.id, record);
  for (const record of local) {
    const prev = byId.get(record.id);
    if (!prev) {
      byId.set(record.id, record);
      continue;
    }
    const differs =
      prev.ciphertext !== record.ciphertext ||
      isVaultTombstone(prev) !== isVaultTombstone(record);
    if (differs) conflicts.push({ recordId: record.id, type: record.type });
    if (recordTime(record) >= recordTime(prev)) byId.set(record.id, record);
  }
  return { merged: [...byId.values()], conflicts };
}

function totalCiphertextBytes(records: EncryptedVaultRecord[]): number {
  let total = 0;
  for (const record of records) {
    if (record.ciphertext) {
      try {
        total += base64ToBytes(record.ciphertext).length;
      } catch {
        /* poškozený záznam se do limitu nepočítá, dešifrování ho odmítne */
      }
    }
  }
  return total;
}

export interface VaultSyncOptions {
  /** Přepínač vault (lib/featureFlags). Výchozí false = fail closed. */
  enabled?: boolean;
  /**
   * První zapnutí: přenést lokální klíče/logy/koncepty do trezoru.
   * Jen po výslovném potvrzení rodiče — nikdy automaticky.
   */
  importLocal?: boolean;
}

/**
 * Jedna synchronizace trezoru: stáhne serverové záznamy, sloučí
 * s offline frontou (poslední zápis + příznak upozornění), nahraje
 * vítěze, uplatní retenci logů a zapíše výsledek do lokálních dat.
 * Bez enabled=true (přepínač vault) nic nedělá. Offline selhání
 * nechá frontu čekat a nikdy neblokuje trénink.
 */
export async function vaultSyncNow(
  apiBase: string,
  vault: UnlockedVault,
  options: VaultSyncOptions = {},
): Promise<VaultSyncState> {
  const state = loadVaultSyncState();
  if (options.enabled !== true) return state;
  if (!getSessionToken()) {
    state.lastError = "Nejste přihlášeni.";
    saveVaultSyncState(state);
    return state;
  }
  try {
    if (options.importLocal) {
      for (const plaintext of collectLocalVaultPlaintexts()) {
        queueVaultRecord(await encryptRecord(vault, plaintext));
      }
    }
    const remote = await fetchVaultRecords(apiBase);
    const pending = loadPendingVaultRecords();
    const { merged, conflicts } = mergeVaultRecords(pending, remote);
    if (merged.length > VAULT_MAX_RECORDS) {
      throw new Error("Trezor má víc záznamů, než dovoluje limit.");
    }
    if (totalCiphertextBytes(merged) > VAULT_MAX_TOTAL_BYTES) {
      throw new Error("Trezor je větší, než dovoluje limit.");
    }
    for (const conflict of conflicts) {
      state.conflictWarnings = [
        ...state.conflictWarnings.filter((w) => w.recordId !== conflict.recordId),
        { ...conflict, at: nowIso() },
      ].slice(-20);
    }

    const remoteById = new Map(remote.map((r) => [r.id, r]));
    const stillPending: EncryptedVaultRecord[] = [];
    const finalRecords: EncryptedVaultRecord[] = [];
    for (const record of merged) {
      const server = remoteById.get(record.id);
      const sameAsServer =
        server &&
        server.ciphertext === record.ciphertext &&
        isVaultTombstone(server) === isVaultTombstone(record);
      if (sameAsServer) {
        state.versions[record.id] = server.version ?? state.versions[record.id] ?? 0;
        finalRecords.push(record);
        continue;
      }
      const baseVersion = server?.version ?? state.versions[record.id] ?? 0;
      let result = await pushVaultRecord(apiBase, record, baseVersion);
      if (!result.ok) {
        // Konflikt verze: poslední zápis vyhrává, jinak serverová verze.
        const current = result.conflict;
        state.conflictWarnings = [
          ...state.conflictWarnings.filter((w) => w.recordId !== record.id),
          { recordId: record.id, type: record.type, at: nowIso() },
        ].slice(-20);
        if (recordTime(record) >= recordTime(current)) {
          result = await pushVaultRecord(apiBase, record, current.version ?? baseVersion + 1);
        }
        if (!result.ok) {
          finalRecords.push(current);
          state.versions[record.id] = current.version ?? baseVersion;
          continue;
        }
      }
      state.versions[record.id] = result.version;
      finalRecords.push(record);
    }
    savePendingVaultRecords(stillPending);

    // Dešifrovat a zapsat do lokálních dat; poškozený záznam
    // přeskočit, ostatní nesmí shodit.
    const plaintexts: VaultRecordPlaintext[] = [];
    const tombstones: EncryptedVaultRecord[] = [];
    for (const record of finalRecords) {
      if (isVaultTombstone(record)) {
        tombstones.push(record);
        continue;
      }
      try {
        plaintexts.push(await decryptRecord(vault, record));
      } catch {
        /* cizí/poškozený záznam zůstává na serveru, lokálně se ignoruje */
      }
    }
    // Retence logů i na serverových ciphertextách: přebytečné
    // záznamy hovorů se tombstonují do fronty pro další sync.
    const callLogs = plaintexts.filter(
      (p): p is VaultRecordPlaintext<VaultCallLogData> => p.type === "call_log",
    );
    const keptLogs = new Set(
      applyCallLogRetention(callLogs.map((p) => p.data)).map((log) => log.id),
    );
    for (const log of callLogs) {
      if (!keptLogs.has(log.id)) queueVaultDeletion(log.id, "call_log");
    }
    applyVaultPlaintexts(
      plaintexts.filter((p) => p.type !== "call_log" || keptLogs.has(p.id)),
      tombstones,
    );

    state.lastSyncAt = nowIso();
    state.lastError = null;
  } catch (e) {
    state.lastError =
      e instanceof Error ? e.message : "Synchronizace trezoru čeká na připojení.";
    // Fronta zůstává pro další pokus (žádné tiché zahazování).
  }
  saveVaultSyncState(state);
  return state;
}

/**
 * Zašifruje a zařadí lokální změny do fronty (po úpravě klíče,
 * novém logu, konceptu). Bez odemčeného trezoru nedělá nic.
 */
export async function queueLocalVaultChanges(vault: UnlockedVault): Promise<number> {
  const plaintexts = collectLocalVaultPlaintexts();
  for (const plaintext of plaintexts) {
    queueVaultRecord(await encryptRecord(vault, plaintext));
  }
  return plaintexts.length;
}

export type { VaultRecordData };
