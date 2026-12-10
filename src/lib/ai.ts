/**
 * AI dispečer — Google Gemini, free tier, BYOAI.
 *
 * Rodič vloží vlastní API klíč v Nastavení pro rodiče. Klíč se ukládá JEN
 * lokálně na zařízení (localStorage, stejně jako ostatní nastavení) a posílá
 * se pouze přímo na Google API (generativelanguage.googleapis.com). Žádný
 * klíč není v kódu ani v Gitu.
 *
 * Serverový AI dispečer (varianta B, backend na VPS) je jen volitelná možnost
 * do budoucna — teď není implementovaný, aplikace ho nepotřebuje.
 *
 * Bezpečnost: do promptu se NIKDY neposílá jméno ani adresa dítěte, jen text
 * cvičného hovoru v tomto jednom hovoru. Když klíč chybí, AI je vypnuté,
 * volání selže nebo dojde limit (429), volající kód TIŠE spadne na
 * předpřipraveného dispečera podle scénáře — dítě nic nepozná.
 */

export interface AiSettings {
  provider: "gemini" | "off";
  apiKey: string;
  enabled: boolean;
  model: string;
}

/** Primární model — Gemini 2.5 Flash (free tier). */
export const GEMINI_MODEL = "gemini-2.5-flash";
/** Náhradní model, když 2.5 není dostupný. */
export const GEMINI_FALLBACK_MODEL = "gemini-2.0-flash";

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: "gemini",
  apiKey: "",
  enabled: false,
  model: GEMINI_MODEL,
};

/** AI je použitelné jen když je zapnuté a je vyplněný klíč. */
export function isAiReady(ai: AiSettings | undefined): boolean {
  return !!ai && ai.enabled && ai.provider === "gemini" && ai.apiKey.trim().length > 0;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
}

import type { Persona } from "./personas";

/**
 * System prompt pro cvičného dispečera. {scenario} se nahradí popisem
 * aktuální situace (název, popis, číslo). Žádné osobní údaje se sem
 * nikdy nedostanou — volající předává jen tyto parametry.
 * Volitelná `persona` (1.9.0) říká AI, jakou roli dispečera hraje.
 */
export function buildSystemPrompt(
  scenarioTitle: string,
  scenarioDescription: string,
  numberName: string,
  number: string,
  persona?: Persona,
): string {
  const scenario = `${scenarioTitle} — ${scenarioDescription} (správné číslo: ${number} ${numberName}; 112 funguje vždy)`;
  const personaText = persona
    ? `Hraješ roli: ${persona.name}, ${persona.title} (linka ${persona.number}). ${persona.systemPrompt} ` +
      `Tvoje uvítací hláška je: „${persona.greeting}" `
    : "";
  return (
    "Jsi klidný a laskavý cvičný dispečer tísňové linky pro dítě 6–12 let. " +
    "Mluv česky, krátkými jednoduchými větami, max. 2 věty na odpověď. " +
    `Situace: ${scenario}. ` +
    personaText +
    "Nikdy neříkej, že voláš doopravdy. " +
    "Neptej se na jméno, adresu ani nic osobního. " +
    "Když dítě neví, uklidni ho a naveď ho. " +
    "Když dítě řekne, že si jen hraje, klidně mu řekni, že trénink je hra a může pokračovat."
  );
}

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function timeoutSignal(timeoutMs: number): { signal: AbortSignal; clear: () => void } {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, clear: () => window.clearTimeout(timer) };
}

interface GeminiResponse {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  error?: { status?: string; message?: string };
}

/** Jedno volání Gemini API. Při 404 (model není dostupný) vrátí null, ať volající zkusí náhradní model. */
async function geminiGenerate(
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatMessage[],
  timeoutMs: number,
): Promise<string | null> {
  const { signal, clear } = timeoutSignal(timeoutMs);
  try {
    const res = await fetch(
      `${API_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: history.map((m) => ({
            role: m.role,
            parts: [{ text: m.text }],
          })),
          generationConfig: { temperature: 0.7, maxOutputTokens: 120 },
        }),
        signal,
      },
    );
    if (res.status === 404) return null;
    if (!res.ok) {
      const err = new Error(`Gemini API: HTTP ${res.status}`) as Error & { httpStatus: number };
      err.httpStatus = res.status;
      throw err;
    }
    const data = (await res.json()) as GeminiResponse;
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    return text.trim();
  } finally {
    clear();
  }
}

/**
 * Zeptá se Gemini. Zkusí zadaný model, při 404 náhradní model.
 * Při jakékoli jiné chybě (síť, timeout, 429 limit, neplatný klíč) vyhodí
 * výjimku — volající pak tiše použije předpřipravený text.
 */
export async function askGemini(
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: ChatMessage[],
): Promise<string> {
  const key = apiKey.trim();
  if (!key) throw new Error("Chybí API klíč");
  let text = await geminiGenerate(key, model, systemPrompt, history, 10000);
  if (text === null && model !== GEMINI_FALLBACK_MODEL) {
    text = await geminiGenerate(key, GEMINI_FALLBACK_MODEL, systemPrompt, history, 10000);
  }
  if (text === null || text.length === 0) throw new Error("Gemini nevrátilo odpověď");
  return text;
}

/**
 * Krátký test připojení: jeden minimální dotaz na Gemini.
 * Vrátí true jen když API odpoví platnou odpovědí, jinak false.
 * Neplatný klíč, limit ani výpadek sítě nikdy nevyhodí výjimku.
 */
export async function testGeminiConnection(apiKey: string): Promise<boolean> {
  const key = apiKey.trim();
  if (!key) return false;
  try {
    const text = await askGemini(
      key,
      GEMINI_MODEL,
      "Odpovídej jen jedním slovem.",
      [{ role: "user", text: "Odpověz jedním slovem: ano." }],
    );
    return text.length > 0;
  } catch {
    return false;
  }
}
