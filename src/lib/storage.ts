import type { Progress, Scenario, Settings } from "../types";
import { DEFAULT_AI_SETTINGS } from "./ai";
import { DEFAULT_THEME, normalizeTheme } from "./theme";

const SETTINGS_KEY = "mz_settings";
const PROGRESS_KEY = "mz_progress";
const CUSTOM_KEY = "mz_custom_scenarios";

/** Název složky podle čísla (stejně jako v Android aplikaci). */
export function numberName(number: string): string {
  switch (number) {
    case "150":
      return "hasiči";
    case "155":
      return "záchranka";
    case "158":
      return "policie";
    default:
      return "tísňová linka";
  }
}

export function loadCustomScenarios(): Scenario[] {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Scenario[];
    return Array.isArray(parsed) ? parsed.filter((s) => s && s.custom) : [];
  } catch {
    return [];
  }
}

export function saveCustomScenarios(list: Scenario[]): void {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
}

export const DEFAULT_SETTINGS: Settings = {
  childName: "",
  childAge: null,
  street: "",
  houseNumber: "",
  city: "",
  tts: false,
  calmMode: true,
  ai: { ...DEFAULT_AI_SETTINGS },
  placeNote: "",
  access: { state: "neuvedeno", note: "" },
  healthNotes: "",
  healthNotesAllowed: false,
  adultsAtHome: "",
  closeContact: "",
  rescueButton: true,
  /** Hlasový vstup STT (1.5.0) — opt-in, výchozí vypnuto. */
  sttEnabled: false,
  /** Piktogramy u odpovědí (1.5.0, výchozí zapnuto). */
  pictograms: true,
  /** Motiv (1.6.0) — výchozí světlý modrý. */
  theme: { ...DEFAULT_THEME },
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, ai: { ...DEFAULT_AI_SETTINGS }, access: { ...DEFAULT_SETTINGS.access }, theme: { ...DEFAULT_THEME } };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    // Migrace: staré nastavení bez ai = AI vypnuté; částečné ai se doplní výchozími hodnotami.
    // Stejně se doplní nová pole pro krizovou kartu (1.4.0) a záchrannou brzdu.
    // Když je opt-in zdravotních poznámek vypnutý, text poznámek se nesmí obnovit.
    const healthNotesAllowed = parsed.healthNotesAllowed ?? false;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      childAge: parsed.childAge ?? null,
      access: { ...DEFAULT_SETTINGS.access, ...(parsed.access ?? {}) },
      healthNotes: healthNotesAllowed ? (parsed.healthNotes ?? "") : "",
      healthNotesAllowed,
      ai: { ...DEFAULT_AI_SETTINGS, ...(parsed.ai ?? {}) },
      // Migrace 1.6.0: staré nastavení bez motivu = světlý modrý.
      theme: normalizeTheme(parsed.theme),
    };
  } catch {
    return { ...DEFAULT_SETTINGS, ai: { ...DEFAULT_AI_SETTINGS }, access: { ...DEFAULT_SETTINGS.access }, theme: { ...DEFAULT_THEME } };
  }
}

export function saveSettings(settings: Settings): void {
  // Bezpečnost: když je opt-in zdravotních poznámek vypnutý, text se neukládá vůbec.
  const toSave: Settings = settings.healthNotesAllowed
    ? settings
    : { ...settings, healthNotes: "" };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(toSave));
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Progress;
    // Migrace 1.4.0: starý pokrok nemá skills — doplní se prázdným objektem.
    const out: Progress = {};
    for (const [id, p] of Object.entries(parsed)) {
      if (!p) continue;
      out[id] = { stars: p.stars ?? 0, count: p.count ?? 0, skills: p.skills ?? {} };
    }
    return out;
  } catch {
    return {};
  }
}

export function saveProgress(progress: Progress): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

/** Smaže všechna data aplikace (nastavení, pokrok, vlastní situace) — nevratné. */
export function clearAllData(): void {
  localStorage.removeItem(SETTINGS_KEY);
  localStorage.removeItem(PROGRESS_KEY);
  localStorage.removeItem(CUSTOM_KEY);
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
