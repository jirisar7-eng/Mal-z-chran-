/**
 * Odeslání záznamů hovorů na server k vylepšení odpovědí
 * dispečera (1.19.1, požadavek Jiřího 13. 12. 2026).
 *
 * - Jen výslovná akce rodiče za PINem (sekce Více → Záznamy
 *   hovorů) s náhledem a zaškrtnutým souhlasem; samo se nikdy
 *   nic neposílá a souhlas platí jen pro jedno odeslání.
 * - Anonymizace před odesláním (P1-01, silná redakce): jméno
 *   ani ID profilu se neposílají, přesné časy se zkracují na
 *   den a v textech i názvu scénáře se rediguje jméno profilu,
 *   adresa, PSČ, škola, datum a mezinárodní telefony
 *   (lib/privacyGuard redactStrong — adresa vždy, bez výjimky
 *   pro AI). Vlastní scénář rodiče se posílá bez názvu i bez
 *   ID: název může nést osobní údaj a ID je identifikátor
 *   z tohoto zařízení; vestavěný scénář drží jen své veřejné
 *   ID z katalogu. Server anonymizaci zopakuje.
 * - Účel je jen vylepšení odpovědí dispečera; záznamy vidí
 *   jen administrátor a mažou se nejpozději po 180 dnech.
 */
import type { CallLog } from "./callLog";
import { redactStrong } from "./privacyGuard";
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

/** Veřejná ID vestavěných scénářů (katalog src/data/scenarios). */
const BUILTIN_SCENARIO_IDS = new Set([
  "pozar", "uraz", "bezvedomi", "ztraceny", "nehoda", "cizinec",
  "popalenina", "krvaceni", "plyn", "rodic-nedoma", "alergie",
  "bourka", "cizinec-odvoz", "dite-samo-doma", "dusi-se",
  "kousnuti", "otrava", "porezani", "sikana", "topi-se",
  "vloupani", "zachvat", "zlomenina",
]);

export function anonymizeCallLogs(logs: CallLog[]): AnonymizedCallLog[] {
  return logs.map((log) => {
    const builtin =
      log.kind === "scenario" &&
      typeof log.scenarioId === "string" &&
      BUILTIN_SCENARIO_IDS.has(log.scenarioId);
    const settings = { childName: log.profileName };
    return {
      kind: log.kind,
      // Vlastní scénář: bez ID i bez názvu (P1-01).
      scenarioId: builtin ? log.scenarioId : undefined,
      scenarioTitle:
        builtin && log.scenarioTitle
          ? redactStrong(log.scenarioTitle, settings)
          : undefined,
      line: log.line,
      personaName: redactStrong(log.personaName, settings),
      day: log.startedAt.slice(0, 10),
      provider: log.provider,
      model: log.model,
      route: log.route,
      entries: log.entries.map((e) => ({
        role: e.role,
        text: redactStrong(e.text, settings),
        source: e.source,
      })),
    };
  });
}

export function callLogReportPreview(logs: CallLog[]): string {
  return anonymizeCallLogs(logs)
    .map((log) =>
      [
        `${log.day} · ${log.kind === "free" ? "volný hovor" : (log.scenarioTitle ?? "vlastní scénář")} · linka ${log.line} · ${log.personaName}`,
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
