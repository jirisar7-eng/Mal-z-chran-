/**
 * Úvodní obrazovka při prvním spuštění (1.18.0) — potvrzení rodiče.
 *
 * Potvrzení se ukládá jen lokálně (localStorage, klíč níže) s číslem
 * verze, pro kterou bylo uděleno. K účtu na serveru se potvrzení
 * nepřiřazuje: backend nemá žádný vhodný mechanismus pro obecnou
 * poznámku k účtu (souhlasy v /api/consent jsou jen pro serverový
 * hovor/ukládání) a nový subsystém kvůli tomu nevzniká — při
 * přihlášení na jiném zařízení se úvodní obrazovka ukáže znovu.
 * To je poctivě napsané i v nápovědě.
 */

export const INTRO_ACK_KEY = "mz_intro_acknowledged";
import { APP_VERSION } from "../data/changelog";

/** Verze, pro kterou platí potvrzení — po změně verze se upozornění ukáže znovu. */
export const INTRO_ACK_VERSION = APP_VERSION;

/** Byla úvodní obrazovka pro tuto verzi už potvrzená? */
export function hasAcknowledgedIntro(): boolean {
  try {
    if (typeof globalThis.localStorage === "undefined") return false;
    return globalThis.localStorage.getItem(INTRO_ACK_KEY) === INTRO_ACK_VERSION;
  } catch {
    return false;
  }
}

/** Uloží potvrzení úvodní obrazovky pro tuto verzi. */
export function acknowledgeIntro(): void {
  try {
    if (typeof globalThis.localStorage === "undefined") return;
    globalThis.localStorage.setItem(INTRO_ACK_KEY, INTRO_ACK_VERSION);
  } catch {
    /* úložiště nedostupné — úvodní obrazovka se ukáže znovu příště */
  }
}

/** Smaže potvrzení (např. pro testy nebo po resetu dat). */
export function clearIntroAcknowledgement(): void {
  try {
    if (typeof globalThis.localStorage === "undefined") return;
    globalThis.localStorage.removeItem(INTRO_ACK_KEY);
  } catch {
    /* nic */
  }
}
