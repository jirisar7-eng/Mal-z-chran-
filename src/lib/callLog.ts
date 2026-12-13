/**
 * Záznam tréninkových hovorů (1.18.22, požadavek Jiřího
 * 13. 12. 2026): otázky dispečera a odpovědi dítěte se zapisují
 * JEN lokálně do tohoto zařízení, aby rodič mohl zkontrolovat,
 * co dispečer říkal, a případně záznam exportovat pro nahlášení
 * chyby (např. AI odpověď, která nedávala smysl).
 *
 * Soukromí:
 * - záznam nikdy neodchází na server sám od sebe; odeslání je
 *   možné jen výslovnou akcí rodiče (export souboru),
 * - záznamy se NESYNCHRONIZUJÍ mezi zařízeními (nejsou mezi
 *   synchronizačními dokumenty v lib/sync.ts) a synchronizace
 *   je pro ně výchozí vypnutá tím, že vůbec neexistuje,
 * - rodič záznamy vidí za PINem v sekci Více, může je smazat
 *   jednotlivě i všechny a „Smazat všechna data" (lib/localData)
 *   je maže taky, protože klíč má prefix mz_,
 * - retence je omezená: nejvýš 30 hovorů a nejdéle 90 dnů,
 *   starší se při uložení i načtení mažou.
 *
 * U každé odpovědi dispečera se poznamená zdroj: AI, záložní
 * (fallback) věta, nebo předpřipravený text scénáře. U hovoru
 * se ukládá poskytovatel a model AI, když hovor vedla AI —
 * nikdy API klíč.
 */

import { newSynthesisId } from "./ids";

export const CALL_LOG_KEY = "mz_call_logs";
export const CALL_LOG_MAX_COUNT = 30;
export const CALL_LOG_MAX_AGE_DAYS = 90;
const MAX_ENTRIES = 200;
const MAX_TEXT_LENGTH = 2000;

export type CallLogKind = "scenario" | "free";
export type CallLogEntrySource = "ai" | "fallback" | "prepared" | "rescue";

export interface CallLogEntry {
  role: "dispatcher" | "child";
  text: string;
  /** Čas repliky (ISO). */
  at: string;
  /** Zdroj věty dispečera; u dítěte se neuvádí. */
  source?: CallLogEntrySource;
}

export interface CallLog {
  /** SYN-SAM-CALL-<uuid>, nikdy se nerecykluje. */
  id: string;
  kind: CallLogKind;
  scenarioId?: string;
  scenarioTitle?: string;
  /** Vytočené číslo linky (150/155/158/112). */
  line: string;
  personaName: string;
  profileId?: string;
  profileName?: string;
  startedAt: string;
  endedAt?: string;
  /** Poskytovatel AI, když hovor vedla AI; jinak neuvedeno. */
  provider?: string;
  /** Model AI, když hovor vedla AI; nikdy API klíč. */
  model?: string;
  /** Cesta AI: serverová, přímá s vlastním klíčem, nebo bez AI. */
  route?: "server" | "direct" | "prepared";
  entries: CallLogEntry[];
}

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function prune(logs: CallLog[], now = Date.now()): CallLog[] {
  const cutoff = now - CALL_LOG_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  return logs
    .filter((log) => {
      const started = Date.parse(log.startedAt);
      return Number.isFinite(started) && started >= cutoff;
    })
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, CALL_LOG_MAX_COUNT);
}

function isEntry(value: unknown): value is CallLogEntry {
  if (!value || typeof value !== "object") return false;
  const e = value as Record<string, unknown>;
  return (
    (e.role === "dispatcher" || e.role === "child") &&
    typeof e.text === "string" &&
    typeof e.at === "string"
  );
}

function isLog(value: unknown): value is CallLog {
  if (!value || typeof value !== "object") return false;
  const l = value as Record<string, unknown>;
  return (
    typeof l.id === "string" &&
    (l.kind === "scenario" || l.kind === "free") &&
    typeof l.line === "string" &&
    typeof l.personaName === "string" &&
    typeof l.startedAt === "string" &&
    Array.isArray(l.entries) &&
    l.entries.every(isEntry)
  );
}

/** Načte záznamy hovorů, nejnovější první; poškozené zahodí. */
export function loadCallLogs(): CallLog[] {
  const store = storage();
  if (!store) return [];
  try {
    const raw = store.getItem(CALL_LOG_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return prune(parsed.filter(isLog));
  } catch {
    return [];
  }
}

function save(logs: CallLog[]): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(CALL_LOG_KEY, JSON.stringify(prune(logs)));
  } catch {
    /* plné úložiště záznam hovoru nesmí shodit trénink */
  }
}

export interface StartCallLogMeta {
  kind: CallLogKind;
  scenarioId?: string;
  scenarioTitle?: string;
  line: string;
  personaName: string;
  profileId?: string;
  profileName?: string;
  provider?: string;
  model?: string;
  route?: CallLog["route"];
}

/** Založí záznam hovoru a vrátí jeho ID. */
export function startCallLog(meta: StartCallLogMeta): string {
  const log: CallLog = {
    id: newSynthesisId("CALL"),
    startedAt: new Date().toISOString(),
    entries: [],
    ...meta,
  };
  save([log, ...loadCallLogs()]);
  return log.id;
}

/** Připíše repliku do záznamu; neznámé ID tiše ignoruje. */
export function appendCallLog(
  id: string,
  role: CallLogEntry["role"],
  text: string,
  source?: CallLogEntrySource,
): void {
  const clean = text.trim().slice(0, MAX_TEXT_LENGTH);
  if (!clean) return;
  const logs = loadCallLogs();
  const log = logs.find((l) => l.id === id);
  if (!log || log.entries.length >= MAX_ENTRIES) return;
  log.entries.push({
    role,
    text: clean,
    at: new Date().toISOString(),
    ...(role === "dispatcher" && source ? { source } : {}),
  });
  save(logs);
}

/** Uzavře záznam hovoru časem ukončení. */
export function finishCallLog(id: string): void {
  const logs = loadCallLogs();
  const log = logs.find((l) => l.id === id);
  if (!log || log.endedAt) return;
  log.endedAt = new Date().toISOString();
  save(logs);
}

export function deleteCallLog(id: string): void {
  save(loadCallLogs().filter((l) => l.id !== id));
}

export function clearCallLogs(): void {
  const store = storage();
  try {
    store?.removeItem(CALL_LOG_KEY);
  } catch {
    /* úložiště nedostupné */
  }
}

const SOURCE_LABELS: Record<CallLogEntrySource, string> = {
  ai: "AI",
  fallback: "záložní věta (fallback)",
  prepared: "předpřipravený text",
  rescue: "uklidnění z brzdy",
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString("cs-CZ");
}

/**
 * Čitelný textový export jednoho záznamu pro nahlášení chyby.
 * Obsahuje jen to, co je v záznamu — žádný API klíč ani token.
 */
export function exportCallLogText(log: CallLog): string {
  const lines: string[] = [
    "Bezpečně se Samem — záznam tréninkového hovoru",
    `ID záznamu: ${log.id}`,
    `Druh: ${log.kind === "free" ? "volný hovor s AI dispečerem" : `scénář ${log.scenarioTitle ?? log.scenarioId ?? ""}`.trim()}`,
    `Linka: ${log.line}, dispečer: ${log.personaName}`,
  ];
  if (log.profileName) lines.push(`Profil dítěte: ${log.profileName}`);
  lines.push(`Začátek: ${formatTime(log.startedAt)}`);
  if (log.endedAt) lines.push(`Konec: ${formatTime(log.endedAt)}`);
  if (log.provider || log.model || log.route) {
    lines.push(
      `AI: poskytovatel ${log.provider ?? "neuveden"}, model ${log.model ?? "neuveden"}, cesta ${log.route ?? "neuvedena"}`,
    );
  } else {
    lines.push("AI: bez AI, předpřipravený dispečer");
  }
  lines.push("", "Průběh hovoru:");
  for (const entry of log.entries) {
    const who = entry.role === "dispatcher" ? log.personaName : "Dítě";
    const source =
      entry.role === "dispatcher" && entry.source
        ? ` [${SOURCE_LABELS[entry.source]}]`
        : "";
    lines.push(`[${formatTime(entry.at)}] ${who}${source}: ${entry.text}`);
  }
  lines.push(
    "",
    "Záznam vznikl jen v zařízení rodiče a nikam se sám neposílal.",
  );
  return lines.join("\n");
}
