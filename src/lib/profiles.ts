import { knownProgressIds, loadProgress, loadSettings } from "./storage";
import { DEFAULT_THEME, normalizeTheme } from "./theme";
import type { AvatarId, ChildProfile, ProfilesState, Progress, Settings } from "../types";
import { validateProfile, validateProgress } from "./storageValidator";
import { newSynthesisId } from "./ids";

/**
 * Více dětských profilů (1.5.0).
 *
 * - Profily se ukládají do `mz_profiles`, pokrok per profil do
 *   `mz_progress_profiles`. Vše lokálně v localStorage — tento modul sám nic neodesílá.
 * - Migrace: když `mz_profiles` chybí, převede se dosavadní jediné
 *   nastavení (a pokrok) na výchozí profil „p1" — nic se neztratí.
 * - Globální nastavení zařízení (předčítání, klidný režim, AI, STT,
 *   piktogramy) zůstává v `mz_settings` a platí pro všechny profily.
 *   Údaje dítěte (jméno, věk, avatar, adresa, tahák) patří profilu.
 */

export const PROFILES_KEY = "mz_profiles";
export const PROGRESS_BY_PROFILE_KEY = "mz_progress_profiles";
export const DEFAULT_PROFILE_ID = "p1";

/** Nové jedinečné ID profilu SYN-SAM-PROFILE-<uuid> (lib/ids). */
export function newProfileId(): string {
  return newSynthesisId("PROFILE");
}

/** Profil s výchozími (prázdnými) údaji — pro formulář nového dítěte. */
export function blankProfile(): ChildProfile {
  return {
    id: newProfileId(),
    name: "",
    age: null,
    avatar: "sam",
    street: "",
    houseNumber: "",
    city: "",
    placeNote: "",
    access: { state: "neuvedeno", note: "" },
    healthNotes: "",
    healthNotesAllowed: false,
    adultsAtHome: "",
    closeContact: "",
    theme: { ...DEFAULT_THEME },
  };
}

/** Profil z dosavadního nastavení (migrace 1.5.0). */
export function profileFromSettings(s: Settings, id: string, avatar: AvatarId = "sam"): ChildProfile {
  return {
    id,
    name: s.childName || "Dítě",
    age: s.childAge ?? null,
    avatar,
    street: s.street ?? "",
    houseNumber: s.houseNumber ?? "",
    city: s.city ?? "",
    placeNote: s.placeNote ?? "",
    access: { ...(s.access ?? { state: "neuvedeno", note: "" }) },
    healthNotes: s.healthNotesAllowed ? (s.healthNotes ?? "") : "",
    healthNotesAllowed: s.healthNotesAllowed ?? false,
    adultsAtHome: s.adultsAtHome ?? "",
    closeContact: s.closeContact ?? "",
    theme: normalizeTheme(s.theme),
  };
}

/**
 * Doplní chybějící pole profilu výchozími hodnotami (obrana proti
 * starým/ručním datům). Validace (1.10.1): jméno neprázdný string,
 * věk 3–18 (nebo null), avatar jen z povoleného seznamu, typ profilu
 * jen kluk/holka/dospělý, jinak neurčeno (neutrální oslovení).
 */
function normalizeProfile(p: Partial<ChildProfile>): ChildProfile {
  return validateProfile(p);
}

/** Aktivní profil ze stavu (vždy existuje aspoň jeden). */
export function activeProfile(state: ProfilesState): ChildProfile {
  return state.profiles.find((p) => p.id === state.activeId) ?? state.profiles[0];
}

/**
 * Settings pro komponenty: údaje aktivního profilu + globální
 * nastavení zařízení. Komponenty dál pracují jen s `Settings`.
 */
export function profileToSettings(p: ChildProfile, global: Settings): Settings {
  return {
    ...global,
    childName: p.name,
    childAge: p.age,
    street: p.street,
    houseNumber: p.houseNumber,
    city: p.city,
    placeNote: p.placeNote,
    access: { ...p.access },
    healthNotes: p.healthNotes,
    healthNotesAllowed: p.healthNotesAllowed,
    adultsAtHome: p.adultsAtHome,
    closeContact: p.closeContact,
    theme: normalizeTheme(p.theme),
  };
}

/** Přenese pole profilu z uloženého Settings zpět do profilu. */
export function applySettingsToProfile(p: ChildProfile, s: Settings): ChildProfile {
  return {
    ...p,
    name: s.childName,
    age: s.childAge,
    street: s.street,
    houseNumber: s.houseNumber,
    city: s.city,
    placeNote: s.placeNote ?? "",
    access: { ...(s.access ?? p.access) },
    healthNotes: s.healthNotesAllowed ? (s.healthNotes ?? "") : "",
    healthNotesAllowed: s.healthNotesAllowed ?? false,
    adultsAtHome: s.adultsAtHome ?? "",
    closeContact: s.closeContact ?? "",
    theme: normalizeTheme(s.theme),
  };
}

/**
 * Uložení nastavení (vč. adresy a taháku) do AKTIVNÍHO profilu (1.18.9,
 * P1 z auditu): nikdy nevytvoří další profil a nikdy nepřepne aktivní.
 * Když aktivní id v seznamu chybí (poškozená data), opraví se na první
 * profil místo přidání nového.
 */
export function upsertSettingsIntoProfiles(state: ProfilesState, s: Settings): ProfilesState {
  const active = activeProfile(state);
  return {
    profiles: state.profiles.map((p) => (p.id === active.id ? applySettingsToProfile(p, s) : p)),
    activeId: active.id,
  };
}

export function saveProfiles(state: ProfilesState): void {
  // Razítko úpravy pro synchronizaci: změněný profil dostane nový
  // updatedAt, nezměněný si drží svůj (slučování po záznamech).
  try {
    const prevRaw = localStorage.getItem(PROFILES_KEY);
    const prev = prevRaw ? (JSON.parse(prevRaw) as ProfilesState) : null;
    const prevProfiles = Array.isArray(prev?.profiles)
      ? prev.profiles.filter(
          (p) => !!p && typeof p === "object" && typeof p.id === "string",
        )
      : [];
    const prevById = new Map(prevProfiles.map((p) => [p.id, p]));
    const stamped: ProfilesState = {
      ...state,
      profiles: state.profiles.map((p) => {
        const before = prevById.get(p.id);
        const { updatedAt: _u, ...rest } = p;
        const { updatedAt: _bu, ...beforeRest } = before ?? ({} as ChildProfile);
        return before && JSON.stringify(rest) === JSON.stringify(beforeRest)
          ? p
          : { ...p, updatedAt: new Date().toISOString() };
      }),
    };
    localStorage.setItem(PROFILES_KEY, JSON.stringify(stamped));
  } catch {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(state));
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mz-sync-dirty", { detail: "profiles" }));
  }
}

/**
 * Načte profily a Settings aktivního profilu. Při prvním spuštění
 * po aktualizaci na 1.5.0 provede migraci z `mz_settings`.
 */
export function loadProfilesAndSettings(): { profiles: ProfilesState; settings: Settings } {
  const global = loadSettings();
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProfilesState;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        // Duplicitní id (poškozená/starší data) se sloučí — jeden profil
        // na id, jinak by tahák mohl ukazovat data jiného profilu (1.18.9).
        const byId = new Map<string, ChildProfile>();
        // Izolace per záznam + strop (P2-02): poškozený profil
        // nesmí shodit načtení ostatních.
        for (const rawProfile of parsed.profiles.slice(0, 128)) {
          try {
            if (!rawProfile || typeof rawProfile !== "object" || Array.isArray(rawProfile)) {
              continue;
            }
            const p = normalizeProfile(rawProfile);
            if (!byId.has(p.id)) byId.set(p.id, p);
          } catch {
            // Poškozený profil se přeskočí.
          }
        }
        if (byId.size === 0) throw new Error("žádný platný profil");
        const profiles = [...byId.values()];
        const active = profiles.find((p) => p.id === parsed.activeId) ?? profiles[0];
        return {
          profiles: { profiles, activeId: active.id },
          settings: profileToSettings(active, global),
        };
      }
    }
  } catch {
    // Pád na migraci níže — stará data se neztratí, jen se vytvoří výchozí profil.
  }
  const first = profileFromSettings(global, DEFAULT_PROFILE_ID, "sam");
  const state: ProfilesState = { profiles: [first], activeId: first.id };
  saveProfiles(state);
  return { profiles: state, settings: profileToSettings(first, global) };
}

/** Normalizace pokroku jednoho profilu — validace (1.10.1), stejná jako v loadProgress. */
function normalizeProgress(progress: Progress): Progress {
  return validateProgress(progress, knownProgressIds());
}

export function saveProgressByProfile(map: Record<string, Progress>): void {
  localStorage.setItem(PROGRESS_BY_PROFILE_KEY, JSON.stringify(map));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mz-sync-dirty", { detail: "progress" }));
  }
}

/**
 * Načte pokrok per profil. Při prvním spuštění po aktualizaci na 1.5.0
 * se dosavadní pokrok z `mz_progress` převede na výchozí profil „p1".
 */
export function loadProgressByProfile(): Record<string, Progress> {
  try {
    const raw = localStorage.getItem(PROGRESS_BY_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, Progress>;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const out: Record<string, Progress> = {};
        // Izolace per profil + strop (P2-02).
        for (const id of Object.keys(parsed).slice(0, 128)) {
          if (id.length > 200) continue;
          try {
            out[id] = normalizeProgress(parsed[id] ?? {});
          } catch {
            // Poškozený pokrok jednoho profilu nesmí shodit ostatní.
          }
        }
        return out;
      }
    }
  } catch {
    // Pád na migraci níže.
  }
  const legacy = loadProgress();
  if (Object.keys(legacy).length === 0) return {};
  const map = { [DEFAULT_PROFILE_ID]: legacy };
  saveProgressByProfile(map);
  return map;
}

/** Smaže profily i pokrok per profil (součást „Smazat všechna data"). */
export function clearProfilesData(): void {
  localStorage.removeItem(PROFILES_KEY);
  localStorage.removeItem(PROGRESS_BY_PROFILE_KEY);
}
