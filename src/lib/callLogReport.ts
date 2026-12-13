/**
 * Odeslání záznamů hovorů na server k vylepšení odpovědí
 * dispečera (1.19.1, požadavek Jiřího 13. 12. 2026).
 *
 * - Jen výslovná akce rodiče za PINem (sekce Více → Záznamy
 *   hovorů) s náhledem a zaškrtnutým souhlasem; samo se nikdy
 *   nic neposílá a souhlas platí jen pro jedno odeslání.
 * - Anonymizace před odesláním: jméno ani ID profilu se
 *   neposílají, přesné časy se zkracují na den a v textech se
 *   rediguje jméno profilu, telefon, e-mail a adresa
 *   (lib/privacyGuard). Server anonymizaci zopakuje.
 * - Účel je jen vylepšení odpovědí dispečera; záznamy vidí
 *   jen administrátor a mažou se nejpozději po 180 dnech.
 */
import type { CallLog } from "./callLog";
import { redactForAI } from "./privacyGuard";
import { apiBase } from "./stats";
import { APP_VERSION } from "../data/changelog";

export interface AnonymizedCallLog {
  kind: CallLog["kind"];
  scenarioId?: string;
  scenarioTitle?: string;
  line: string;
  personaName: string;
  /** Jen den hovoru (YYYY-MM-DD), ne přesný čas. */
  day: string;
  provider?: string;
  model?: string;
  route?: CallLog["route"];
  entries: { role: "dispatcher" | "child"; text: string; source?: string }[];
}

export function anonymizeCallLogs(logs: CallLog[]): AnonymizedCallLog[] {
  return logs.map((log) => ({
    kind: log.kind,
    scenarioId: log.scenarioId,
    scenarioTitle: log.scenarioTitle,
    line: log.line,
    personaName: log.personaName,
    day: log.startedAt.slice(0, 10),
    provider: log.provider,
    model: log.model,
    route: log.route,
    entries: log.entries.map((e) => ({
      role: e.role,
      text: redactForAI(e.text, { childName: log.profileName }),
      source: e.source,
    })),
  }));
}

export function callLogReportPreview(logs: CallLog[]): string {
  return anonymizeCallLogs(logs)
    .map((log) =>
      [
        `${log.day} · ${log.kind === "free" ? "volný hovor" : (log.scenarioTitle ?? "scénář")} · linka ${log.line} · ${log.personaName}`,
        ...log.entries.map((e) => `${e.role === "dispatcher" ? log.personaName : "Dítě"}: ${e.text}`),
      ].join("\n"),
    )
    .join("\n\n");
}

export async function sendCallLogReport(
  logs: CallLog[],
  language: string,
  fetchImpl: typeof fetch = fetch,
): Promise<number> {
  const res = await fetchImpl(`${apiBase()}/api/call-log-reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      consent: true,
      purpose: "improve-dispatcher-answers",
      appVersion: APP_VERSION,
      language,
      logs: anonymizeCallLogs(logs),
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: number; error?: string };
  if (!res.ok || data.ok !== true || typeof data.id !== "number") {
    throw new Error(data.error ?? "Odeslání se nezdařilo. Zkuste to prosím znovu.");
  }
  return data.id;
}
