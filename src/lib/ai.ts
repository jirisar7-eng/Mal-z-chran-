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
 * Bezpečnost (1.10.1, nálezy 1, 2, 7, 9 z auditu; zpřísněno 1.15.4,
 * nález P0): do Gemini jde JEN zredigovaný payload — system prompt,
 * metadata scénáře, schválená odpověď, všechna kontextová pole
 * i historie (privacyGuard.redactForAI). Jméno, telefon a e-mail se
 * redigují VŽDY. Adresa smí do Gemini jen když je AI zapnuté
 * (rozhodnutí Jiřího 10. 12. 2026) — volající předá
 * `settings.allowAddress === true`. API klíč se posílá v hlavičce
 * x-goog-api-key, nikdy v URL.
 * Volající navíc ukládá do historie jen zredigované texty. AI smí jen
 * přeformulovat schválenou předpřipravenou odpověď (approvedReply)
 * a její odpověď se před zobrazením validuje (aiSafety.validateAiReply).
 * Když klíč chybí, AI je vypnuté, volání selže nebo dojde limit (429),
 * volající kód TIŠE spadne na předpřipraveného dispečera podle scénáře
 * — dítě nic nepozná.
 */

export interface AiSettings {
  provider: "gemini" | "off";
  apiKey: string;
  enabled: boolean;
  model: string;
  /**
   * Kdy byl vložený klíč naposledy úspěšně ověřen testem připojení
   * (1.15.3, epoch ms). null / chybí = připojení nebylo ověřeno.
   * Po změně klíče se při uložení vynuluje, aby staré „ověřeno"
   * neplatilo pro jiný klíč.
   */
  lastVerifiedAt?: number | null;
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
  lastVerifiedAt: null,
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
import { redactForAI, redactHistory } from "./privacyGuard";
import type { PrivacySettings } from "./privacyGuard";

/**
 * System prompt pro cvičného dispečera. {scenario} se nahradí popisem
 * aktuální situace (název, popis, číslo). Všechny vstupy — název,
 * popis, schválená odpověď i texty osobnosti — se před vložením
 * zredigují (1.15.4, nález P0): vlastní scénář rodiče může nést
 * osobní údaje v libovolném poli. Jméno, telefon a e-mail se redigují
 * vždy; adresa jen když `settings.allowAddress === true` (AI zapnuté,
 * rozhodnutí Jiřího 10. 12. 2026).
 * Volitelná `persona` (1.9.0) říká AI, jakou roli dispečera hraje.
 * Volitelná `approvedReply` (1.10.1) je schválená předpřipravená
 * odpověď — AI ji smí jen přirozeně přeformulovat, nic k ní nepřidávat.
 * Tón je věcný, klidný a profesionální jako u skutečného dispečera —
 * přeformulování nesmí zlehčovat postup, zdětinšťovat ho ani měnit
 * věcné pokyny.
 */
export function buildSystemPrompt(
  scenarioTitle: string,
  scenarioDescription: string,
  numberName: string,
  number: string,
  persona?: Persona,
  approvedReply?: string,
  settings?: PrivacySettings,
): string {
  const redact = (text: string): string => redactForAI(text, settings);
  const scenario = `${redact(scenarioTitle)} — ${redact(scenarioDescription)} (správné číslo: ${redact(number)} ${redact(numberName)}; 112 funguje vždy)`;
  const personaText = persona
    ? `Hraješ roli: ${redact(persona.name)}, ${redact(persona.title)} (linka ${redact(persona.number)}). ${redact(persona.systemPrompt)} ` +
      `Tvoje uvítací hláška je: „${redact(persona.greeting)}" `
    : "";
  const approvedText = approvedReply
    ? `Odpověz POUZE přirozeným přeformulováním této schválené odpovědi, nic k ní nepřidávej a neměň její význam ani věcné pokyny, nezlehčuj ji a nezdětinšťuj ji: „${redact(approvedReply)}" `
    : "";
  return (
    "Jsi klidný a laskavý cvičný dispečer tísňové linky pro dítě 6–12 let. " +
    "Mluv česky, krátkými jednoduchými větami, max. 2 věty na odpověď. " +
    "Zůstaň věcný, klidný a profesionální jako skutečný dispečer — nezlehčuj postup, nezdětinšťuj ho a neměň věcné pokyny. " +
    `Situace: ${scenario}. ` +
    personaText +
    approvedText +
    "Nikdy neříkej, že voláš doopravdy. " +
    "Neptej se na jméno, adresu ani nic osobního. " +
    "Když dítě neví, uklidni ho a naveď ho. " +
    "Když dítě řekne, že si jen hraje, klidně mu řekni, že trénink je hra a může pokračovat."
  );
}

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function timeoutSignal(timeoutMs: number): { signal: AbortSignal; clear: () => void } {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, clear: () => globalThis.clearTimeout(timer) };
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
    const res = await fetch(`${API_BASE}/${model}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        /* Klíč v hlavičce (1.10.1, nález 9) — nikdy v URL, aby neunikl do logů. */
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: history.map((m) => ({
          role: m.role,
          parts: [{ text: m.text }],
        })),
        generationConfig: { temperature: 0.7, maxOutputTokens: 120 },
      }),
      signal,
    });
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
 * Historie i system prompt se před odesláním vždy zredigují
 * (privacyGuard — obrana do hloubky, i kdyby volající zapomněl,
 * osobní údaje do Gemini nepůjdou). S `settings.allowAddress === true`
 * projde adresa (AI zapnuté); jméno, telefon a e-mail se redigují vždy.
 */
export async function askGemini(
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
  let text = await geminiGenerate(key, model, safeSystemPrompt, safeHistory, 10000);
  if (text === null && model !== GEMINI_FALLBACK_MODEL) {
    text = await geminiGenerate(key, GEMINI_FALLBACK_MODEL, safeSystemPrompt, safeHistory, 10000);
  }
  if (text === null || text.length === 0) throw new Error("Gemini nevrátilo odpověď");
  return text;
}

import type { GeminiTestResult } from "./aiConnection";
import { geminiTestResultFromError } from "./aiConnection";

/**
 * Krátký test připojení: jeden minimální dotaz na Gemini.
 * Vrátí "ok" jen když API odpoví platnou odpovědí, jinak důvod
 * selhání (1.15.3): prázdný klíč, neplatný klíč (400), zakázáno
 * (403), vyčerpaný limit (429), síť, timeout nebo neznámý důvod.
 * Neplatný klíč, limit ani výpadek sítě nikdy nevyhodí výjimku.
 * askGemini (hovor) se nemění — jen test vrací důvod.
 */
export async function testGeminiConnection(apiKey: string): Promise<GeminiTestResult> {
  const key = apiKey.trim();
  if (!key) return "empty";
  try {
    const text = await askGemini(
      key,
      GEMINI_MODEL,
      "Odpovídej jen jedním slovem.",
      [{ role: "user", text: "Odpověz jedním slovem: ano." }],
    );
    return text.length > 0 ? "ok" : "unknown";
  } catch (err) {
    return geminiTestResultFromError(err);
  }
}
