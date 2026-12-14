/**
 * Oprávnění zařízení (1.20.0) — princip minimálních oprávnění.
 *
 * - Poloha: výchozí vypnutá, jen jednorázově na výslovné vyžádání
 *   rodiče/uživatele v nastavení Oprávnění (tahák/učení polohy).
 *   Nikdy průběžné sledování, žádná poloha na pozadí. Souřadnice
 *   zůstávají v zařízení; na server se neposílají (ani se souhlasem
 *   se synchronizací — poloha do synchronizace nepatří).
 * - Notifikace: jen připomínky/aktualizace po souhlasu v nastavení.
 * - Úložiště: aplikační úložiště + MediaStore/SAF export a systémový
 *   výběr souboru pro import; žádné široké čtení souborů.
 * - Mikrofon/kamera: v APK žádná funkce je nepoužívá, aplikace
 *   oprávnění nemá. Na webu hlasový vstup jen po zapnutí rodičem.
 *
 * Souhlasy v aplikaci (nad systémovým oprávněním) se pamatují
 * jen lokálně v tomto zařízení.
 */
import { androidBridge, isAndroidShell } from "./androidShell";

export type PermissionKind = "location" | "notifications" | "storage" | "microphone" | "camera";
export type PermissionState = "granted" | "denied" | "not_required" | "not_used" | "unknown";

const LOCATION_CONSENT_KEY = "mz_perm_location_consent";
const NOTIFICATIONS_CONSENT_KEY = "mz_perm_notifications_consent";

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(key: string, value: boolean): void {
  try {
    if (value) localStorage.setItem(key, "1");
    else localStorage.removeItem(key);
  } catch {
    // Bez úložiště souhlas prostě nepřežije obnovení stránky.
  }
}

/** Souhlas rodiče/uživatele s jednorázovou polohou; výchozí vypnuto. */
export function locationConsent(): boolean {
  return readFlag(LOCATION_CONSENT_KEY);
}

export function setLocationConsent(value: boolean): void {
  writeFlag(LOCATION_CONSENT_KEY, value);
}

/** Souhlas s notifikacemi (připomínky/aktualizace); výchozí vypnuto. */
export function notificationsConsent(): boolean {
  return readFlag(NOTIFICATIONS_CONSENT_KEY);
}

export function setNotificationsConsent(value: boolean): void {
  writeFlag(NOTIFICATIONS_CONSENT_KEY, value);
}

/** Stav systémového oprávnění; mimo APK poctivě podle prohlížeče. */
export function permissionState(kind: PermissionKind): PermissionState {
  if (isAndroidShell()) {
    const state = androidBridge()?.getPermissionState?.(kind);
    if (state === "granted" || state === "denied" || state === "not_required" || state === "not_used") {
      return state;
    }
    return "unknown";
  }
  if (kind === "storage") return "not_required";
  if (kind === "microphone" || kind === "camera") return "unknown";
  return "unknown";
}

/**
 * Vyžádání systémového oprávnění z výslovné akce v nastavení.
 * V APK systémový dialog obalu, na webu prohlížeč (poloha přes
 * jednorázové zjištění, notifikace přes Notification API).
 * Vrací true, když se žádost spustila; výsledek v APK přijde
 * událostí sam-permission, na webu promissou.
 */
export async function requestPermission(kind: "location" | "notifications"): Promise<boolean> {
  if (isAndroidShell()) {
    return androidBridge()?.requestPermission?.(kind) === true;
  }
  if (kind === "notifications") {
    if (typeof Notification === "undefined") return false;
    try {
      return (await Notification.requestPermission()) === "granted";
    } catch {
      return false;
    }
  }
  const result = await requestLocationOnce();
  return result.ok;
}

export interface LocationResult {
  ok: boolean;
  lat?: number;
  lon?: number;
  accuracy?: number;
  error?: string;
}

/**
 * Jednorázová poloha. Volající musí nejdřív ověřit souhlas
 * v nastavení (locationConsent) — bez něj se sem nevolá.
 * Výsledek se nikam neukládá ani neposílá; zobrazí se rodiči
 * pro tahák/učení a po opuštění stránky zmizí.
 */
export function requestLocationOnce(timeoutMs = 20000): Promise<LocationResult> {
  if (isAndroidShell()) {
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        window.removeEventListener("sam-location", onEvent);
        resolve({ ok: false, error: "timeout" });
      }, timeoutMs);
      const onEvent = (event: Event) => {
        window.clearTimeout(timer);
        window.removeEventListener("sam-location", onEvent);
        const detail = (event as CustomEvent).detail as {
          lat?: number;
          lon?: number;
          accuracy?: number;
          error?: string;
        };
        if (typeof detail?.lat === "number" && typeof detail?.lon === "number") {
          resolve({ ok: true, lat: detail.lat, lon: detail.lon, accuracy: detail.accuracy });
        } else {
          resolve({ ok: false, error: detail?.error ?? "unavailable" });
        }
      };
      window.addEventListener("sam-location", onEvent);
      if (androidBridge()?.getLocationOnce?.() !== true) {
        window.clearTimeout(timer);
        window.removeEventListener("sam-location", onEvent);
        resolve({ ok: false, error: "unavailable" });
      }
    });
  }
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve({ ok: false, error: "unavailable" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          ok: true,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      () => resolve({ ok: false, error: "denied" }),
      { timeout: timeoutMs, maximumAge: 120000 },
    );
  });
}

/**
 * Notifikace (připomínka/aktualizace) jen se souhlasem
 * v nastavení a systémovým oprávněním. Bez souhlasu nic.
 */
export function showAppNotification(title: string, text: string): boolean {
  if (!notificationsConsent()) return false;
  if (isAndroidShell()) {
    return androidBridge()?.showNotification?.(title, text) === true;
  }
  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    try {
      new Notification(title, { body: text });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
