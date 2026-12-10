/**
 * Diagnostika testu připojení k AI dispečerovi (1.15.3).
 *
 * Test připojení v Nastavení vrací důvod místo pouhého ano/ne, aby
 * rodič věděl, co je špatně a co s tím. Stav AI v Nastavení se
 * odvozuje jen z ověřeného testu — nikdy se netvrdí, že dispečer
 * „odpovídá živě", dokud test skutečně neproběhl úspěšně.
 * Žádný API klíč se tu neukládá ani nevypisuje.
 */

/** Výsledek testu připojení k Gemini. */
export type GeminiTestResult =
  | "ok"
  | "invalid-key"
  | "forbidden"
  | "quota"
  | "network"
  | "timeout"
  | "empty"
  | "unknown";

/**
 * Rada podle důvodu selhání testu — přesná znění, která se ukazují
 * v Nastavení místo obecné hlášky. „ok" tu radu nemá.
 */
export const GEMINI_TEST_ADVICE: Record<Exclude<GeminiTestResult, "ok">, string> = {
  "invalid-key":
    "Klíč není platný. Zkontrolujte, že jste vložili celý klíč z Google AI Studia — klíče Gemini začínají na „AIza\".",
  forbidden:
    "Klíč je omezený nebo API není v projektu povolené — zkontrolujte omezení klíče v Google AI Studiu.",
  quota: "Vyčerpali jste free limit — zkuste to později.",
  network: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  timeout: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  empty: "Nejdřív vložte klíč.",
  unknown:
    "Připojení se nezdařilo z neznámého důvodu — zkuste to znovu, případně zkontrolujte klíč.",
};

/** Čas ověření jako HH:MM v Europe/Prague. */
export function formatVerifiedTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString("cs-CZ", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Prague",
  });
}

/**
 * Převede chybu z testu připojení na důvod. Chyby s httpStatus
 * pocházejí z Gemini API (askGemini je dál hází, viz src/lib/ai.ts);
 * AbortError je timeout; TypeError je chyba fetch/sítě; cokoli
 * jiného je neznámý důvod.
 */
export function geminiTestResultFromError(err: unknown): Exclude<GeminiTestResult, "ok" | "empty"> {
  if (err instanceof Error) {
    const status = (err as Error & { httpStatus?: unknown }).httpStatus;
    if (typeof status === "number") {
      if (status === 400) return "invalid-key";
      if (status === 403) return "forbidden";
      if (status === 429) return "quota";
      return "unknown";
    }
    if (err.name === "AbortError") return "timeout";
    if (err instanceof TypeError) return "network";
  }
  return "unknown";
}
