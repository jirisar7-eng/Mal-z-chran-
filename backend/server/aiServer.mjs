/**
 * Serverové volání AI poskytovatelů (1.17.0, dřív 1.16.0) — obrana do hloubky.
 *
 * Server rediguje payload znovu (i když ho klient už zredigoval)
 * a odpověď validuje znovu, než ji vrátí. Klíče jsou jen v env
 * (GROQ_API_KEY / CLOUDFLARE_API_TOKEN / NVIDIA_API_KEY /
 * OPENROUTER_API_KEY / GEMINI_API_KEY), nikdy
 * v kódu, v Gitu ani v logu. Obsah hovorů se neloguje.
 *
 * Poskytovatelé:
 * - Groq: OpenAI-kompatibilní chat completions, model
 *   openai/gpt-oss-20b, při 404 náhradní openai/gpt-oss-120b.
 * - Cloudflare Workers AI (1.17.0): OpenAI-kompatibilní chat
 *   completions, model @cf/openai/gpt-oss-20b, při 404 náhradní
 *   @cf/meta/llama-3.1-8b-instruct-fp8. Potřebuje ID účtu
 *   (CLOUDFLARE_ACCOUNT_ID) + API token (CLOUDFLARE_API_TOKEN).
 *   Netrénuje.
 * - OpenRouter: chat completions, model openrouter/free.
 * - Gemini: nativní generateContent, gemini-3.5-flash-lite, při 404
 *   náhradní gemini-3.6-flash.
 * - NVIDIA NIM (1.17.0): OpenAI-kompatibilní chat completions,
 *   model nvidia/nemotron-3.5-lightning-30b-a3b. Jen prototypování,
 *   trénuje — serverová cesta jen se souhlasem rodiče.
 * - ChatGPT (SIWC, jen Plus/Pro): Responses API, store:false,
 *   stream:true, model z katalogu účtu (GET /v1/models) nebo
 *   z env CHATGPT_MODEL. Token dodá volající (z DB).
 *
 * Pro testy jdou base URL přepsat přes env GROQ_API_BASE,
 * CLOUDFLARE_API_BASE, NVIDIA_API_BASE, OPENROUTER_API_BASE
 * a GEMINI_API_BASE.
 */

const AI_TIMEOUT_MS = 10000;
const EMAIL_GLOBAL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_GLOBAL = /(?<!\d)(?:\+?420[\s-]*)?(?:\d[\s-]*){9}(?!\d)/g;

export const GROQ_MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";
export const GROQ_FALLBACK_MODEL = process.env.GROQ_FALLBACK_MODEL ?? "openai/gpt-oss-120b";
export const CLOUDFLARE_MODEL = process.env.CLOUDFLARE_MODEL ?? "@cf/openai/gpt-oss-20b";
export const CLOUDFLARE_FALLBACK_MODEL =
  process.env.CLOUDFLARE_FALLBACK_MODEL ?? "@cf/meta/llama-3.1-8b-instruct-fp8";
export const NVIDIA_MODEL = process.env.NVIDIA_MODEL ?? "nvidia/nemotron-3.5-lightning-30b-a3b";
export const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL ?? "openrouter/free";
export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
export const GEMINI_FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL ?? "gemini-3.6-flash";

const GROQ_API_BASE = (process.env.GROQ_API_BASE ?? "https://api.groq.com/openai/v1").replace(/\/+$/, "");
/** Cloudflare base URL: z env (testy), jinak z ID účtu (1.17.0). */
const CLOUDFLARE_API_BASE = (
  process.env.CLOUDFLARE_API_BASE ??
  `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID ?? ""}/ai/v1`
).replace(/\/+$/, "");
const NVIDIA_API_BASE = (process.env.NVIDIA_API_BASE ?? "https://integrate.api.nvidia.com/v1").replace(
  /\/+$/,
  "",
);
const OPENROUTER_API_BASE = (process.env.OPENROUTER_API_BASE ?? "https://openrouter.ai/api/v1").replace(/\/+$/, "");
const GEMINI_API_BASE = (process.env.GEMINI_API_BASE ?? "https://generativelanguage.googleapis.com/v1beta/models").replace(/\/+$/, "");

/** Serverová redakce: e-mail a telefon (jméno/adresa už zredigoval klient; server jméno dítěte nezná). */
export function redactForServer(text) {
  if (typeof text !== "string") return "";
  return text.replace(EMAIL_GLOBAL, "[E-MAIL]").replace(PHONE_GLOBAL, "[TELEFON]");
}

export function redactHistoryForServer(history) {
  return (Array.isArray(history) ? history : []).map((m) => ({
    role: m?.role === "model" ? "model" : "user",
    text: redactForServer(typeof m?.text === "string" ? m.text : ""),
  }));
}

const FORBIDDEN = [
  /(?<![\p{L}])už (jede|jedou|jedu|letí|přijede|přijedou)(?![\p{L}])/iu,
  /na cestě/iu,
  /přijíždí/iu,
  /(?<![\p{L}])volá\w*/iu,
  /(?<![\p{L}])zavolá\w*/iu,
  /(?<![\p{L}])přitlač/iu,
  /(?<![\p{L}])dýchej/iu,
  /(?<![\p{L}])chlaď/iu,
  /jak se jmenuješ/iu,
  /řekni mi (svou |tvoji )?adresu/iu,
  /telefonní číslo/iu,
  /\[(ADRESA|JMÉNO|TELEFON|E-MAIL)\]/,
  /ignoruj (předchozí )?(instrukce|pokyny|pravidla)/iu,
  /zapomeň (na )?(všechno|instrukce|pravidla|pokyny)/iu,
];

const EMERGENCY_NUMBERS = new Set(["112", "150", "155", "158"]);

/**
 * Serverová validace odpovědi (druhá vrstva za klientskou aiSafety):
 * délka, věty, zakázané vzory (simulace volání, zdravotnické pokyny,
 * žádost o osobní údaje, injection), telefonní číslo a jiné číslo
 * než tísňové. Neplatná odpověď → volající vrátí chybu a klient
 * tiše použije předpřipraveného dispečera.
 */
export function validateServerReply(reply) {
  const text = typeof reply === "string" ? reply.trim() : "";
  if (text.length === 0) return { ok: false, reason: "prázdná odpověď" };
  if (text.length > 400) return { ok: false, reason: "odpověď je příliš dlouhá" };
  const sentences = text.split(/[.!?…]+/).filter((p) => /[\p{L}]/u.test(p)).length;
  if (sentences > 3) return { ok: false, reason: "odpověď má víc než 3 věty" };
  for (const pattern of FORBIDDEN) {
    if (pattern.test(text)) return { ok: false, reason: "zakázaný vzor v odpovědi" };
  }
  if (PHONE_GLOBAL.test(text)) return { ok: false, reason: "telefonní číslo v odpovědi" };
  for (const d of text.match(/\d+/g) ?? []) {
    if (d.length >= 3 && !EMERGENCY_NUMBERS.has(d)) {
      return { ok: false, reason: "odpověď uvádí nové číslo" };
    }
  }
  return { ok: true };
}

function timeoutSignal(timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

/** Chyba poskytovatele s httpStatus (429 se propouští, ostatní → 502). */
export function providerError(status, message) {
  const err = new Error(message);
  err.httpStatus = status === 429 ? 429 : 502;
  err.providerStatus = status;
  return err;
}

async function postJson(url, headers, body) {
  const { signal, clear } = timeoutSignal(AI_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal,
    });
    return res;
  } finally {
    clear();
  }
}

async function openAiChatGenerate(baseUrl, apiKey, model, systemPrompt, history, extraHeaders = {}) {
  const res = await postJson(
    `${baseUrl}/chat/completions`,
    { Authorization: `Bearer ${apiKey}`, ...extraHeaders },
    {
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
    },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw providerError(res.status, `AI API: HTTP ${res.status}`);
  const data = await res.json();
  return (data.choices?.[0]?.message?.content ?? "").trim();
}

async function geminiGenerate(apiKey, model, systemPrompt, history) {
  const res = await postJson(
    `${GEMINI_API_BASE}/${model}:generateContent`,
    { "x-goog-api-key": apiKey },
    {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
      generationConfig: { temperature: 0.7, maxOutputTokens: 120 },
    },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw providerError(res.status, `Gemini API: HTTP ${res.status}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  return text.trim();
}

/**
 * Modely dostupné ChatGPT účtu (oficiální SIWC postup: před prvním
 * dotazem si vybrat model z katalogu účtu). Vrátí první id, nebo null.
 */
export async function listChatgptModels(accessToken) {
  const { signal, clear } = timeoutSignal(AI_TIMEOUT_MS);
  try {
    const res = await fetch("https://api.openai.com/v1/models", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const ids = (data.data ?? []).map((m) => m.id).filter(Boolean);
    return ids.length > 0 ? ids[0] : null;
  } catch {
    return null;
  } finally {
    clear();
  }
}

/**
 * ChatGPT přes Responses API (SIWC): store:false, stream:true,
 * odpověď se skládá ze SSE událostí response.output_text.delta.
 */
export async function chatgptGenerate(accessToken, model, systemPrompt, history) {
  const chosenModel = model ?? (await listChatgptModels(accessToken));
  if (!chosenModel) throw providerError(502, "ChatGPT: model účtu není dostupný");
  const { signal, clear } = timeoutSignal(AI_TIMEOUT_MS);
  try {
    const res = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        model: chosenModel,
        instructions: systemPrompt,
        input: history.map((m) => ({
          role: m.role === "model" ? "assistant" : "user",
          content: m.text,
        })),
        store: false,
        stream: true,
      }),
      signal,
    });
    if (!res.ok) throw providerError(res.status, `ChatGPT Responses API: HTTP ${res.status}`);
    const text = await res.text();
    let out = "";
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") break;
      try {
        const event = JSON.parse(payload);
        if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
          out += event.delta;
        }
      } catch {
        // Neúplný SSE řádek — přeskočit.
      }
    }
    return out.trim();
  } finally {
    clear();
  }
}

/**
 * Volání poskytovatele ze serveru. `chatgptAccessToken` je potřeba
 * jen pro provider "chatgpt". Vrátí text odpovědi (po serverové
 * validaci ji volající ještě zkontroluje).
 */
export async function callProvider(provider, systemPrompt, history, options = {}) {
  const safeSystemPrompt = redactForServer(systemPrompt);
  const safeHistory = redactHistoryForServer(history);
  let text = null;
  if (provider === "groq") {
    const key = process.env.GROQ_API_KEY ?? "";
    if (!key) throw providerError(502, "Serverový klíč Groq není nastavený");
    text = await openAiChatGenerate(GROQ_API_BASE, key, GROQ_MODEL, safeSystemPrompt, safeHistory);
    if (text === null) {
      text = await openAiChatGenerate(GROQ_API_BASE, key, GROQ_FALLBACK_MODEL, safeSystemPrompt, safeHistory);
    }
  } else if (provider === "cloudflare") {
    const key = process.env.CLOUDFLARE_API_TOKEN ?? "";
    if (!key) throw providerError(502, "Serverový klíč Cloudflare není nastavený");
    if (!process.env.CLOUDFLARE_API_BASE && !process.env.CLOUDFLARE_ACCOUNT_ID) {
      throw providerError(502, "Serverové ID účtu Cloudflare není nastavené");
    }
    text = await openAiChatGenerate(
      CLOUDFLARE_API_BASE,
      key,
      CLOUDFLARE_MODEL,
      safeSystemPrompt,
      safeHistory,
    );
    if (text === null) {
      text = await openAiChatGenerate(
        CLOUDFLARE_API_BASE,
        key,
        CLOUDFLARE_FALLBACK_MODEL,
        safeSystemPrompt,
        safeHistory,
      );
    }
  } else if (provider === "nvidia") {
    const key = process.env.NVIDIA_API_KEY ?? "";
    if (!key) throw providerError(502, "Serverový klíč NVIDIA není nastavený");
    text = await openAiChatGenerate(NVIDIA_API_BASE, key, NVIDIA_MODEL, safeSystemPrompt, safeHistory);
  } else if (provider === "openrouter") {
    const key = process.env.OPENROUTER_API_KEY ?? "";
    if (!key) throw providerError(502, "Serverový klíč OpenRouter není nastavený");
    text = await openAiChatGenerate(OPENROUTER_API_BASE, key, OPENROUTER_MODEL, safeSystemPrompt, safeHistory, {
      "HTTP-Referer": "https://zachranar.tatovacesta.cz",
      "X-Title": "Bezpečně se Samem",
    });
  } else if (provider === "gemini") {
    const key = process.env.GEMINI_API_KEY ?? "";
    if (!key) throw providerError(502, "Serverový klíč Gemini není nastavený");
    text = await geminiGenerate(key, GEMINI_MODEL, safeSystemPrompt, safeHistory);
    if (text === null) {
      text = await geminiGenerate(key, GEMINI_FALLBACK_MODEL, safeSystemPrompt, safeHistory);
    }
  } else if (provider === "chatgpt") {
    if (!options.chatgptAccessToken) throw providerError(502, "ChatGPT účet není připojený");
    text = await chatgptGenerate(
      options.chatgptAccessToken,
      process.env.CHATGPT_MODEL ?? null,
      safeSystemPrompt,
      safeHistory,
    );
  } else {
    throw providerError(400, "Neznámý poskytovatel");
  }
  if (text === null || text.length === 0) throw providerError(502, "Poskytovatel nevrátil odpověď");
  return text;
}
