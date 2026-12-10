import { loadProgress, loadSettings } from "./storage";
import { DEFAULT_THEME, normalizeTheme } from "./theme";
import { isValidAudience } from "./audience";
import type { AvatarId, ChildProfile, ProfilesState, Progress, Settings } from "../types";

/**
 * Více dětských profilů (1.5.0).
 *
 * - Profily se ukládají do `mz_profiles`, pokrok per profil do
 *   `mz_progress_profiles`. Vše lokálně, nic neopouští zařízení.
 * - Migrace: když `mz_profiles` chybí, převede se dosavadní jediné
 *   nastavení (a pokrok) na výchozí profil „p1" — nic se neztratí.
 * - Globální nastavení zařízení (předčítání, klidný režim, AI, STT,
 *   piktogramy) zůstává v `mz_settings` a platí pro všechny profily.
 *   Údaje dítěte (jméno, věk, avatar, adresa, tahák) patří profilu.
 */

export const PROFILES_KEY = "mz_profiles";
export const PROGRESS_BY_PROFILE_KEY = "mz_progress_profiles";
export const DEFAULT_PROFILE_ID = "p1";

let idCounter = 0;

/** Nové jedinečné id profilu. */
export function newProfileId(): string {
  idCounter += 1;
  return `p${Date.now().toString(36)}${idCounter}`;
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

/** Doplní chybějící pole profilu výchozími hodnotami (obrana proti starým/ručním datům). */
function normalizeProfile(p: Partial<ChildProfile>): ChildProfile {
  const blank = blankProfile();
  return {
    ...blank,
    ...p,
    id: typeof p.id === "string" && p.id ? p.id : newProfileId(),
    name: typeof p.name === "string" && p.name ? p.name : "Dítě",
    age: typeof p.age === "number" ? p.age : null,
    avatar: (p.avatar as AvatarId) ?? "sam",
    // Typ profilu (1.7.0): staré profily ho nemají — zůstane neurčený,
    // oslovení je pak neutrální („zvládl/a"), rodič ho zvolí v editoru.
    audience: isValidAudience(p.audience) ? p.audience : undefined,
    access: { ...blank.access, ...(p.access ?? {}) },
    healthNotes: p.healthNotesAllowed ? (p.healthNotes ?? "") : "",
    healthNotesAllowed: p.healthNotesAllowed ?? false,
    theme: normalizeTheme(p.theme),
  };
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

export function saveProfiles(state: ProfilesState): void {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(state));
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
        const profiles = parsed.profiles.map(normalizeProfile);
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

/** Normalizace pokroku jednoho profilu (stejná jako v loadProgress). */
function normalizeProgress(progress: Progress): Progress {
  const out: Progress = {};
  for (const [id, p] of Object.entries(progress)) {
    if (!p) continue;
    out[id] = { stars: p.stars ?? 0, count: p.count ?? 0, skills: p.skills ?? {} };
  }
  return out;
}

export function saveProgressByProfile(map: Record<string, Progress>): void {
  localStorage.setItem(PROGRESS_BY_PROFILE_KEY, JSON.stringify(map));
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
      if (parsed && typeof parsed === "object") {
        const out: Record<string, Progress> = {};
        for (const [id, p] of Object.entries(parsed)) out[id] = normalizeProgress(p ?? {});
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
