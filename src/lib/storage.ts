import type { Progress, Scenario, Settings } from "../types";
import { DEFAULT_AI_SETTINGS } from "./ai";
import { DEFAULT_THEME } from "./theme";
import { validateScenario } from "./scenarioValidator";
import { BUILT_IN_SCENARIO_IDS, validateProgress, validateSettings } from "./storageValidator";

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
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    // Vlastní scénáře od rodičů projdou stejnou validací jako vestavěné
    // (1.10.1): neplatný scénář se přeskočí, aplikace nespadne.
    return parsed.filter(
      (s): s is Scenario =>
        !!s && typeof s === "object" && (s as Scenario).custom === true && validateScenario(s).length === 0,
    );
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
  /** Předčítání (1.18.2) — výchozí ZAPNUTO: dispečer mluví sám. */
  tts: true,
  calmMode: true,
  /** Migrace 1.18.2 už proběhla (čerstvá instalace = zapnutý hlas). */
  ttsMigrated182: true,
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
  /** Anonymní statistiky (1.15.4) — výchozí zapnuto, rodič může vypnout. */
  statsEnabled: true,
  /** Motiv (1.6.0) — výchozí světlý modrý. */
  theme: { ...DEFAULT_THEME },
  /** Preference témat výuky (1.18.5) — prázdné = výchozí viditelnost. */
  topics: {},
  /** Jazyk aplikace (1.18.7) — výchozí čeština. */
  language: "cs",
  /** Hlas předčítání (1.18.7) — výchozí systémový. */
  voice: { source: "system", gender: "female", geminiVoice: "Kore", speed: "normal", tone: "calm" },
  /** Hudba na pozadí (1.18.8) — výchozí VYPNUTO, klidné místo bez zpěvu. */
  musicEnabled: false,
  musicTrack: "dream",
  /** Hlasitost písniček (1.18.8) — výchozí tiše 25 %. */
  musicVolume: 0.25,
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, ai: { ...DEFAULT_AI_SETTINGS }, access: { ...DEFAULT_SETTINGS.access }, theme: { ...DEFAULT_THEME } };
    const parsed = JSON.parse(raw) as unknown;
    // Validace (1.10.1): jen známé klíče a správné typy, jinak výchozí.
    // Migrace je součástí validace: staré nastavení bez ai = AI vypnuté,
    // částečné ai se doplní výchozími hodnotami, nová pole pro krizovou
    // kartu (1.4.0), záchrannou brzdu a motiv (1.6.0) se doplní.
    // Když je opt-in zdravotních poznámek vypnutý, text poznámek se nesmí obnovit.
    const validated = validateSettings(parsed, DEFAULT_SETTINGS);
    // Migrace uloženého AI modelu (1.18.8): když validace model
    // nahradila výchozím z katalogu, uloží se zpět hned, ne až při
    // příští změně nastavení.
    const rawAi = (parsed as { ai?: Record<string, unknown> } | null)?.ai;
    const modelFields = [
      "model", "groqModel", "openRouterModel", "cloudflareModel", "zaiModel",
      "sambanovaModel", "nvidiaModel", "cohereModel", "ovhModel",
    ] as const;
    if (
      rawAi &&
      modelFields.some(
        (f) => typeof rawAi[f] === "string" && rawAi[f] !== validated.ai[f],
      )
    ) {
      saveSettings(validated);
    }
    return validated;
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

/** Id scénářů, jejichž pokrok se smí načíst: vestavěné + vlastní od rodičů. */
export function knownProgressIds(): string[] {
  return [...BUILT_IN_SCENARIO_IDS, ...loadCustomScenarios().map((s) => s.id)];
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    // Validace (1.10.1): jen známá id scénářů, hvězdy 0–3, pokusy ≥ 0.
    // Migrace 1.4.0: starý pokrok nemá skills — doplní se prázdným objektem.
    return validateProgress(parsed, knownProgressIds());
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
