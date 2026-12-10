/**
 * AI poskytovatelé — společný dispatcher (1.16.0).
 *
 * Přímá cesta (telefon → poskytovatel): Gemini (stávající askGemini
 * v ai.ts), Groq a OpenRouter. Všichni tři přes OpenAI-kompatibilní
 * chat completions (Groq i OpenRouter) nebo nativní Gemini API.
 * Klíč je vždy jen v zařízení (BYOAI) a posílá se v hlavičce
 * Authorization: Bearer (Groq/OpenRouter) nebo x-goog-api-key
 * (Gemini), nikdy v URL ani v logu.
 *
 * Bezpečnost — stejné pojistky jako u Gemini (1.10.1, 1.15.4):
 * celý payload se před odesláním rediguje (privacyGuard — jméno,
 * telefon a e-mail vždy; adresa jen když `settings.allowAddress`),
 * odpověď se před zobrazením validuje (aiSafety) a při jakékoli
 * chybě volající TIŠE spadne na předpřipraveného dispečera.
 *
 * Groq (ověřeno z oficiální dokumentace 10. 12. 2026):
 * POST https://api.groq.com/openai/v1/chat/completions, modely
 * openai/gpt-oss-20b (primární) a openai/gpt-oss-120b (náhradní při
 * 404), oba Production. Limity podle dokumentace dnes 30/min
 * a 1 000/den na model; podle zpráv se od 14. 12. 2026 limity mění
 * — v nápovědě se to píše poctivě jako neověřené. Klíč zdarma
 * z console.groq.com/keys, free tier bez platební metody. OAuth
 * u Groq neexistuje — jen klíč.
 *
 * OpenRouter (ověřeno z oficiální dokumentace, aktualizováno
 * 2026-12-03): POST https://openrouter.ai/api/v1/chat/completions,
 * model openrouter/free (router automaticky vybere free model —
 * katalog :free modelů rotuje, proto pevné ID nedáváme). Limity:
 * bez dobití 20/min a 50/den; po dobití alespoň 10 $ 20/min
 * a 1 000/den; počítá se na dotazy, den je UTC, neúspěšné dotazy
 * se počítají. OAuth pro API neexistuje — jen klíč sk-or-….
 */

import {
  GEMINI_FALLBACK_MODEL,
  GROQ_FALLBACK_MODEL,
  GROQ_MODEL,
  OPENROUTER_MODEL,
  askGemini,
  keyForProvider,
  modelForProvider,
} from "./ai";
import type { AiProvider, AiSettings, ChatMessage } from "./ai";
import { aiTestResultFromError } from "./aiConnection";
import type { AiTestResult } from "./aiConnection";
import { redactForAI, redactHistory } from "./privacyGuard";
import type { PrivacySettings } from "./privacyGuard";

export { GROQ_MODEL, GROQ_FALLBACK_MODEL, OPENROUTER_MODEL };

const AI_TIMEOUT_MS = 10000;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

function timeoutSignal(timeoutMs: number): { signal: AbortSignal; clear: () => void } {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, clear: () => globalThis.clearTimeout(timer) };
}

interface OpenAiChatResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

/**
 * Jedno volání OpenAI-kompatibilního chat completions endpointu.
 * Při 404 (model není dostupný) vrátí null, ať volající zkusí
 * náhradní model. Při jiné chybě vyhodí výjimku s httpStatus —
 * volající pak tiše použije předpřipravený text.
 */
async function openAiChatGenerate(
  url: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatMessage[],
  extraHeaders: Record<string, string>,
  timeoutMs: number,
): Promise<string | null> {
  const { signal, clear } = timeoutSignal(timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        /* Klíč v hlavičce Authorization: Bearer — nikdy v URL, aby neunikl do logů. */
        Authorization: `Bearer ${apiKey}`,
        ...extraHeaders,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          ...history.map((m) => ({
            role: m.role === "model" ? "assistant" : "user",
            content: m.text,
          })),
        ],
        temperature: 0.7,
        max_tokens: 120,
      }),
      signal,
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      const err = new Error(`AI API: HTTP ${res.status}`) as Error & { httpStatus: number };
      err.httpStatus = res.status;
      throw err;
    }
    const data = (await res.json()) as OpenAiChatResponse;
    const text = data.choices?.[0]?.message?.content ?? "";
    return text.trim();
  } finally {
    clear();
  }
}

/**
 * Zeptá se Groq. Zkusí zadaný model, při 404 náhradní model
 * (openai/gpt-oss-120b). Historie i system prompt se před odesláním
 * vždy zredigují (obrana do hloubky, stejně jako u Gemini).
 */
export async function askGroq(
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatMessage[],
  settings?: PrivacySettings,
): Promise<string> {
  const key = apiKey.trim();
  if (!key) throw new Error("Chybí API klíč");
  const safeSystemPrompt = redactForAI(systemPrompt, settings);
  const safeHistory = redactHistory(history, settings);
  let text = await openAiChatGenerate(
    GROQ_API_URL,
    key,
    model,
    safeSystemPrompt,
    safeHistory,
    {},
    AI_TIMEOUT_MS,
  );
  if (text === null && model !== GROQ_FALLBACK_MODEL) {
    text = await openAiChatGenerate(
      GROQ_API_URL,
      key,
      GROQ_FALLBACK_MODEL,
      safeSystemPrompt,
      safeHistory,
      {},
      AI_TIMEOUT_MS,
    );
  }
  if (text === null || text.length === 0) throw new Error("Groq nevrátilo odpověď");
  return text;
}

/**
 * Zeptá se OpenRouter (model openrouter/free — router vybere free
 * model). Bez náhradního modelu: router sám řeší dostupnost.
 */
export async function askOpenRouter(
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatMessage[],
  settings?: PrivacySettings,
): Promise<string> {
  const key = apiKey.trim();
  if (!key) throw new Error("Chybí API klíč");
  const safeSystemPrompt = redactForAI(systemPrompt, settings);
  const safeHistory = redactHistory(history, settings);
  const referer =
    typeof globalThis.window !== "undefined" && globalThis.window.location
      ? globalThis.window.location.origin
      : "https://zachranar.tatovacesta.cz";
  const text = await openAiChatGenerate(
    OPENROUTER_API_URL,
    key,
    model,
    safeSystemPrompt,
    safeHistory,
    { "HTTP-Referer": referer, "X-Title": "Malý záchranář" },
    AI_TIMEOUT_MS,
  );
  if (text === null || text.length === 0) throw new Error("OpenRouter nevrátil odpověď");
  return text;
}

/**
 * Společný dispatcher přímé cesty (1.16.0): podle
 * `ai.provider` zavolá Gemini, Groq nebo OpenRouter. Poskytovatel
 * "off" (nebo chybějící klíč) vyhodí výjimku — volající pak tiše
 * použije předpřipraveného dispečera. Redakce, validace odpovědi
 * i tichý fallback zůstávají na volajícím (CallScreen/FreeCallScreen),
 * stejně jako u askGemini.
 */
export async function askAi(
  ai: AiSettings,
  systemPrompt: string,
  history: ChatMessage[],
  privacy?: PrivacySettings,
): Promise<string> {
  const provider: AiProvider = ai.provider ?? "off";
  const key = keyForProvider(ai);
  const model = modelForProvider(ai);
  if (provider === "gemini") {
    return askGemini(key, model, systemPrompt, history, privacy);
  }
  if (provider === "groq") {
    return askGroq(key, model, systemPrompt, history, privacy);
  }
  if (provider === "openrouter") {
    return askOpenRouter(key, model, systemPrompt, history, privacy);
  }
  throw new Error("AI dispečer je vypnutý");
}

/** Krátký test připojení ke Groq: jeden minimální dotaz, vrátí důvod selhání. */
export async function testGroqConnection(apiKey: string): Promise<AiTestResult> {
  const key = apiKey.trim();
  if (!key) return "empty";
  try {
    const text = await askGroq(key, GROQ_MODEL, "Odpovídej jen jedním slovem.", [
      { role: "user", text: "Odpověz jedním slovem: ano." },
    ]);
    return text.length > 0 ? "ok" : "unknown";
  } catch (err) {
    return aiTestResultFromError(err);
  }
}

/** Krátký test připojení k OpenRouter: jeden minimální dotaz, vrátí důvod selhání. */
export async function testOpenRouterConnection(apiKey: string): Promise<AiTestResult> {
  const key = apiKey.trim();
  if (!key) return "empty";
  try {
    const text = await askOpenRouter(key, OPENROUTER_MODEL, "Odpovídej jen jedním slovem.", [
      { role: "user", text: "Odpověz jedním slovem: ano." },
    ]);
    return text.length > 0 ? "ok" : "unknown";
  } catch (err) {
    return aiTestResultFromError(err);
  }
}

/** Test připojení podle poskytovatele (1.16.0). */
export async function testAiConnection(
  provider: AiProvider,
  apiKey: string,
): Promise<AiTestResult> {
  if (provider === "groq") return testGroqConnection(apiKey);
  if (provider === "openrouter") return testOpenRouterConnection(apiKey);
  const { testGeminiConnection } = await import("./ai");
  return testGeminiConnection(apiKey);
}

/** Zda má daný poskytovatel v nastavení vyplněný klíč. */
export function hasProviderKey(ai: AiSettings | undefined, provider: AiProvider): boolean {
  if (!ai) return false;
  if (provider === "groq") return (ai.groqApiKey ?? "").trim().length > 0;
  if (provider === "openrouter") return (ai.openRouterApiKey ?? "").trim().length > 0;
  if (provider === "gemini") return (ai.apiKey ?? "").trim().length > 0;
  return false;
}

/** Gemini náhradní model — re-export pro volající, kteří chtějí fallback explicitně. */
export { GEMINI_FALLBACK_MODEL };
