/**
 * Rodičovský PIN na sekci „Více" (1.18.0) — jediná varianta odemčení
 * (gesto se v 1.18.0 nepřidává).
 *
 * - PIN: 4 číslice, nastaví ho rodič při prvním vstupu do „Více".
 * - Uložení bezpečně: SHA-256 + náhodná sůl, jen v tomto zařízení
 *   (localStorage). PIN se nikam neposílá a v plaintextu se nikde
 *   neukládá — ani v tomto souboru, ani v logu.
 * - Špatný PIN: klidná hláška, bez trestu. Po 5 špatných pokusech
 *   pauza 30 s (MAX_ATTEMPTS / LOCKOUT_MS — stejná čísla jako
 *   v Androidu). Počítadlo se resetuje po správném PINu.
 * - Zapomenutý PIN: reset jen přes přihlášení k rodičovskému účtu
 *   (identitu ověří server přes GET /api/auth/me, viz serverAi.ts
 *   fetchMe — žádný nový endpoint); bez účtu jen vymazání dat
 *   aplikace. Obojí je napsané v nápovědě (Pro rodiče, Soukromí).
 * - Odemčení platí jen do zavření aplikace (sessionStorage) —
 *   při dalším spuštění je „Více" zase zamčené.
 * - Trénink ani tahák se nezamykají — dítě se ke cvičení dostane
 *   vždy bez PINu.
 */

export const PIN_KEY = "mz_parent_pin";
export const PIN_FAILURES_KEY = "mz_parent_pin_failures";
export const PIN_UNLOCKED_SESSION_KEY = "mz_pin_unlocked";
export const PIN_LENGTH = 4;
/** Po tolika špatných pokusech za sebou přijde pauza. */
export const MAX_ATTEMPTS = 5;
/** Délka pauzy po 5 špatných pokusech (ms). */
export const LOCKOUT_MS = 30_000;

export function isValidPinFormat(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

function readJson<T>(key: string): T | null {
  try {
    if (typeof globalThis.localStorage === "undefined") return null;
    const raw = globalThis.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    if (typeof globalThis.localStorage === "undefined") return;
    globalThis.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* úložiště nedostupné — PIN pak nejde uložit ani ověřit */
  }
}

function removeKey(key: string): void {
  try {
    if (typeof globalThis.localStorage === "undefined") return;
    globalThis.localStorage.removeItem(key);
  } catch {
    /* nic */
  }
}

function randomSalt(): string {
  try {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
  }
}

/** SHA-256 jako hex; bez WebCrypto (starý prohlížeč) vyhodí chybu. */
export async function sha256Hex(text: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("Hashování PINu není v tomto prohlížeči dostupné.");
  const data = new TextEncoder().encode(text);
  const digest = await subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

interface StoredPin {
  salt: string;
  hash: string;
}

interface Failures {
  count: number;
  lockedUntil: number;
}

/** Je PIN nastavený? (Poškozený záznam se bere jako nenastavený.) */
export function isPinSet(): boolean {
  const stored = readJson<StoredPin>(PIN_KEY);
  return !!stored && typeof stored.salt === "string" && typeof stored.hash === "string";
}

/** Uloží nový PIN (přepíše starý) a vynuluje počítadlo pokusů. */
export async function setPin(pin: string): Promise<void> {
  if (!isValidPinFormat(pin)) throw new Error("PIN musí mít právě 4 číslice.");
  const salt = randomSalt();
  const hash = await sha256Hex(`${salt}:${pin}`);
  writeJson(PIN_KEY, { salt, hash } satisfies StoredPin);
  writeJson(PIN_FAILURES_KEY, { count: 0, lockedUntil: 0 } satisfies Failures);
}

/** Smaže PIN i počítadlo pokusů (reset po ověření přes účet). */
export function clearPin(): void {
  removeKey(PIN_KEY);
  removeKey(PIN_FAILURES_KEY);
  try {
    if (typeof globalThis.sessionStorage !== "undefined") {
      globalThis.sessionStorage.removeItem(PIN_UNLOCKED_SESSION_KEY);
    }
  } catch {
    /* nic */
  }
}

function readFailures(): Failures {
  const f = readJson<Failures>(PIN_FAILURES_KEY);
  if (!f || typeof f.count !== "number" || typeof f.lockedUntil !== "number") {
    return { count: 0, lockedUntil: 0 };
  }
  return f;
}

/** Kolik sekund pauzy ještě zbývá (0 = žádná pauza). `nowMs` jen pro testy. */
export function lockoutSecondsLeft(nowMs: number = Date.now()): number {
  const f = readFailures();
  if (f.lockedUntil <= nowMs) return 0;
  return Math.ceil((f.lockedUntil - nowMs) / 1000);
}

/** Kolik špatných pokusů za sebou už bylo (0 po správném PINu). */
export function failedAttempts(): number {
  return readFailures().count;
}

export interface VerifyResult {
  ok: boolean;
  /** Probíhá pauza po 5 pokusech — zadávat teď nejde. */
  locked: boolean;
  /** Sekund pauzy zbývá (jen když locked). */
  lockedSecondsLeft: number;
  /** Kolik pokusů zbývá do pauzy (jen když !ok a !locked). */
  attemptsLeft: number;
}

/**
 * Ověří PIN. Při úspěchu vynuluje počítadlo a vrátí ok. Při
 * neúspěchu počítadlo zvýší; po 5. pokusu nastaví pauzu 30 s.
 * Během pauzy se PIN vůbec neověřuje (ani správný).
 */
export async function verifyPin(pin: string, nowMs: number = Date.now()): Promise<VerifyResult> {
  const locked = lockoutSecondsLeft(nowMs);
  if (locked > 0) {
    return { ok: false, locked: true, lockedSecondsLeft: locked, attemptsLeft: 0 };
  }
  const stored = readJson<StoredPin>(PIN_KEY);
  if (!stored) {
    return { ok: false, locked: false, lockedSecondsLeft: 0, attemptsLeft: MAX_ATTEMPTS };
  }
  const hash = await sha256Hex(`${stored.salt}:${pin}`);
  if (hash === stored.hash) {
    writeJson(PIN_FAILURES_KEY, { count: 0, lockedUntil: 0 } satisfies Failures);
    return { ok: true, locked: false, lockedSecondsLeft: 0, attemptsLeft: MAX_ATTEMPTS };
  }
  const count = readFailures().count + 1;
  const lockedUntil = count >= MAX_ATTEMPTS ? nowMs + LOCKOUT_MS : 0;
  writeJson(PIN_FAILURES_KEY, { count, lockedUntil } satisfies Failures);
  if (lockedUntil > 0) {
    return { ok: false, locked: true, lockedSecondsLeft: LOCKOUT_MS / 1000, attemptsLeft: 0 };
  }
  return { ok: false, locked: false, lockedSecondsLeft: 0, attemptsLeft: MAX_ATTEMPTS - count };
}

/** Je „Více" v této relaci odemčené (platí jen do zavření aplikace)? */
export function isSessionUnlocked(): boolean {
  try {
    if (typeof globalThis.sessionStorage === "undefined") return false;
    return globalThis.sessionStorage.getItem(PIN_UNLOCKED_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Zruší odemčení relace (1.18.9, P2 z auditu): App to volá při
 * každém startu, takže odemčení nepřežije reload stránky — po
 * obnovení je „Více" zase zamčené a PIN se zadává znovu.
 */
export function clearSessionUnlocked(): void {
  try {
    if (typeof globalThis.sessionStorage === "undefined") return;
    globalThis.sessionStorage.removeItem(PIN_UNLOCKED_SESSION_KEY);
  } catch {
    /* nic */
  }
}

/** Označí „Více" za odemčené do zavření aplikace. */
export function markSessionUnlocked(): void {
  try {
    if (typeof globalThis.sessionStorage === "undefined") return;
    globalThis.sessionStorage.setItem(PIN_UNLOCKED_SESSION_KEY, "1");
  } catch {
    /* nic */
  }
}
