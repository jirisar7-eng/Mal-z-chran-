import { normalizeSafetyExit } from "./safetyExit";
import type {
  AccessInfo,
  Audience,
  AvatarId,
  ChildProfile,
  Progress,
  ScenarioProgress,
  Settings,
  SkillId,
} from "../types";
import { ACCESS_LABELS, AVATAR_IDS, SKILL_LABELS } from "../types";
import { isValidAudience } from "./audience";
import { DEFAULT_THEME, hexToRgb, LIGHT_COLORS, normalizeTheme } from "./theme";
import type { ThemeSettings } from "./theme";
import { DEFAULT_AI_SETTINGS, GEMINI_MODEL, GROQ_MODEL, OPENROUTER_MODEL } from "./ai";
import type { AiSettings } from "./ai";
import {
  ALL_LEARNING_IDS,
} from "../data/learning185";
import type { TopicPreferences } from "../data/learning185";
import {
  CLOUDFLARE_MODEL,
  COHERE_MODEL,
  NVIDIA_MODEL,
  OVH_MODEL,
  SAMBANOVA_MODEL,
  ZAI_MODEL,
} from "./ai";
import { providerInfo } from "./aiProviderCatalog";
import type { AiProvider } from "./ai";
import { newSynthesisId } from "./ids";

/**
 * Migrace uloženého modelu (1.18.8, kritický nález 3 z auditu §72):
 * model uložený starší verzí, který už není v katalogu poskytovatele
 * (např. gemini-2.5-flash — pro nové klíče vrací 404), se při načtení
 * nahradí výchozím modelem poskytovatele. Platný model z katalogu
 * zůstává. Vlastní endpoint (custom) má model volný text — nemigruje se.
 * Uloží se zpět při příštím uložení nastavení (validate běží při načtení).
 */
export function migrateStoredModel(
  provider: Exclude<AiProvider, "off">,
  stored: unknown,
  fallback: string,
): string {
  const info = providerInfo(provider);
  const value = typeof stored === "string" ? stored.trim() : "";
  if (!value) return info?.defaultModel || fallback;
  if (!info || info.models.length === 0) return value;
  return info.models.includes(value) ? value : info.defaultModel || fallback;
}

/**
 * Validace lokálních dat při načtení (1.10.1, nález 8 z auditu).
 *
 * - Neznámá nebo poškozená hodnota → bezpečný výchozí stav, nikdy pád.
 * - Žádná funkce v tomto modulu nevyhazuje výjimky: poškozený vstup
 *   vrátí výchozí hodnotu (nebo její bezpečnou opravenou podobu).
 * - `validateSettings` bere výchozí nastavení jako parametr, aby modul
 *   nemusel importovat `storage.ts` (cyklická závislost).
 */

/** Id vestavěných scénářů — pokrok se smí načíst jen pro známá id. */
export const BUILT_IN_SCENARIO_IDS = [
  "pozar",
  "uraz",
  "bezvedomi",
  "ztraceny",
  "nehoda",
  "cizinec",
  "popalenina",
  "krvaceni",
  "plyn",
  "rodic-nedoma",
  // Nové scénáře 1.18.7 (11–23).
  "dusi-se",
  "topi-se",
  "alergie",
  "zlomenina",
  "zachvat",
  "otrava",
  "kousnuti",
  "porezani",
  "vloupani",
  "cizinec-odvoz",
  "sikana",
  "bourka",
  "dite-samo-doma",
];

/** Nové jedinečné ID profilu SYN-SAM-PROFILE-<uuid> (náhrada za chybějící/poškozené id). */
function newProfileId(): string {
  return newSynthesisId("PROFILE");
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

/** Nezáporné celé číslo, nebo fallback. */
function asNonNegativeInt(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.floor(value));
}

/** Avatar jen z povoleného seznamu, jinak fallback (a když je vadný i ten, „sam"). */
export function validateAvatar(value: unknown, fallback: AvatarId = "sam"): AvatarId {
  if (typeof value === "string" && (AVATAR_IDS as readonly string[]).includes(value)) {
    return value as AvatarId;
  }
  if ((AVATAR_IDS as readonly string[]).includes(fallback)) return fallback;
  return "sam";
}

/** Motiv: jen známý režim, velikost a platné hex barvy, jinak výchozí. */
export function validateTheme(value: unknown): ThemeSettings {
  if (!value || typeof value !== "object") return { ...DEFAULT_THEME };
  const t = value as Partial<ThemeSettings>;
  const normalized = normalizeTheme(t);
  if (!t.custom || typeof t.custom !== "object") return { ...normalized, custom: null };
  const c = t.custom as Partial<Record<"primary" | "accent" | "bg" | "surface" | "ink", unknown>>;
  const color = (key: "primary" | "accent" | "bg" | "surface" | "ink", fallback: string): string => {
    const v = c[key];
    return typeof v === "string" && hexToRgb(v) ? v : fallback;
  };
  return {
    ...normalized,
    // Vlastní barvy mají přednost před barevným provedením (1.18.21).
    colorScheme: null,
    custom: {
      primary: color("primary", LIGHT_COLORS.blue),
      accent: color("accent", LIGHT_COLORS.accent),
      bg: color("bg", LIGHT_COLORS.bg),
      surface: color("surface", LIGHT_COLORS.surface),
      ink: color("ink", LIGHT_COLORS.ink),
    },
  };
}

/** Typ profilu (kluk/holka/dospělý), nebo undefined = neurčeno. */
export function validateAudience(value: unknown): Audience | undefined {
  return isValidAudience(value) ? value : undefined;
}

/** Přístup do domu pro krizovou kartu: jen známý stav, jinak „neuvedeno". */
function validateAccess(value: unknown): AccessInfo {
  const fallback: AccessInfo = { state: "neuvedeno", note: "" };
  if (!value || typeof value !== "object") return fallback;
  const a = value as Partial<AccessInfo>;
  const state = typeof a.state === "string" && a.state in ACCESS_LABELS ? a.state : "neuvedeno";
  return { state, note: asString(a.note, "") };
}

/** Věk dítěte: celé číslo 3–18, jinak null (věk není povinný). */
function validateAge(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const age = Math.floor(value);
  return age >= 3 && age <= 18 ? age : null;
}

/**
 * Profil dítěte: jméno neprázdný string, věk 3–18 (nebo null),
 * avatar z povoleného seznamu, platný motiv. Poškozený profil →
 * výchozí profil („Dítě", avatar „sam").
 */
export function validateProfile(value: unknown): ChildProfile {
  const blank: ChildProfile = {
    id: newProfileId(),
    name: "Dítě",
    age: null,
    avatar: "sam",
    audience: undefined,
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
  if (!value || typeof value !== "object") return blank;
  const p = value as Partial<ChildProfile>;
  const healthNotesAllowed = asBoolean(p.healthNotesAllowed, false);
  const profile: ChildProfile = {
    ...blank,
    id: typeof p.id === "string" && p.id.trim() ? p.id : newProfileId(),
    name: typeof p.name === "string" && p.name.trim() ? p.name : "Dítě",
    age: validateAge(p.age),
    avatar: validateAvatar(p.avatar, "sam"),
    street: asString(p.street, ""),
    houseNumber: asString(p.houseNumber, ""),
    city: asString(p.city, ""),
    placeNote: asString(p.placeNote, ""),
    access: validateAccess(p.access),
    healthNotes: healthNotesAllowed ? asString(p.healthNotes, "") : "",
    healthNotesAllowed,
    adultsAtHome: asString(p.adultsAtHome, ""),
    closeContact: asString(p.closeContact, ""),
    theme: validateTheme(p.theme),
  };
  const audience = validateAudience(p.audience);
  if (audience) profile.audience = audience;
  if (typeof p.updatedAt === "string") profile.updatedAt = p.updatedAt;
  if (typeof p.deletedAt === "string") profile.deletedAt = p.deletedAt;
  return profile;
}

/** AI nastavení: jen známý poskytovatel, klíč jako string, správné typy. */
function validateAi(value: unknown): AiSettings {
  if (!value || typeof value !== "object") return { ...DEFAULT_AI_SETTINGS };
  const a = value as Partial<AiSettings>;
  // Čas ověření (1.15.3): jen konečné kladné číslo, jinak null —
  // poškozená nebo stará hodnota se nesmí tvářit jako ověřeno.
  const lastVerifiedAt =
    typeof a.lastVerifiedAt === "number" &&
    Number.isFinite(a.lastVerifiedAt) &&
    a.lastVerifiedAt > 0
      ? a.lastVerifiedAt
      : null;
  // Poskytovatel (1.17.0): gemini / groq / cloudflare / openrouter /
  // zai / sambanova / nvidia / cohere / ovh / custom / off; stará
  // hodnota bez providera = gemini (zpětná kompatibilita s 1.15.6).
  const provider =
    a.provider === "gemini" ||
    a.provider === "groq" ||
    a.provider === "cloudflare" ||
    a.provider === "openrouter" ||
    a.provider === "zai" ||
    a.provider === "sambanova" ||
    a.provider === "nvidia" ||
    a.provider === "cohere" ||
    a.provider === "ovh" ||
    a.provider === "custom" ||
    a.provider === "off"
      ? a.provider
      : "groq";
  const lastVerifiedProvider =
    a.lastVerifiedProvider === "groq" ||
    a.lastVerifiedProvider === "cloudflare" ||
    a.lastVerifiedProvider === "openrouter" ||
    a.lastVerifiedProvider === "zai" ||
    a.lastVerifiedProvider === "sambanova" ||
    a.lastVerifiedProvider === "nvidia" ||
    a.lastVerifiedProvider === "cohere" ||
    a.lastVerifiedProvider === "ovh" ||
    a.lastVerifiedProvider === "custom" ||
    a.lastVerifiedProvider === "gemini" ||
    a.lastVerifiedProvider === "off"
      ? a.lastVerifiedProvider
      : null;
  const serverProvider =
    a.serverProvider === "groq" ||
    a.serverProvider === "cloudflare" ||
    a.serverProvider === "nvidia" ||
    a.serverProvider === "openrouter" ||
    a.serverProvider === "gemini" ||
    a.serverProvider === "chatgpt"
      ? a.serverProvider
      : "groq";
  // Potvrzení o trénování (1.17.0): jen známí poskytovatelé, jinak se zahodí.
  const trainingAckProviders = Array.isArray(a.trainingAckProviders)
    ? (a.trainingAckProviders as unknown[]).filter(
        (p): p is NonNullable<typeof a.provider> =>
          p === "gemini" ||
          p === "groq" ||
          p === "cloudflare" ||
          p === "openrouter" ||
          p === "zai" ||
          p === "sambanova" ||
          p === "nvidia" ||
          p === "cohere" ||
          p === "ovh" ||
          p === "custom",
      )
    : [];
  const trainingAckAt: Partial<Record<NonNullable<typeof a.provider>, number>> = {};
  if (a.trainingAckAt && typeof a.trainingAckAt === "object") {
    for (const p of trainingAckProviders) {
      const v = (a.trainingAckAt as Record<string, unknown>)[p];
      if (typeof v === "number" && Number.isFinite(v) && v > 0) trainingAckAt[p] = v;
    }
  }
  return {
    provider,
    apiKey: asString(a.apiKey, ""),
    groqApiKey: asString(a.groqApiKey, ""),
    openRouterApiKey: asString(a.openRouterApiKey, ""),
    cloudflareAccountId: asString(a.cloudflareAccountId, ""),
    cloudflareApiKey: asString(a.cloudflareApiKey, ""),
    zaiApiKey: asString(a.zaiApiKey, ""),
    sambanovaApiKey: asString(a.sambanovaApiKey, ""),
    nvidiaApiKey: asString(a.nvidiaApiKey, ""),
    cohereApiKey: asString(a.cohereApiKey, ""),
    ovhApiKey: asString(a.ovhApiKey, ""),
    customBaseUrl: asString(a.customBaseUrl, ""),
    customApiKey: asString(a.customApiKey, ""),
    enabled: asBoolean(a.enabled, false),
    model: migrateStoredModel("gemini", a.model, GEMINI_MODEL),
    groqModel: migrateStoredModel("groq", a.groqModel, GROQ_MODEL),
    openRouterModel: migrateStoredModel("openrouter", a.openRouterModel, OPENROUTER_MODEL),
    cloudflareModel: migrateStoredModel("cloudflare", a.cloudflareModel, CLOUDFLARE_MODEL),
    zaiModel: migrateStoredModel("zai", a.zaiModel, ZAI_MODEL),
    sambanovaModel: migrateStoredModel("sambanova", a.sambanovaModel, SAMBANOVA_MODEL),
    nvidiaModel: migrateStoredModel("nvidia", a.nvidiaModel, NVIDIA_MODEL),
    cohereModel: migrateStoredModel("cohere", a.cohereModel, COHERE_MODEL),
    ovhModel: migrateStoredModel("ovh", a.ovhModel, OVH_MODEL),
    customModel: asString(a.customModel, ""),
    trainingAckProviders,
    trainingAckAt,
    lastVerifiedAt,
    lastVerifiedProvider,
    serverMode: asBoolean(a.serverMode, false),
    serverProvider,
    apiBase: asString(a.apiBase, ""),
    serverConsent: asBoolean(a.serverConsent, false),
    chatgptConnected: asBoolean(a.chatgptConnected, false),
    accountEmailVerified: asBoolean(a.accountEmailVerified, false),
  };
}

/**
 * Preference témat výuky (1.18.5): jen známá id položek (N01–N30,
 * R01–R30, S01–S30) a jen pravdivostní hodnoty. Neznámá id a poškozené
 * hodnoty se zahodí; chybějící přepínač = výchozí viditelnost.
 */
export function validateTopics(value: unknown): TopicPreferences {
  if (!value || typeof value !== "object") return {};
  const known = new Set(ALL_LEARNING_IDS);
  const out: TopicPreferences = {};
  for (const [id, v] of Object.entries(value as Record<string, unknown>)) {
    if (known.has(id) && typeof v === "boolean") out[id] = v;
  }
  return out;
}

/**
 * Nastavení: jen známé klíče a správné typy, jinak výchozí hodnoty
 * z `defaults` (stejný objekt jako DEFAULT_SETTINGS ve storage.ts).
 * Když je opt-in zdravotních poznámek vypnutý, text poznámek se neobnoví.
 */

/** Hlas předčítání (1.18.7): jen známé hodnoty, jinak výchozí. */
function validateVoice(value: unknown): Settings["voice"] {
  const fallback = {
    source: "system" as const,
    gender: "female" as const,
    geminiVoice: "Kore",
    speed: "normal" as const,
    tone: "calm" as const,
  };
  if (!value || typeof value !== "object") return fallback;
  const v = value as Partial<NonNullable<Settings["voice"]>>;
  return {
    source: v.source === "ai" ? "ai" : "system",
    gender: v.gender === "male" ? "male" : "female",
    geminiVoice: asString(v.geminiVoice, fallback.geminiVoice),
    ...(typeof v.systemVoiceName === "string" ? { systemVoiceName: v.systemVoiceName } : {}),
    speed: v.speed === "slow" || v.speed === "fast" ? v.speed : "normal",
    tone: v.tone === "cheerful" || v.tone === "serious" ? v.tone : "calm",
  };
}

export function validateSettings(value: unknown, defaults: Settings): Settings {
  if (!value || typeof value !== "object") {
    return {
      ...defaults,
      ai: { ...defaults.ai },
      access: { ...defaults.access },
      theme: { ...defaults.theme },
    };
  }
  const v = value as Partial<Settings>;
  const healthNotesAllowed = asBoolean(v.healthNotesAllowed, false);
  /**
   * Migrace předčítání 1.18.2: stará instalace bez příznaku
   * `ttsMigrated182` měla uložené „vypnuto" jen jako starý výchozí
   * stav — jednou se zapne na true (rozhodnutí Jiřího 10. 12. 2026).
   * Příznak se vrátí true, takže při příštím uložení nastavení
   * zůstane a migrace se neopakuje; uživatel si pak hlas může
   * zase vypnout a vypnutý zůstane.
   */
  const ttsMigrated182 = asBoolean(v.ttsMigrated182, false);
  const tts = ttsMigrated182 ? asBoolean(v.tts, defaults.tts) : true;
  return {
    ...defaults,
    childName: asString(v.childName, defaults.childName),
    childAge: v.childAge === null || v.childAge === undefined ? null : validateAge(v.childAge),
    street: asString(v.street, defaults.street),
    houseNumber: asString(v.houseNumber, defaults.houseNumber),
    city: asString(v.city, defaults.city),
    tts,
    ttsMigrated182: true,
    calmMode: asBoolean(v.calmMode, defaults.calmMode),
    ai: validateAi(v.ai),
    placeNote: asString(v.placeNote, defaults.placeNote),
    access: v.access === undefined ? { ...defaults.access } : validateAccess(v.access),
    healthNotes: healthNotesAllowed ? asString(v.healthNotes, "") : "",
    healthNotesAllowed,
    adultsAtHome: asString(v.adultsAtHome, defaults.adultsAtHome),
    closeContact: asString(v.closeContact, defaults.closeContact),
    rescueButton: asBoolean(v.rescueButton, defaults.rescueButton),
    sttEnabled: asBoolean(v.sttEnabled, defaults.sttEnabled),
    pictograms: asBoolean(v.pictograms, defaults.pictograms),
    statsEnabled: asBoolean(v.statsEnabled, defaults.statsEnabled),
    safetyExit: normalizeSafetyExit(v.safetyExit),
    theme: validateTheme(v.theme),
    topics: validateTopics(v.topics),
    // Jazyk a hlas předčítání (1.18.7) — jen známé hodnoty.
    language: v.language === "sk" ? "sk" : "cs",
    voice: validateVoice(v.voice),
    // Hudba na pozadí (1.18.8) — výchozí vypnuto, jen známé hodnoty.
    musicEnabled: asBoolean(v.musicEnabled, defaults.musicEnabled ?? false),
    musicTrack:
      v.musicTrack === "anthem" || v.musicTrack === "calm" || v.musicTrack === "march"
        ? v.musicTrack
        : "dream",
    musicVolume:
      typeof v.musicVolume === "number" && Number.isFinite(v.musicVolume)
        ? Math.min(1, Math.max(0, v.musicVolume))
        : (defaults.musicVolume ?? 0.25),
    ...(typeof v.christmasTheme === "boolean"
      ? { christmasTheme: v.christmasTheme }
      : {}),
  };
}

/** Jeden záznam pokroku: hvězdy 0–3, pokusy ≥ 0, jen známé dovednosti. */
function validateScenarioProgress(value: unknown): ScenarioProgress {
  const fallback: ScenarioProgress = { stars: 0, count: 0, skills: {} };
  if (!value || typeof value !== "object") return fallback;
  const p = value as Partial<ScenarioProgress>;
  const stars = asNonNegativeInt(p.stars, 0);
  const skills: Partial<Record<SkillId, number>> = {};
  if (p.skills && typeof p.skills === "object") {
    for (const [key, count] of Object.entries(p.skills)) {
      if (key in SKILL_LABELS && typeof count === "number" && Number.isFinite(count)) {
        skills[key as SkillId] = Math.max(0, Math.floor(count));
      }
    }
  }
  return { stars: Math.min(3, stars), count: asNonNegativeInt(p.count, 0), skills };
}

/**
 * Pokrok: jen známá id scénářů (vestavěná + `extraKnownIds`, např.
 * vlastní situace od rodičů), hvězdy 0–3, pokusy ≥ 0. Neznámá id
 * a poškozené záznamy se zahodí.
 */
export function validateProgress(
  value: unknown,
  extraKnownIds: readonly string[] = [],
): Progress {
  if (!value || typeof value !== "object") return {};
  const known = new Set([...BUILT_IN_SCENARIO_IDS, ...extraKnownIds]);
  const out: Progress = {};
  for (const [id, p] of Object.entries(value as Record<string, unknown>)) {
    if (!known.has(id)) continue;
    out[id] = validateScenarioProgress(p);
  }
  return out;
}

/**
 * Odznaky per profil: jen známé id odznaků, bez duplicit, jen pole.
 * Neznámé odznaky a poškozené seznamy se zahodí.
 */
export function validateBadgesByProfile<T extends string>(
  value: unknown,
  allowedIds: readonly T[],
): Record<string, T[]> {
  if (!value || typeof value !== "object") return {};
  const allowed = new Set(allowedIds);
  const out: Record<string, T[]> = {};
  for (const [id, list] of Object.entries(value as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    const kept = [...new Set(list.filter((b): b is T => typeof b === "string" && allowed.has(b as T)))];
    out[id] = kept;
  }
  return out;
}
