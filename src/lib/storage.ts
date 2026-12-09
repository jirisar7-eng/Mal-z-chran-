import type { Progress, Settings } from "../types";

const SETTINGS_KEY = "mz_settings";
const PROGRESS_KEY = "mz_progress";

export const DEFAULT_SETTINGS: Settings = {
  childName: "",
  street: "",
  houseNumber: "",
  city: "",
  tts: false,
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Progress) : {};
  } catch {
    return {};
  }
}

export function saveProgress(progress: Progress): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

/** Domácí adresa z nastavení, nebo ukázková adresa. */
export function homeAddress(settings: Settings): string {
  if (settings.street && settings.houseNumber && settings.city) {
    return `${settings.street} ${settings.houseNumber}, ${settings.city}`;
  }
  return "Ulice Slunečná 12, Pardubice";
}

/** Nahradí zástupný text `{ADDR}` v textech scénářů adresou. */
export function fillAddress(text: string, settings: Settings): string {
  return text.replaceAll("{ADDR}", homeAddress(settings));
}
