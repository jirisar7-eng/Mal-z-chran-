/**
 * Volba vstupní cesty (1.13.0) — jak chce návštěvník Bezpečně se Samem
 * používat: učit se přímo na webu ("web"), nainstalovat jako PWA
 * ("pwa"), nebo stáhnout APK ("apk").
 *
 * Volba se ukládá lokálně do localStorage pod klíčem `mz_entry_choice`.
 * Při první návštěvě (nic uloženo) se ukáže vstupní stránka s volbou.
 * Jakmile je volba uložená (libovolná ze tří), domovem je vždycky
 * landing z návrhu (HomeScreen) — volba platforem se už nikdy neplete
 * do domovské obrazovky (1.18.1). Nic se nikam neodesílá.
 */

export type EntryChoice = "web" | "pwa" | "apk";

export const ENTRY_CHOICE_KEY = "mz_entry_choice";

const CHOICES: EntryChoice[] = ["web", "pwa", "apk"];

function isEntryChoice(value: unknown): value is EntryChoice {
  return typeof value === "string" && (CHOICES as string[]).includes(value);
}

/** Načte uloženou volbu, nebo null při první návštěvě / poškozené hodnotě. */
export function loadEntryChoice(): EntryChoice | null {
  try {
    const raw = localStorage.getItem(ENTRY_CHOICE_KEY);
    return isEntryChoice(raw) ? raw : null;
  } catch {
    return null;
  }
}

/** Uloží volbu návštěvníka. Selhání úložiště se tiše ignoruje. */
export function saveEntryChoice(choice: EntryChoice): void {
  try {
    localStorage.setItem(ENTRY_CHOICE_KEY, choice);
  } catch {
    /* úložiště nedostupné — volba se prostě nezapamatuje */
  }
}
