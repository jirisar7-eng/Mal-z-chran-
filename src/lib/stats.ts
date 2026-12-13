/**
 * Anonymní statistiky (1.15.0, změna 1.18.21) — lokální počítadlo +
 * odesílání anonymních událostí na backend.
 *
 * Rozhodnutí Jiřího 13. 12. 2026: každá návštěva se počítá.
 * Souhrnné anonymní statistiky (návštěvy, zahájené/dokončené
 * tréninky, stažení APK, anonymní zdroj návštěvy — jen doména
 * referreru + UTM) se počítají u VŠECH bez souhlasu, bez cookies,
 * bez ukládání IP a bez identifikace. Co se posílá: jen typ
 * události, id scénáře, verze aplikace a u návštěvy zdroj. Žádná
 * jména, adresy ani nic o dítěti, žádné sledování jednotlivce.
 *
 * Souhlas rodiče (`statsEnabled` v nastavení / cookies lišta) se
 * nově týká JEN denního počtu unikátních připojení: jen když platí
 * v okamžiku návštěvy, klient do události přidá `uniqueConsent:
 * true` a backend z IP spočítá jednosměrný denní otisk (IP se
 * neukládá, otisk se do 48 hodin maže). Odmítnutí souhlasu ani
 * vypnutý přepínač anonymní součet nezastaví — zastaví jen otisk.
 * Lokální počítadlo na zařízení běží dál, to nikam nejde.
 * Události na serveru se uchovávají nejvýš 2 roky (retence backendu).
 *
 * Backend je volitelný: když není dostupný (nebo fetch selže), událost
 * se uloží do fronty v localStorage (max. 50 položek) a odešle se při
 * příští návštěvě. Aplikace funguje dál bez chyby uživateli.
 *
 * Endpointy (stejná doména, /api): POST /api/stats/event,
 * GET /api/stats/summary. Základ URL jde přepsat přes
 * VITE_API_BASE, výchozí je "" (stejná doména).
 */

import { APP_VERSION } from "../data/changelog";
import { currentSource, isValidVisitSource, readConsent, type VisitSource } from "./consent";

export type { VisitSource };

export type StatsEventType =
  | "visit"
  | "training_started"
  | "training_completed"
  | "apk_download";

export interface StatsEvent {
  type: StatsEventType;
  scenarioId?: string;
  appVersion: string;
  /** Anonymní zdroj návštěvy (1.18.11), jen u typu visit; od 1.18.21 u všech. */
  source?: VisitSource;
  /**
   * Souhlas s unikátním připojením (1.18.21), jen u typu visit.
   * true jen když souhlas rodiče platil v okamžiku události;
   * backend pak smí z IP spočítat denní otisk. Bez příznaku
   * backend IP pro statistiky vůbec nezpracuje.
   */
  uniqueConsent?: boolean;
}

export interface ScenarioLocalCount {
  started: number;
  completed: number;
}

export interface LocalStats {
  visits: number;
  trainingsStarted: number;
  trainingsCompleted: number;
  byScenario: Record<string, ScenarioLocalCount>;
}

export interface StatsSummaryScenario {
  scenarioId: string;
  started: number;
  completed: number;
}

export interface StatsSummarySource {
  source: string;
  visits: number;
}

/** Unikátní připojení za jeden den (1.18.15). */
export interface StatsSummaryUniqueDay {
  day: string;
  uniqueVisitors: number;
}

export interface StatsSummary {
  visits: number;
  trainingsStarted: number;
  trainingsCompleted: number;
  apkDownloads: number;
  byScenario: StatsSummaryScenario[];
  /** Souhrnné počty návštěv podle anonymního zdroje (1.18.11). */
  bySource?: StatsSummarySource[];
  /**
   * Unikátní připojení dnes (1.18.15) — denní HMAC otisk IP na
   * serveru, IP se neukládá a otisk se do 48 hodin maže.
   * null/chybí = měření na serveru vypnuté, ne nula.
   */
  uniqueToday?: number | null;
  /** Řada unikátních připojení za posledních 7 dnů včetně dneška. */
  uniqueLast7Days?: StatsSummaryUniqueDay[] | null;
  updatedAt: string;
}

export const LOCAL_STATS_KEY = "mz_local_stats";
export const STATS_QUEUE_KEY = "mz_stats_queue";
export const SETTINGS_KEY = "mz_settings";
export const MAX_QUEUE_ITEMS = 50;
export const STATS_TIMEOUT_MS = 5000;

/**
 * Platí souhlas rodiče s unikátním připojením (denní otisk IP)?
 * Čte `statsEnabled` z uloženého nastavení (mz_settings). Opt-in:
 * zapnuto jen při explicitním `statsEnabled: true` od rodiče;
 * chybí/poškozeno = vypnuto. Od 1.18.21 tento souhlas NEgateuje
 * anonymní souhrnné statistiky — ty běží všem; gateuje jen
 * příznak `uniqueConsent` u návštěvy.
 */
export function statsEnabled(): boolean {
  // Cookies souhlas (1.18.11) má přednost: odmítnuto = žádný otisk
  // IP, přijato = otisk IP pro unikátní připojení. Anonymní součty
  // běží v obou případech. Bez volby platí dřívější souhlas rodiče
  // v nastavení (opt-in).
  const consent = readConsent();
  if (consent === "rejected") return false;
  if (consent === "accepted") return true;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return false;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return false;
    const value = (parsed as Record<string, unknown>).statsEnabled;
    return value === true;
  } catch {
    return false;
  }
}

const EVENT_TYPES: StatsEventType[] = [
  "visit",
  "training_started",
  "training_completed",
  "apk_download",
];

export function isValidStatsEvent(event: unknown): event is StatsEvent {
  if (typeof event !== "object" || event === null) return false;
  const e = event as Record<string, unknown>;
  if (typeof e.type !== "string" || !(EVENT_TYPES as string[]).includes(e.type)) return false;
  if (typeof e.appVersion !== "string" || e.appVersion.length === 0) return false;
  if (e.scenarioId !== undefined && typeof e.scenarioId !== "string") return false;
  if (e.source !== undefined && !isValidVisitSource(e.source)) return false;
  // Příznak souhlasu s unikátním připojením (1.18.21): jen boolean
  // a true jen u návštěvy — cokoli jiného je neplatná událost.
  if (e.uniqueConsent !== undefined && typeof e.uniqueConsent !== "boolean") return false;
  if (e.uniqueConsent === true && e.type !== "visit") return false;
  return true;
}

/** Základ URL backendu: VITE_API_BASE, nebo "" = stejná doména. */
export function apiBase(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return env?.VITE_API_BASE ?? "";
}

export function emptyLocalStats(): LocalStats {
  return { visits: 0, trainingsStarted: 0, trainingsCompleted: 0, byScenario: {} };
}

function safeParse(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isLocalStats(value: unknown): value is LocalStats {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.visits === "number" &&
    typeof v.trainingsStarted === "number" &&
    typeof v.trainingsCompleted === "number" &&
    typeof v.byScenario === "object" &&
    v.byScenario !== null
  );
}

/** Načte lokální počítadlo; poškozená hodnota = prázdné počítadlo. */
export function loadLocalStats(): LocalStats {
  try {
    const parsed = safeParse(localStorage.getItem(LOCAL_STATS_KEY));
    return isLocalStats(parsed) ? parsed : emptyLocalStats();
  } catch {
    return emptyLocalStats();
  }
}

function saveLocalStats(stats: LocalStats): void {
  try {
    localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(stats));
  } catch {
    /* úložiště nedostupné — počítadlo se prostě neuloží */
  }
}

/** Zapíše událost do lokálního počítadla (jen toto zařízení). */
export function recordLocal(event: StatsEvent): LocalStats {
  const stats = loadLocalStats();
  if (event.type === "visit") stats.visits += 1;
  if (event.type === "training_started") {
    stats.trainingsStarted += 1;
    if (event.scenarioId) {
      const row = stats.byScenario[event.scenarioId] ?? { started: 0, completed: 0 };
      row.started += 1;
      stats.byScenario[event.scenarioId] = row;
    }
  }
  if (event.type === "training_completed") {
    stats.trainingsCompleted += 1;
    if (event.scenarioId) {
      const row = stats.byScenario[event.scenarioId] ?? { started: 0, completed: 0 };
      row.completed += 1;
      stats.byScenario[event.scenarioId] = row;
    }
  }
  saveLocalStats(stats);
  return stats;
}

/** Načte frontu neodeslaných událostí (jen platné). */
export function loadStatsQueue(): StatsEvent[] {
  try {
    const parsed = safeParse(localStorage.getItem(STATS_QUEUE_KEY));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStatsEvent);
  } catch {
    return [];
  }
}

function saveStatsQueue(queue: StatsEvent[]): void {
  try {
    localStorage.setItem(STATS_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    /* úložiště nedostupné — fronta se prostě neuloží */
  }
}

/** Přidá událost do fronty; fronta drží max. 50 položek (nejstarší vypadnou). */
export function queueStatsEvent(event: StatsEvent): StatsEvent[] {
  const queue = loadStatsQueue();
  queue.push(event);
  const trimmed = queue.slice(-MAX_QUEUE_ITEMS);
  saveStatsQueue(trimmed);
  return trimmed;
}

type FetchFn = typeof fetch;

/** fetch s timeoutem 5 s; při chybě nebo timeoutu vrátí null, nikdy nehází. */
async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  fetchImpl: FetchFn | undefined,
): Promise<Response | null> {
  if (typeof fetchImpl !== "function") return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STATS_TIMEOUT_MS);
  try {
    const res = await fetchImpl(url, { ...init, signal: controller.signal });
    return res;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Jedno odeslání události tak, jak je (vč. příznaku ve frontě). */
async function postStatsEvent(
  event: StatsEvent,
  fetchImpl: FetchFn | undefined,
): Promise<boolean> {
  const res = await fetchWithTimeout(`${apiBase()}/api/stats/event`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(event),
  }, fetchImpl);
  return Boolean(res && res.ok);
}

/**
 * Odešle jednu čerstvou událost na backend — anonymní součet běží
 * všem bez souhlasu (1.18.21). Příznak `uniqueConsent` se zachová
 * jen když souhlas platí právě teď a jde o návštěvu; jinak se
 * z události odstraní, aby otisk IP nikdy nevznikl bez souhlasu.
 * Při nedostupnosti backendu se událost (vč. příznaku) uloží do
 * fronty. Nikdy nehází a nikdy neukazuje chybu uživateli.
 */
export async function sendStatsEvent(
  event: StatsEvent,
  fetchImpl: FetchFn | undefined = typeof fetch === "function" ? fetch : undefined,
): Promise<boolean> {
  const clean: StatsEvent =
    event.type === "visit" && event.uniqueConsent === true && statsEnabled()
      ? event
      : { ...event, uniqueConsent: undefined };
  if (await postStatsEvent(clean, fetchImpl)) return true;
  queueStatsEvent(clean);
  return false;
}

/**
 * Odešle frontu neodeslaných událostí. Při první neodeslané události
 * přestane — zbytek zůstane ve frontě na příště. Anonymní součet
 * běží všem (1.18.21), takže se fronta odesílá bez ohledu na
 * souhlas; příznak `uniqueConsent` uložený u události v okamžiku
 * jejího vzniku se zachová tak, jak byl zaznamenán.
 */
export async function flushStatsQueue(
  fetchImpl: FetchFn | undefined = typeof fetch === "function" ? fetch : undefined,
): Promise<number> {
  const queue = loadStatsQueue();
  let sent = 0;
  for (const event of queue) {
    if (!(await postStatsEvent(event, fetchImpl))) break;
    sent += 1;
  }
  if (sent > 0) saveStatsQueue(queue.slice(sent));
  return sent;
}

/** Návštěva: lokální počítadlo + odeslání + pokus o vyprázdnění fronty. */
export async function recordVisit(fetchImpl?: FetchFn): Promise<void> {
  recordLocal({ type: "visit", appVersion: APP_VERSION });
  await flushStatsQueue(fetchImpl);
  // Každá návštěva se započítá anonymně vč. zdroje (1.18.21).
  // Příznak souhlasu s unikátním připojením se přidá jen když
  // souhlas platí právě v tomto okamžiku.
  await sendStatsEvent(
    {
      type: "visit",
      appVersion: APP_VERSION,
      source: currentSource(),
      ...(statsEnabled() ? { uniqueConsent: true } : {}),
    },
    fetchImpl,
  );
}

/** Zahájení hovoru (tréninku) pro daný scénář. */
export async function recordTrainingStarted(scenarioId: string, fetchImpl?: FetchFn): Promise<void> {
  recordLocal({ type: "training_started", scenarioId, appVersion: APP_VERSION });
  await sendStatsEvent({ type: "training_started", scenarioId, appVersion: APP_VERSION }, fetchImpl);
}

/** Dokončení hovoru (tréninku) pro daný scénář. */
export async function recordTrainingCompleted(scenarioId: string, fetchImpl?: FetchFn): Promise<void> {
  recordLocal({ type: "training_completed", scenarioId, appVersion: APP_VERSION });
  await sendStatsEvent({ type: "training_completed", scenarioId, appVersion: APP_VERSION }, fetchImpl);
}

function isStatsSummary(value: unknown): value is StatsSummary {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  const uniqueTodayOk =
    v.uniqueToday === undefined || v.uniqueToday === null || typeof v.uniqueToday === "number";
  const uniqueLast7DaysOk =
    v.uniqueLast7Days === undefined ||
    v.uniqueLast7Days === null ||
    (Array.isArray(v.uniqueLast7Days) &&
      v.uniqueLast7Days.every(
        (row) =>
          typeof row === "object" &&
          row !== null &&
          typeof (row as Record<string, unknown>).day === "string" &&
          typeof (row as Record<string, unknown>).uniqueVisitors === "number",
      ));
  return (
    typeof v.visits === "number" &&
    typeof v.trainingsStarted === "number" &&
    typeof v.trainingsCompleted === "number" &&
    typeof v.apkDownloads === "number" &&
    Array.isArray(v.byScenario) &&
    uniqueTodayOk &&
    uniqueLast7DaysOk &&
    typeof v.updatedAt === "string"
  );
}

/**
 * Souhrn ze všech zařízení z backendu. Při nedostupnosti backendu
 * vrátí null — volající pak ukáže lokální počítadla. Nikdy nehází.
 */
export async function fetchStatsSummary(
  fetchImpl: FetchFn | undefined = typeof fetch === "function" ? fetch : undefined,
): Promise<StatsSummary | null> {
  const res = await fetchWithTimeout(`${apiBase()}/api/stats/summary`, { method: "GET" }, fetchImpl);
  if (!res || !res.ok) return null;
  try {
    const parsed: unknown = await res.json();
    return isStatsSummary(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
