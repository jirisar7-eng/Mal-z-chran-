/**
 * PWA update manager (1.10.1, nález 10; logika vyčleněna 1.15.4;
 * kontrola version.json přidána 1.15.5) — kdy se smí ukázat výzva
 * k aktualizaci.
 *
 * Pravidla:
 * - Nová verze je k dispozici (`needRefresh` z vite-plugin-pwa,
 *   nebo novější verze v `dist/version.json`, který se generuje
 *   při buildu z package.json — viz vite plugin `version-json`
 *   ve vite.config.ts).
 * - Výzva se ukáže JEN na domovské obrazovce — nikdy během tréninku
 *   (číselník, hovor, hodnocení), nikdy na landingu ani na ostatních
 *   obrazovkách. Rozpracovaný scénář se aktualizací nesmí ukončit:
 *   když se nová verze zjistí během tréninku, výzva se jen odloží
 *   a ukáže se až po návratu na domov — stav tréninku se zachová,
 *   protože aktualizace se provede až když ji uživatel sám potvrdí,
 *   a to jen z domova.
 * - „Později" banner schová do příští návštěvy (sessionStorage).
 *
 * Čisté funkce bez DOM — jdou otestovat v Node.
 */

/** Jména obrazovek, na kterých se výzva k aktualizaci smí ukázat. */
import { assetUrl } from "./assetUrl";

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

/**
 * Nová verze je k dispozici z libovolného zdroje (1.15.5): service
 * worker (`needRefresh`) NEBO novější verze ve version.json.
 * Banner se pak řídí stejným pravidlem — jen na domově.
 */
export function resolveUpdateAvailable(
  swNeedRefresh: boolean,
  versionJsonUpdate: boolean,
): boolean {
  return swNeedRefresh || versionJsonUpdate;
}

/** Obsah dist/version.json — verze a označení buildu. */
export interface VersionInfo {
  version: string;
  build: string;
}

/**
 * Ověří tvar version.json (1.15.5). Cokoli jiného než objekt
 * se dvěma neprázdnými řetězci je neplatné — nikdy se podle toho
 * neaktualizuje.
 */
export function parseVersionJson(data: unknown): VersionInfo | null {
  if (typeof data !== "object" || data === null) return null;
  const version = (data as { version?: unknown }).version;
  const build = (data as { build?: unknown }).build;
  if (typeof version !== "string" || version.trim() === "") return null;
  if (typeof build !== "string" || build.trim() === "") return null;
  return { version: version.trim(), build: build.trim() };
}

/**
 * Porovná verze „1.15.5" / „1.15.5 beta" po číselných částech.
 * true = vzdálená verze je novější než ta běžící. Přípony jako
 * „ beta" se ignorují, kratší verze se doplní nulami.
 */
export function isNewerVersion(current: string, remote: string): boolean {
  const parts = (v: string) =>
    v
      .trim()
      .split(/[^0-9]+/)
      .filter((p) => p !== "")
      .map((p) => Number.parseInt(p, 10));
  const a = parts(current);
  const b = parts(remote);
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (y > x) return true;
    if (y < x) return false;
  }
  return false;
}

/**
 * Kontrola nové verze při startu (1.15.5): stáhne version.json z adresáře aplikace (/app/version.json)
 * (vždy čerstvý, bez cache) a porovná s běžící verzí. Při jakémkoli
 * problému (síť, chybějící soubor, neplatný JSON, stejná verze)
 * vrátí false — aplikace běží dál bez výzvy, nikdy nespadne.
 * `fetchFn` je tu jako parametr, aby šla kontrola otestovat
 * bez sítě.
 */
export async function checkVersionJson(
  fetchFn: typeof fetch,
  currentVersion: string,
): Promise<boolean> {
  try {
    const res = await fetchFn(assetUrl("version.json"), { cache: "no-store" });
    if (!res.ok) return false;
    const info = parseVersionJson(await res.json());
    if (info === null) return false;
    return isNewerVersion(currentVersion, info.version);
  } catch {
    return false;
  }
}
