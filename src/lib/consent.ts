/**
 * Cookies a souhlas s unikátním připojením (1.18.11, změna
 * 1.18.21) + anonymní zdroj návštěvy.
 *
 * Poctivě: žádné cookies třetích stran, žádná reklama, žádný
 * identifikátor osoby ani zařízení. Jediná cookie je nezbytná
 * `mz_cookie_consent`, která si pamatuje volbu rodiče (přijato /
 * odmítnuto) na 12 měsíců, path=/ — sdílí ji prezentační web
 * i aplikace na stejné doméně. Záloha volby je v localStorage
 * (pro prostředí, kde cookie nejde uložit).
 *
 * Souhrnné anonymní statistiky vč. zdroje návštěvy (doména
 * odkazující stránky bez cesty a parametrů + UTM parametry
 * utm_source/medium/campaign, obojí očištěné na bezpečný tvar)
 * běží od 1.18.21 u všech bez souhlasu, bez cookies a bez
 * ukládání IP. Souhlas z této lišty se týká jen denního otisku
 * IP pro unikátní připojení. Ve statistikách se ukazují jen
 * souhrnné počty podle zdroje.
 */

export type CookieConsent = "accepted" | "rejected";

export const CONSENT_COOKIE_NAME = "mz_cookie_consent";
export const CONSENT_STORAGE_KEY = "mz_cookie_consent";
export const CONSENT_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

export interface VisitSource {
  /** Doména odkazující stránky, nebo "direct" (přímá návštěva). */
  referrerDomain: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

/** Přečte volbu z řetězce document.cookie; neplatná/chybějící = null. */
export function parseConsentCookie(cookieString: string): CookieConsent | null {
  for (const part of cookieString.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() !== CONSENT_COOKIE_NAME) continue;
    const value = part.slice(eq + 1).trim();
    if (value === "accepted" || value === "rejected") return value;
    return null;
  }
  return null;
}

/** Aktuální volba: cookie, záložně localStorage; bez volby null. */
export function readConsent(): CookieConsent | null {
  try {
    if (typeof document !== "undefined") {
      const fromCookie = parseConsentCookie(document.cookie ?? "");
      if (fromCookie) return fromCookie;
    }
  } catch { /* pokračujeme zálohou */ }
  try {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored === "accepted" || stored === "rejected") return stored;
  } catch { /* úložiště nedostupné */ }
  return null;
}

/** Uloží volbu do nezbytné cookie (12 měsíců, path=/) + zálohy. */
export function writeConsent(choice: CookieConsent): void {
  try {
    if (typeof document !== "undefined") {
      const secure =
        typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
      document.cookie =
        `${CONSENT_COOKIE_NAME}=${choice}; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
    }
  } catch { /* cookie nejde uložit — záloha níže */ }
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch { /* úložiště nedostupné */ }
}

const UTM_PATTERN = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const DOMAIN_PATTERN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/** UTM hodnota v bezpečném tvaru (malá písmena, max. 64 znaků), jinak undefined. */
export function sanitizeUtm(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const clean = value.trim().toLowerCase();
  return UTM_PATTERN.test(clean) ? clean : undefined;
}

/**
 * Doména odkazující stránky — jen hostname bez www, bez cesty,
 * parametrů a čehokoli dalšího. Prázdný, neplatný nebo vlastní
 * referrer = "direct".
 */
export function referrerDomain(
  referrer: string | null | undefined,
  currentHost?: string,
): string {
  if (!referrer) return "direct";
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (!DOMAIN_PATTERN.test(host) || host.length > 100) return "direct";
    const own = (currentHost ?? "").toLowerCase().replace(/^www\./, "");
    if (own && host === own) return "direct";
    return host;
  } catch {
    return "direct";
  }
}

/** Anonymní zdroj návštěvy z URL parametrů a referreru. */
export function captureSource(
  search: string,
  referrer: string | null | undefined,
  currentHost?: string,
): VisitSource {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const source: VisitSource = { referrerDomain: referrerDomain(referrer, currentHost) };
  const utmSource = sanitizeUtm(params.get("utm_source"));
  const utmMedium = sanitizeUtm(params.get("utm_medium"));
  const utmCampaign = sanitizeUtm(params.get("utm_campaign"));
  if (utmSource) source.utmSource = utmSource;
  if (utmMedium) source.utmMedium = utmMedium;
  if (utmCampaign) source.utmCampaign = utmCampaign;
  return source;
}

/** Zdroj z aktuální stránky (prohlížeč); mimo prohlížeč "direct". */
export function currentSource(): VisitSource {
  try {
    if (typeof location === "undefined") return { referrerDomain: "direct" };
    return captureSource(
      location.search,
      typeof document !== "undefined" ? document.referrer : "",
      location.hostname,
    );
  } catch {
    return { referrerDomain: "direct" };
  }
}

/** Platný tvar zdroje (validace fronty i příchozí události). */
export function isValidVisitSource(value: unknown): value is VisitSource {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.referrerDomain !== "string") return false;
  if (v.referrerDomain !== "direct" && !DOMAIN_PATTERN.test(v.referrerDomain)) return false;
  for (const key of ["utmSource", "utmMedium", "utmCampaign"] as const) {
    if (v[key] !== undefined && (typeof v[key] !== "string" || !UTM_PATTERN.test(v[key] as string))) {
      return false;
    }
  }
  return true;
}
