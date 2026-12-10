/**
 * PWA update manager (1.10.1, nález 10; logika vyčleněna 1.15.4) —
 * kdy se smí ukázat výzva k aktualizaci.
 *
 * Pravidla:
 * - Nová verze je k dispozici (`needRefresh` z vite-plugin-pwa).
 * - Výzva se ukáže JEN na domovské obrazovce — nikdy během tréninku
 *   (číselník, hovor, hodnocení), nikdy na landingu ani na ostatních
 *   obrazovkách. Rozpracovaný scénář se aktualizací nesmí ukončit:
 *   stav tréninku se zachová, protože aktualizace se provede až když
 *   ji uživatel sám potvrdí, a to jen z domova.
 * - „Později" banner schová do příští návštěvy (sessionStorage).
 *
 * Čistá funkce bez DOM — jde otestovat v Node.
 */

/** Jména obrazovek, na kterých se výzva k aktualizaci smí ukázat. */
export const UPDATE_BANNER_SCREENS = ["home"] as const;

export function shouldShowUpdateBanner(
  needRefresh: boolean,
  screenName: string,
  dismissed: boolean,
): boolean {
  if (!needRefresh) return false;
  if (dismissed) return false;
  return (UPDATE_BANNER_SCREENS as readonly string[]).includes(screenName);
}
