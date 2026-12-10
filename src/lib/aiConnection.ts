/**
 * Diagnostika testu připojení k AI dispečerovi (1.15.3).
 *
 * Test připojení v Nastavení vrací důvod místo pouhého ano/ne, aby
 * rodič věděl, co je špatně a co s tím. Stav AI v Nastavení se
 * odvozuje jen z ověřeného testu — nikdy se netvrdí, že dispečer
 * „odpovídá živě", dokud test skutečně neproběhl úspěšně.
 * Žádný API klíč se tu neukládá ani nevypisuje.
 */

/** Výsledek testu připojení k AI dispečerovi (platí pro všechny poskytovatele, 1.16.0). */
export type AiTestResult =
  | "ok"
  | "invalid-key"
  | "forbidden"
  | "quota"
  | "network"
  | "timeout"
  | "empty"
  | "unknown";

/** Výsledek testu připojení k Gemini (starší název, 1.15.3). */
export type GeminiTestResult = AiTestResult;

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

/** Rada podle důvodu selhání testu připojení ke Groq (1.16.0). */
export const GROQ_TEST_ADVICE: Record<Exclude<AiTestResult, "ok">, string> = {
  "invalid-key":
    "Klíč není platný. Zkontrolujte, že jste vložili celý klíč z console.groq.com/keys — klíče Groq začínají na „gsk_\".",
  forbidden:
    "Klíč je omezený — zkontrolujte klíč a projekt v Groq konzoli.",
  quota: "Vyčerpali jste limit Groq — zkuste to později (podle dokumentace 30 dotazů za minutu a 1 000 za den).",
  network: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  timeout: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  empty: "Nejdřív vložte klíč.",
  unknown:
    "Připojení se nezdařilo z neznámého důvodu — zkuste to znovu, případně zkontrolujte klíč.",
};

/** Rada podle důvodu selhání testu připojení k OpenRouter (1.16.0). */
export const OPENROUTER_TEST_ADVICE: Record<Exclude<AiTestResult, "ok">, string> = {
  "invalid-key":
    "Klíč není platný. Zkontrolujte, že jste vložili celý klíč z openrouter.ai/keys — klíče OpenRouter začínají na „sk-or-\".",
  forbidden:
    "Klíč je omezený — zkontrolujte klíč a nastavení v OpenRouter.",
  quota: "Vyčerpali jste free limit OpenRouter (bez dobití 50 dotazů za den) — zkuste to zítra, nebo dobijte alespoň 10 $.",
  network: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  timeout: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  empty: "Nejdřív vložte klíč.",
  unknown:
    "Připojení se nezdařilo z neznámého důvodu — zkuste to znovu, případně zkontrolujte klíč.",
};

/** Rada podle důvodu selhání testu připojení ke Cloudflare (1.17.0). */
export const CLOUDFLARE_TEST_ADVICE: Record<Exclude<AiTestResult, "ok">, string> = {
  "invalid-key":
    "Token nebo ID účtu není platné. Zkontrolujte, že jste vložili celé ID účtu a celý API token z Cloudflare dashboardu.",
  forbidden:
    "Token nemá oprávnění pro Workers AI — zkontrolujte oprávnění tokenu v Cloudflare dashboardu.",
  quota: "Vyčerpali jste limit Cloudflare (10 000 Neuronů za den) — zkuste to zítra.",
  network: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  timeout: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  empty: "Nejdřív vložte ID účtu a API token.",
  unknown:
    "Připojení se nezdařilo z neznámého důvodu — zkuste to znovu, případně zkontrolujte ID účtu a token.",
};

/** Obecná rada pro ostatní předvolby (1.17.0): Z.ai, SambaNova, NVIDIA, Cohere, OVHcloud. */
export const PRESET_TEST_ADVICE: Record<Exclude<AiTestResult, "ok">, string> = {
  "invalid-key":
    "Klíč není platný. Zkontrolujte, že jste vložili celý klíč od daného poskytovatele.",
  forbidden:
    "Klíč je omezený — zkontrolujte klíč a účet u daného poskytovatele.",
  quota: "Vyčerpali jste limit daného poskytovatele — zkuste to později.",
  network: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  timeout: "Zkontrolujte připojení k internetu a zkuste to znovu.",
  empty: "Nejdřív vložte klíč (u OVHcloud klíč není potřeba).",
  unknown:
    "Připojení se nezdařilo z neznámého důvodu — zkuste to znovu, případně zkontrolujte klíč a model.",
};

/** Rada podle důvodu selhání testu připojení k vlastnímu endpointu (1.17.0). */
export const CUSTOM_TEST_ADVICE: Record<Exclude<AiTestResult, "ok">, string> = {
  "invalid-key":
    "Klíč není platný, nebo endpoint klíč odmítl. Zkontrolujte adresu, klíč i model.",
  forbidden:
    "Endpoint přístup odmítl — zkontrolujte adresu, klíč a oprávnění u svého poskytovatele.",
  quota: "Vyčerpali jste limit svého poskytovatele — zkuste to později.",
  network: "Zkontrolujte připojení k internetu a adresu endpointu a zkuste to znovu.",
  timeout: "Zkontrolujte připojení k internetu a adresu endpointu a zkuste to znovu.",
  empty: "Nejdřív vyplňte adresu endpointu a model.",
  unknown:
    "Připojení se nezdařilo z neznámého důvodu — zkontrolujte, že adresa končí platným API (např. …/v1) a model existuje.",
};
export function formatVerifiedTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString("cs-CZ", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Prague",
  });
}

/**
 * Převede chybu z testu připojení na důvod. Chyby s httpStatus
 * pocházejí z AI API (askGemini/askGroq/askOpenRouter je dál hází);
 * AbortError je timeout; TypeError je chyba fetch/sítě; cokoli
 * jiného je neznámý důvod. Mapování HTTP je stejné pro všechny
 * poskytovatele: 400 neplatný klíč, 403 zakázáno, 429 limit.
 */
export function aiTestResultFromError(err: unknown): Exclude<AiTestResult, "ok" | "empty"> {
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

/** Starší název pro aiTestResultFromError (1.15.3). */
export const geminiTestResultFromError = aiTestResultFromError;
