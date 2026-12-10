/**
 * Průvodce pro rodiče (1.18.3) — stav v localStorage.
 *
 * - Nabídne se jen jednou, po úvodní obrazovce při prvním spuštění
 *   (App: hned po potvrzení „Přečetl jsem, rozumím"). Kdo ho tehdy
 *   přeskočí nebo zavře, už se mu sám nenabízí — ale postup (krok)
 *   zůstává uložený a pokračovat jde kdykoli z nápovědy
 *   (Začínáme → Průvodce pro rodiče).
 * - Po dokončení všech 7 kroků se už sám nenabízí vůbec; z nápovědy
 *   si ho rodič může projít znovu od začátku.
 * - Všechno jen lokálně, nic se neposílá na server — stejně jako
 *   potvrzení úvodní obrazovky (lib/intro.ts).
 */

export const GUIDE_STEP_KEY = "mz_parents_guide_step";
export const GUIDE_DONE_KEY = "mz_parents_guide_done";
export const GUIDE_OFFERED_KEY = "mz_parents_guide_offered";
/** Počet kroků průvodce — musí sedět s GUIDE_STEPS v data/parentsGuideSteps.ts. */
export const GUIDE_TOTAL_STEPS = 7;

function readKey(key: string): string | null {
  try {
    if (typeof globalThis.localStorage === "undefined") return null;
    return globalThis.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeKey(key: string, value: string): void {
  try {
    if (typeof globalThis.localStorage === "undefined") return;
    globalThis.localStorage.setItem(key, value);
  } catch {
    /* úložiště nedostupné — průvodce se pak nabídne znovu příště */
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

/** Krok, od kterého se dá pokračovat (0–6). Poškozená hodnota = 0. */
export function loadGuideStep(): number {
  const raw = readKey(GUIDE_STEP_KEY);
  if (raw === null) return 0;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0 || n >= GUIDE_TOTAL_STEPS) return 0;
  return n;
}

/** Uloží krok, na kterém rodič skončil (0–6, mimo rozsah se ořízne). */
export function saveGuideStep(step: number): void {
  const clamped = Math.max(0, Math.min(GUIDE_TOTAL_STEPS - 1, Math.floor(step)));
  writeKey(GUIDE_STEP_KEY, String(clamped));
}

/** Je průvodce dokončený (všech 7 kroků)? */
export function isGuideDone(): boolean {
  return readKey(GUIDE_DONE_KEY) === "1";
}

/** Označí průvodce za dokončený a smaže uložený krok (příště od začátku). */
export function markGuideDone(): void {
  writeKey(GUIDE_DONE_KEY, "1");
  removeKey(GUIDE_STEP_KEY);
}

/** Už se průvodce po úvodní obrazovce jednou nabídl? */
export function hasGuideBeenOffered(): boolean {
  return readKey(GUIDE_OFFERED_KEY) === "1";
}

/** Poznamená, že se průvodce nabídl (nabídka je jen jednou). */
export function markGuideOffered(): void {
  writeKey(GUIDE_OFFERED_KEY, "1");
}

/**
 * Má se průvodce sám nabídnout? Jen když ještě nebyl dokončený
 * a ještě se nikdy nenabídl. App navíc vyžaduje potvrzenou úvodní
 * obrazovku — bez ní se průvodce nenabízí vůbec.
 */
export function shouldOfferGuide(): boolean {
  return !isGuideDone() && !hasGuideBeenOffered();
}

/** Smaže celý stav průvodce (pro testy nebo po resetu dat). */
export function clearGuideProgress(): void {
  removeKey(GUIDE_STEP_KEY);
  removeKey(GUIDE_DONE_KEY);
  removeKey(GUIDE_OFFERED_KEY);
}
