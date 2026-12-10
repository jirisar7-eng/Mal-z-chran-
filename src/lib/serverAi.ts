/**
 * Serverová cesta AI dispečera (1.17.0, dřív 1.16.0) — klient.
 *
 * Telefon → backend na serveru → poskytovatel. Backend volá poskytovatele
 * svým serverovým klíčem z env (GROQ_API_KEY / CLOUDFLARE_API_TOKEN /
 * NVIDIA_API_KEY / OPENROUTER_API_KEY / GEMINI_API_KEY) nebo přes
 * připojený ChatGPT účet rodiče (SIWC).
 *
 * Serveroví poskytovatelé (1.17.0): Groq a Cloudflare primárně
 * (netrénují); Gemini, NVIDIA a OpenRouter jen se souhlasem rodiče
 * a s varováním v nastavení — můžou trénovat na datech, nebo to
 * není ověřené.
 *
 * Podmínky použití (vynucuje je i server, tady jen UI brána):
 * - přihlášený účet rodiče (e-mail + heslo, session token),
 * - souhlas zákonného zástupce se serverovým hovorem/ukládáním.
 * Bez přihlášení nebo bez souhlasu serverová cesta neběží — hovor
 * jede přímou cestou (askAi) nebo předpřipraveným dispečerem.
 *
 * Session token je uložený jen v tomto zařízení (localStorage) a
 * posílá se v hlavičce Authorization: Bearer. Heslo se nikam
 * neukládá. Obsah hovorů ani klíče se nelogují — ani na klientu,
 * ani na serveru.
 *
 * Reset hesla e-mailem ZATÍM NEBĚŽÍ (není SMTP): požadavek se jen
 * zapíše na server a odkaz přijde, až bude odesílání e-mailů
 * nastavené. UI to říká poctivě (viz SettingsAi a TermsScreen).
 */

import { redactForAI, redactHistory } from "./privacyGuard";
import type { PrivacySettings } from "./privacyGuard";
import type { ChatMessage } from "./ai";

const SESSION_KEY = "mz_server_session";

/** Base URL backendu: z nastavení, jinak stejný origin jako web. */
export function getApiBase(apiBase?: string): string {
  const base = (apiBase ?? "").trim().replace(/\/+$/, "");
  return base;
}

/** Session token z tohoto zařízení (null = nepřihlášeno). */
export function getSessionToken(): string | null {
  try {
    if (typeof globalThis.localStorage === "undefined") return null;
    return globalThis.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSessionToken(token: string | null): void {
  try {
    if (typeof globalThis.localStorage === "undefined") return;
    if (token) globalThis.localStorage.setItem(SESSION_KEY, token);
    else globalThis.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Uložení selhalo — přihlášení pak neplatí, server to odmítne.
  }
}

export interface ServerApiError {
  ok: false;
  error: string;
}

async function postJson<T>(
  apiBase: string,
  path: string,
  body: unknown,
  token?: string | null,
): Promise<{ status: number; data: T }> {
  const res = await fetch(`${apiBase}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({ ok: false, error: "Neplatná odpověď serveru." }))) as T;
  return { status: res.status, data };
}

async function getJson<T>(
  apiBase: string,
  path: string,
  token?: string | null,
): Promise<{ status: number; data: T }> {
  const res = await fetch(`${apiBase}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const data = (await res.json().catch(() => ({ ok: false, error: "Neplatná odpověď serveru." }))) as T;
  return { status: res.status, data };
}

/** Registrace rodiče: e-mail + heslo (min. 8 znaků). Vrátí session token. */
export async function registerParent(
  apiBase: string,
  email: string,
  password: string,
): Promise<{ token: string; email: string }> {
  const { status, data } = await postJson<{ ok: boolean; token?: string; email?: string; error?: string }>(
    apiBase,
    "/api/auth/register",
    { email, password },
  );
  if (status !== 201 || !data.ok || !data.token) {
    throw new Error(data.error ?? "Registrace se nezdařila.");
  }
  setSessionToken(data.token);
  return { token: data.token, email: data.email ?? email };
}

/** Přihlášení rodiče. Vrátí session token. */
export async function loginParent(
  apiBase: string,
  email: string,
  password: string,
): Promise<{ token: string; email: string }> {
  const { status, data } = await postJson<{ ok: boolean; token?: string; email?: string; error?: string }>(
    apiBase,
    "/api/auth/login",
    { email, password },
  );
  if (status !== 200 || !data.ok || !data.token) {
    throw new Error(data.error ?? "Přihlášení se nezdařilo.");
  }
  setSessionToken(data.token);
  return { token: data.token, email: data.email ?? email };
}

/** Odhlášení (smaže session na serveru i v zařízení). */
export async function logoutParent(apiBase: string): Promise<void> {
  const token = getSessionToken();
  try {
    if (token) await postJson(apiBase, "/api/auth/logout", {}, token);
  } catch {
    // I když server neodpoví, token v zařízení smažeme.
  }
  setSessionToken(null);
}

/** Kdo je přihlášený (e-mail, souhlas, ChatGPT) — null když nikdo. */
export async function fetchMe(apiBase: string): Promise<{
  email: string;
  serverConsent: boolean;
  chatgptConnected: boolean;
} | null> {
  const token = getSessionToken();
  if (!token) return null;
  try {
    const { status, data } = await getJson<{
      ok: boolean;
      email?: string;
      serverConsent?: boolean;
      chatgptConnected?: boolean;
    }>(apiBase, "/api/auth/me", token);
    if (status !== 200 || !data.ok || !data.email) return null;
    return {
      email: data.email,
      serverConsent: data.serverConsent === true,
      chatgptConnected: data.chatgptConnected === true,
    };
  } catch {
    return null;
  }
}

/** Požadavek na reset hesla. Poctivě: e-mail zatím neběží (není SMTP) — požadavek se jen zapíše. */
export async function requestPasswordReset(apiBase: string, email: string): Promise<string> {
  const { data } = await postJson<{ ok: boolean; message?: string; error?: string }>(
    apiBase,
    "/api/auth/reset-request",
    { email },
  );
  if (!data.ok) throw new Error(data.error ?? "Požadavek se nezdařil.");
  return data.message ?? "Požadavek uložen.";
}

/** Souhlas se serverovým hovorem/ukládáním (zákonný zástupce). */
export async function setServerConsent(apiBase: string, consent: boolean): Promise<void> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const { status, data } = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/consent",
    { consent },
    token,
  );
  if (status !== 200 || !data.ok) throw new Error(data.error ?? "Souhlas se nepodařilo uložit.");
}

/** Výmaz všech dat účtu ze serveru (odvolání souhlasu + GDPR výmaz). */
export async function deleteMyServerData(apiBase: string): Promise<void> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const { status, data } = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/account/delete",
    {},
    token,
  );
  if (status !== 200 || !data.ok) throw new Error(data.error ?? "Výmaz se nezdařil.");
  setSessionToken(null);
}

/** Stav připojení ChatGPT účtu na serveru. */
export async function fetchChatgptStatus(apiBase: string): Promise<{ connected: boolean; email?: string }> {
  const token = getSessionToken();
  if (!token) return { connected: false };
  try {
    const { status, data } = await getJson<{ ok: boolean; connected?: boolean; email?: string }>(
      apiBase,
      "/api/oauth/chatgpt/status",
      token,
    );
    if (status !== 200 || !data.ok) return { connected: false };
    return { connected: data.connected === true, email: data.email };
  } catch {
    return { connected: false };
  }
}

/** URL pro připojení ChatGPT účtu (otevře se v prohlížeči). */
export async function getChatgptAuthorizeUrl(apiBase: string): Promise<string> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const { status, data } = await getJson<{ ok: boolean; authorizeUrl?: string; error?: string }>(
    apiBase,
    "/api/oauth/chatgpt/authorize",
    token,
  );
  if (status !== 200 || !data.ok || !data.authorizeUrl) {
    throw new Error(data.error ?? "Připojení ChatGPT se nezdařilo.");
  }
  return data.authorizeUrl;
}

/** Odpojení ChatGPT účtu (smaže tokeny na serveru). */
export async function disconnectChatgpt(apiBase: string): Promise<void> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const { status, data } = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/oauth/chatgpt/disconnect",
    {},
    token,
  );
  if (status !== 200 || !data.ok) throw new Error(data.error ?? "Odpojení se nezdařilo.");
}

/**
 * Serverová cesta je použitelná jen když je zapnutá, je udělený
 * souhlas zákonného zástupce a rodič je přihlášený (session token
 * v zařízení). Server to kontroluje znovu — tohle je jen UI brána.
 */
export function isServerAiReady(ai: {
  serverMode?: boolean;
  serverConsent?: boolean;
}): boolean {
  return ai.serverMode === true && ai.serverConsent === true && getSessionToken() !== null;
}

/**
 * Chytrý dispatcher hovoru (1.16.0): když je serverová cesta
 * použitelná, zkusí nejdřív server; když server selže (nebude,
 * vyprší session, chybí klíč), tiše spadne na přímou cestu.
 * Když selže i ta, vyhodí výjimku — volající pak tiše použije
 * předpřipraveného dispečera.
 */
export async function askAiSmart(
  ai: import("./ai").AiSettings,
  systemPrompt: string,
  history: ChatMessage[],
  privacy?: PrivacySettings,
): Promise<string> {
  if (isServerAiReady(ai)) {
    try {
      return await askServerAi(
        getApiBase(ai.apiBase),
        ai.serverProvider ?? "groq",
        systemPrompt,
        history,
        privacy,
      );
    } catch {
      // Server neběží nebo odmítl — zkusit přímou cestu.
    }
  }
  const { askAi } = await import("./aiProviders");
  return askAi(ai, systemPrompt, history, privacy);
}

/**
 * Hovor přes server (1.17.0): POST /api/ai/chat s Bearer session.
 * Payload se rediguje i na klientu (obrana do hloubky — server
 * rediguje i validuje znovu). Při jakékoli chybě vyhodí výjimku
 * s httpStatus — volající pak tiše použije předpřipraveného
 * dispečera (nebo přímou cestu, když server neběží).
 */
export async function askServerAi(
  apiBase: string,
  provider: "gemini" | "groq" | "cloudflare" | "nvidia" | "openrouter" | "chatgpt",
  systemPrompt: string,
  history: ChatMessage[],
  privacy?: PrivacySettings,
): Promise<string> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejste přihlášeni k serveru");
  const safeSystemPrompt = redactForAI(systemPrompt, privacy);
  const safeHistory = redactHistory(history, privacy);
  const { status, data } = await postJson<{ ok: boolean; reply?: string; error?: string }>(
    apiBase,
    "/api/ai/chat",
    { provider, systemPrompt: safeSystemPrompt, history: safeHistory },
    token,
  );
  if (status !== 200 || !data.ok || typeof data.reply !== "string" || data.reply.trim().length === 0) {
    const err = new Error(data.error ?? `Server AI: HTTP ${status}`) as Error & { httpStatus: number };
    err.httpStatus = status;
    throw err;
  }
  return data.reply;
}
