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
 * SEC-062 (1.18.21) — BLOCKED: přesun session do HttpOnly cookie
 * zatím NENÍ hotový. Důvod: klient běží i jako PWA/plain web
 * s nastavitelnou adresou backendu (apiBase může být jiný origin),
 * přihlášení má víc cest (heslo, passkey, Google kód, ChatGPT),
 * které dnes vrací Bearer token, a cookie by vyžadovala současně
 * same-origin nasazení, CSRF ochranu všech mutujících endpointů,
 * migraci existujících session a kompatibilitu starých klientů —
 * to nejde bezpečně udělat jako dílčí oprava bez rozbití
 * přihlášení. Mitigace teď: CSP meta v index.html, bezpečnostní
 * hlavičky backendu, zákaz rámování API, no-referrer, session
 * token jen jako otisk v DB a smazání session při smazání
 * lokálních dat / ověření e-mailu / resetu. Zbývající krok:
 * navrhnout cookie session (HttpOnly, Secure, SameSite=Lax,
 * CSRF token pro mutace) jako samostatnou verzi se same-origin
 * předpokladem a přechodným obdobím pro Bearer klienty.
 *
 * Reset hesla e-mailem (1.18.16): odkaz s tokenem chodí, jen
 * když je na serveru nastavené odesílání e-mailů (SMTP) — server
 * v odpovědi na požadavek poctivě řekne, jestli odkaz odešel,
 * nebo se požadavek jen uložil. Odkaz z e-mailu (?reset=<token>)
 * otevře Účet rodiče s formulářem nového hesla.
 *
 * Ověření e-mailu (1.18.17, P1-3): registrace/přihlášení/me
 * vrací emailVerified; ověřovací odkaz z e-mailu (#overeni=<token>,
 * fragment — token nejde na server ani do logů)
 * otevře Účet rodiče a ověření dokončí přes
 * POST /api/auth/verify-email {token}. Znovu poslat ověření jde
 * přes POST /api/auth/resend-verification {email} — zpráva ze
 * serveru je poctivá podle nastaveného odesílání e-mailů, klient
 * odeslání nikdy netvrdí sám od sebe.
 */

import { redactHistory } from "./privacyGuard";
import type { PrivacySettings } from "./privacyGuard";
import type { ChatMessage } from "./ai";
import { safetyReplyFor } from "./safetyCore";

const SESSION_KEY = "mz_server_session";

/**
 * Verze podmínek užití pro souhlas při registraci (UCET-027).
 * Musí sedět se serverem (TERMS_VERSION v server/auth.mjs)
 * a s textem podmínek; při změně podmínek se zvedne na obou
 * stranách současně.
 */
export const TERMS_VERSION = "podminky-2026-12-14";

/**
 * Poctivá hláška při výpadku sítě/serveru (UCET-028) — nikdy
 * syrové anglické „Failed to fetch" z prohlížeče.
 */
export const NETWORK_ERROR_MESSAGE =
  "Server teď neodpovídá — zkontrolujte připojení a zkuste to znovu. Trénink funguje i bez účtu.";

/** fetch, který síťovou chybu přeloží na českou hlášku (UCET-028). */
export async function fetchOrNetworkError(
  input: string,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }
}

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

const KNOWN_ACCOUNT_EMAIL_KEY = "mz_account_email";

/**
 * E-mail účtu, který se v tomto zařízení už registroval nebo
 * přihlásil (UCET-026): po odhlášení tak obrazovka účtu poctivě
 * řekne „účet je známý, nejste přihlášeni" místo dojmu, že účet
 * neexistuje. Maže se při smazání účtu ze serveru.
 */
export function getKnownAccountEmail(): string | null {
  try {
    if (typeof globalThis.localStorage === "undefined") return null;
    return globalThis.localStorage.getItem(KNOWN_ACCOUNT_EMAIL_KEY);
  } catch {
    return null;
  }
}

export function setKnownAccountEmail(email: string | null): void {
  try {
    if (typeof globalThis.localStorage === "undefined") return;
    if (email) globalThis.localStorage.setItem(KNOWN_ACCOUNT_EMAIL_KEY, email);
    else globalThis.localStorage.removeItem(KNOWN_ACCOUNT_EMAIL_KEY);
  } catch {
    // Uložení selhalo — stav účtu se pak ukáže jako neznámý.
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
  const res = await fetchOrNetworkError(`${apiBase}${path}`, {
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
  const res = await fetchOrNetworkError(`${apiBase}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const data = (await res.json().catch(() => ({ ok: false, error: "Neplatná odpověď serveru." }))) as T;
  return { status: res.status, data };
}

export interface ParentAuthResult {
  /** Registrace (1.18.17): šel ověřovací e-mail do fronty? null = server neřekl. */
  verificationEmailQueued: boolean | null;
  token: string;
  email: string;
  /** true/false = server stav ověření e-mailu řekl; null = neřekl (starší backend). */
  emailVerified: boolean | null;
  /** Poctivá zpráva serveru (např. o odeslání ověřovacího e-mailu), když ji poslal. */
  message: string | null;
}

function authResult(
  data: {
    token?: string;
    email?: string;
    emailVerified?: unknown;
    verificationEmailQueued?: unknown;
    message?: unknown;
  },
  fallbackEmail: string,
): ParentAuthResult {
  return {
    token: data.token as string,
    email: data.email ?? fallbackEmail,
    emailVerified: typeof data.emailVerified === "boolean" ? data.emailVerified : null,
    verificationEmailQueued:
      typeof data.verificationEmailQueued === "boolean" ? data.verificationEmailQueued : null,
    message: typeof data.message === "string" && data.message.trim() ? data.message : null,
  };
}

/**
 * Registrace rodiče: e-mail + heslo (min. 8 znaků) + výslovný
 * souhlas s podmínkami užití (UCET-027). Bez souhlasu registraci
 * odmítne klient i server (400 terms_not_accepted). Vrátí session
 * token a stav ověření e-mailu.
 */
export async function registerParent(
  apiBase: string,
  email: string,
  password: string,
  termsAccepted: boolean,
  language?: "cs" | "sk",
  parentGuardianDeclaration?: boolean,
): Promise<ParentAuthResult> {
  if (!termsAccepted) {
    throw new Error("Účet jde založit, jen když souhlasíte s podmínkami užití.");
  }
  if (parentGuardianDeclaration === false) {
    throw new Error("Účet zakládá jen dospělý rodič nebo zákonný zástupce.");
  }
  const { status, data } = await postJson<{
    ok: boolean;
    token?: string;
    email?: string;
    emailVerified?: unknown;
    verificationEmailQueued?: unknown;
    message?: unknown;
    error?: string;
  }>(apiBase, "/api/auth/register", {
    email,
    password,
    termsAccepted: true,
    termsVersion: TERMS_VERSION,
    // Jazyk ověřovacího e-mailu (1.18.21).
    language: language === "sk" ? "sk" : "cs",
    // Prohlášení zákonného zástupce (evidence souhlasu rodiče;
    // ČR do 15 let, SR do 16 let — čl. 8 GDPR).
    parentGuardianDeclaration: parentGuardianDeclaration === true,
  });
  if (status !== 201 || !data.ok || !data.token) {
    throw new Error(data.error ?? "Registrace se nezdařila.");
  }
  setSessionToken(data.token);
  setKnownAccountEmail(email);
  return authResult(data, email);
}

/** Přihlášení rodiče. Vrátí session token a stav ověření e-mailu. */
export async function loginParent(
  apiBase: string,
  email: string,
  password: string,
): Promise<ParentAuthResult> {
  const { status, data } = await postJson<{
    ok: boolean;
    token?: string;
    email?: string;
    emailVerified?: unknown;
    message?: unknown;
    error?: string;
  }>(apiBase, "/api/auth/login", { email, password });
  if (status !== 200 || !data.ok || !data.token) {
    throw new Error(data.error ?? "Přihlášení se nezdařilo.");
  }
  setSessionToken(data.token);
  setKnownAccountEmail(data.email ?? email);
  return authResult(data, email);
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
  role: "user" | "admin";
  /** true/false = server stav řekl; null = neřekl (starší backend). */
  emailVerified: boolean | null;
  serverConsent: boolean;
  syncConsent: boolean;
  chatgptConnected: boolean;
} | null> {
  const token = getSessionToken();
  if (!token) return null;
  try {
    const { status, data } = await getJson<{
      ok: boolean;
      email?: string;
      role?: string;
      emailVerified?: unknown;
      serverConsent?: boolean;
      syncConsent?: boolean;
      chatgptConnected?: boolean;
    }>(apiBase, "/api/auth/me", token);
    if (status === 401) {
      // Stará session už neplatí (např. ověření e-mailu na serveru
      // všechny sessiony zrušilo) — token z zařízení smažeme, aby
      // UI netvrdilo přihlášení, které server odmítá.
      setSessionToken(null);
      return null;
    }
    if (status !== 200 || !data.ok || !data.email) return null;
    return {
      email: data.email,
      role: data.role === "admin" ? "admin" : "user",
      emailVerified: typeof data.emailVerified === "boolean" ? data.emailVerified : null,
      serverConsent: data.serverConsent === true,
      syncConsent: data.syncConsent === true,
      chatgptConnected: data.chatgptConnected === true,
    };
  } catch {
    return null;
  }
}

/**
 * Požadavek na reset hesla. Zpráva ze serveru je poctivá podle
 * toho, jestli je na serveru nastavené odesílání e-mailů —
 * existenci účtu nikdy neprozradí.
 */
export async function requestPasswordReset(apiBase: string, email: string, language?: "cs" | "sk"): Promise<string> {
  const { data } = await postJson<{ ok: boolean; message?: string; error?: string }>(
    apiBase,
    "/api/auth/reset-request",
    { email, language: language === "sk" ? "sk" : "cs" },
  );
  if (!data.ok) throw new Error(data.error ?? "Požadavek se nezdařil.");
  return data.message ?? "Požadavek uložen.";
}

/** Dokončení resetu hesla tokenem z e-mailového odkazu (1.18.16). */
export async function completePasswordReset(
  apiBase: string,
  token: string,
  newPassword: string,
): Promise<void> {
  const { status, data } = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/auth/reset",
    { token, newPassword },
  );
  if (status !== 200 || !data.ok) {
    throw new Error(data.error ?? "Reset hesla se nezdařil.");
  }
}

/**
 * Token z odkazu ?reset=<token> (1.18.16): App ho z adresy hned
 * uklidí a uloží sem (sessionStorage — jen tahle záložka), aby
 * přežil rodičovský PIN na cestě do Účtu rodiče. Po dokončení
 * resetu se maže; nikam jinam se neposílá než na /api/auth/reset.
 */
const PENDING_RESET_KEY = "mz_pending_reset";
let pendingResetMemory: string | null = null;

export function savePendingResetToken(token: string): void {
  pendingResetMemory = token;
  try {
    globalThis.sessionStorage?.setItem(PENDING_RESET_KEY, token);
  } catch {
    // sessionStorage nedostupné — token drží paměť stránky.
  }
}

export function peekPendingResetToken(): string | null {
  if (pendingResetMemory) return pendingResetMemory;
  try {
    return globalThis.sessionStorage?.getItem(PENDING_RESET_KEY) ?? null;
  } catch {
    return null;
  }
}

export function clearPendingResetToken(): void {
  pendingResetMemory = null;
  try {
    globalThis.sessionStorage?.removeItem(PENDING_RESET_KEY);
  } catch {
    // Není co mazat.
  }
}

/**
 * Dokončení ověření e-mailu tokenem z e-mailového odkazu
 * (#overeni=<token>, 1.18.17): POST /api/auth/verify-email {token}.
 * Backend vrací 200 {ok, email, emailVerified:true, role} BEZ
 * session — po ověření ruší všechny dosavadní sessiony účtu,
 * takže se rodič musí přihlásit znovu; stará session dá 401.
 */
export async function verifyEmail(
  apiBase: string,
  token: string,
): Promise<{
  email: string | null;
  emailVerified: true;
  role: "user" | "admin" | null;
  message: string | null;
}> {
  const { status, data } = await postJson<{
    ok: boolean;
    email?: string;
    emailVerified?: unknown;
    role?: unknown;
    message?: unknown;
    error?: string;
  }>(apiBase, "/api/auth/verify-email", { token });
  if (status !== 200 || !data.ok) {
    throw new Error(data.error ?? "Ověření e-mailu se nezdařilo.");
  }
  return {
    email: typeof data.email === "string" && data.email ? data.email : null,
    emailVerified: true,
    role: data.role === "admin" ? "admin" : data.role === "user" ? "user" : null,
    message: typeof data.message === "string" && data.message.trim() ? data.message : null,
  };
}

/**
 * Znovu poslat ověřovací e-mail (1.18.17):
 * POST /api/auth/resend-verification {email}. Zpráva ze serveru
 * je poctivá podle toho, jestli je na serveru nastavené odesílání
 * e-mailů — existenci ani stav účtu klient sám netvrdí.
 */
export async function resendVerification(apiBase: string, email: string, language?: "cs" | "sk"): Promise<string> {
  const { data } = await postJson<{ ok: boolean; message?: unknown; error?: string }>(
    apiBase,
    "/api/auth/resend-verification",
    { email, language: language === "sk" ? "sk" : "cs" },
  );
  if (!data.ok) throw new Error(data.error ?? "Požadavek se nezdařil.");
  return typeof data.message === "string" && data.message.trim()
    ? data.message
    : "Požadavek jsme přijali. Pokud účet s tímto e-mailem existuje a e-mail zatím není ověřený, ověřovací odkaz přijde e-mailem — jen když je na serveru nastavené odesílání e-mailů.";
}

/**
 * Token z odkazu #overeni=<token> (1.18.17): stejně jako reset —
 * App ho z adresy hned uklidí a uloží sem (sessionStorage), aby
 * přežil rodičovský PIN na cestě do Účtu rodiče. Po ověření se
 * maže; nikam jinam se neposílá než na /api/auth/verify-email.
 */
const PENDING_VERIFY_KEY = "mz_pending_verify";
let pendingVerifyMemory: string | null = null;

export function savePendingVerifyToken(token: string): void {
  pendingVerifyMemory = token;
  try {
    globalThis.sessionStorage?.setItem(PENDING_VERIFY_KEY, token);
  } catch {
    // sessionStorage nedostupné — token drží paměť stránky.
  }
}

export function peekPendingVerifyToken(): string | null {
  if (pendingVerifyMemory) return pendingVerifyMemory;
  try {
    return globalThis.sessionStorage?.getItem(PENDING_VERIFY_KEY) ?? null;
  } catch {
    return null;
  }
}

export function clearPendingVerifyToken(): void {
  pendingVerifyMemory = null;
  try {
    globalThis.sessionStorage?.removeItem(PENDING_VERIFY_KEY);
  } catch {
    // Není co mazat.
  }
}

/**
 * Dva samostatné souhlasy zákonného zástupce (1.18.22):
 * server_ai = serverová cesta AI dispečera, sync_storage =
 * ukládání a synchronizace dat dítěte. Odvolání sync_storage na
 * serveru okamžitě maže synchronizované dokumenty.
 */
export type ConsentKind = "server_ai" | "sync_storage" | "vault_storage";

export async function setConsent(
  apiBase: string,
  kind: ConsentKind,
  consent: boolean,
  consentVersion?: string,
  language?: "cs" | "sk",
): Promise<void> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const { status, data } = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/consent",
    {
      kind,
      consent,
      consentVersion,
      // Evidence souhlasu (čl. 7 odst. 1 GDPR): jazyk/země textu
      // a prohlášení zákonného zástupce. Udělení bez prohlášení
      // server odmítne; odvolání jde vždy.
      language: language === "sk" ? "sk" : "cs",
      country: language === "sk" ? "sk" : "cz",
      parentGuardianDeclaration: consent === true ? true : undefined,
    },
    token,
  );
  if (status !== 200 || !data.ok) throw new Error(data.error ?? "Souhlas se nepodařilo uložit.");
}

/** Souhlas se serverovým hovorem (zákonný zástupce). */
export async function setServerConsent(
  apiBase: string,
  consent: boolean,
  language?: "cs" | "sk",
): Promise<void> {
  return setConsent(apiBase, "server_ai", consent, undefined, language);
}

/**
 * Výmaz celého účtu ze serveru (1.20.0 GDPR): opětovné ověření
 * heslem účtu a opsáním e-mailu. Maže i trezor a synchronizovaná
 * data; zůstanou jen anonymní souhrny a audit bez obsahu.
 */
export async function deleteMyServerData(
  apiBase: string,
  password: string,
  confirmEmail: string,
): Promise<void> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const { status, data } = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/account/delete",
    { password, confirmEmail },
    token,
  );
  if (status !== 200 || !data.ok) throw new Error(data.error ?? "Výmaz se nezdařil.");
  setSessionToken(null);
  setKnownAccountEmail(null);
}

/** Export celého účtu (1.20.0 GDPR) po opětovném ověření heslem. */
export async function exportMyAccountData(
  apiBase: string,
  password: string,
): Promise<unknown> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const { status, data } = await postJson<{ ok: boolean; error?: string }>(
    apiBase,
    "/api/account/export",
    { password },
    token,
  );
  if (status !== 200 || !data.ok) throw new Error(data.error ?? "Export se nezdařil.");
  return data;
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
 * souhlas zákonného zástupce, rodič je přihlášený (session token
 * v zařízení) a e-mail účtu je ověřený (SEC-022, 1.18.21).
 * Server to kontroluje znovu (403 email_not_verified) — tohle je
 * jen UI brána, aby neověřený účet serverovou cestu vůbec
 * nenabízel a vysvětlení bylo vidět v nastavení.
 */
export function isServerAiReady(ai: {
  serverMode?: boolean;
  serverConsent?: boolean;
  accountEmailVerified?: boolean;
}): boolean {
  return (
    ai.serverMode === true &&
    ai.serverConsent === true &&
    ai.accountEmailVerified === true &&
    getSessionToken() !== null
  );
}

/**
 * Chytrý dispatcher hovoru (1.16.0): když je serverová cesta
 * použitelná, zkusí nejdřív server; když server selže (nebude,
 * vyprší session, chybí klíč), tiše spadne na přímou cestu.
 * Když selže i ta, vyhodí výjimku — volající pak tiše použije
 * předpřipraveného dispečera.
 */
/**
 * Kontext pro serverový system prompt (P0 1.18.9): klient na server
 * posílá jen personaId/line/language z allowlistu, nikdy vlastní
 * system prompt — ten si server staví sám. Přímá cesta dál používá
 * lokálně sestavený systemPrompt.
 */
export interface ServerAiContext {
  personaId?: string;
  line?: string;
  language?: "cs" | "sk";
  /**
   * Scénářový krok (P1-03): jen ID vestavěného scénáře, kroku
   * a index odpovědi. Schválenou odpověď si server najde ve
   * svém katalogu a význam odpovědi AI vůči ní zvaliduje —
   * text schválené odpovědi klient neposílá (nešel by věřit).
   * Vlastní scénář ani volný hovor ID neposílají; server pak
   * validuje ekvivalentem volného hovoru.
   */
  scenarioId?: string;
  stepId?: string;
  optionIndex?: number;
}

export async function askAiSmart(
  ai: import("./ai").AiSettings,
  systemPrompt: string,
  history: ChatMessage[],
  privacy?: PrivacySettings,
  context?: ServerAiContext,
): Promise<string> {
  /* Safety Core P0: brána před oběma cestami. S1–S4 vrací pevný
     text a AI (server ani přímá cesta) se vůbec nevolá. */
  const safetyReply = safetyReplyFor(
    history.filter((m) => m.role === "user").map((m) => m.text),
    context?.language ?? privacy?.language,
  );
  if (safetyReply) return safetyReply;
  if (isServerAiReady(ai)) {
    try {
      return await askServerAi(
        getApiBase(ai.apiBase),
        ai.serverProvider ?? "groq",
        { ...context, language: context?.language ?? privacy?.language },
        history,
        privacy,
      );
    } catch (e) {
      // SEC-022: neověřený účet serverová cesta odmítla — přímou
      // cestou se to tiše neobchází, hovor spadne na
      // předpřipraveného dispečera a rodič vidí vysvětlení
      // v nastavení serverové cesty.
      if ((e as { code?: string })?.code === "email_not_verified") throw e;
      // Server neběží nebo odmítl jinak — zkusit přímou cestu.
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
  context: ServerAiContext,
  history: ChatMessage[],
  privacy?: PrivacySettings,
): Promise<string> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejste přihlášeni k serveru");
  // P0 1.18.9: žádný klientský systemPrompt na server — jen
  // personaId/line/language z allowlistu, prompt staví server.
  const safeHistory = redactHistory(history, privacy);
  const { status, data } = await postJson<{
    ok: boolean;
    reply?: string;
    error?: string;
    code?: string;
  }>(
    apiBase,
    "/api/ai/chat",
    {
      provider,
      personaId: context.personaId,
      line: context.line,
      language: context.language ?? privacy?.language,
      scenarioId: context.scenarioId,
      stepId: context.stepId,
      optionIndex: context.optionIndex,
      history: safeHistory,
    },
    token,
  );
  if (status !== 200 || !data.ok || typeof data.reply !== "string" || data.reply.trim().length === 0) {
    const err = new Error(
      data.code === "email_not_verified"
        ? "Serverová cesta AI je nedostupná, dokud neověříte e-mail účtu odkazem z e-mailu."
        : (data.error ?? `Server AI: HTTP ${status}`),
    ) as Error & { httpStatus: number; code?: string };
    err.httpStatus = status;
    err.code = data.code;
    throw err;
  }
  return data.reply;
}
