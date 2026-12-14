/**
 * Motiv aplikace (1.6.0, paleta 1.18.0) — tmavý režim a vlastní barvy.
 *
 * - Motiv se ukládá PER PROFIL dítěte (ChildProfile.theme), vše lokálně.
 * - Přepínání: atribut `data-theme` ("light" | "dark") na <html>,
 *   barvy jen přes CSS proměnné v styles.css. Vlastní barvy se
 *   navíc zapíšou jako inline proměnné na rootu (přebijí vestavěnou paletu).
 * - Rozložení, velikosti a chování jsou v obou režimech STEJNÉ
 *   (předvídatelnost pro PAS), žádné blikání.
 * - Výchozí motiv je světlý zelený (1.18.0, schválený návrh Jiřího
 *   10. 12. 2026): lesní zelená místo modré, viz DESIGN_TOKENS_180.
 */

export type ThemeMode = "light" | "dark" | "system";
export type TextSize = "normal" | "large";
/** Velikost prvků rodičovské části a domova/menu (1.18.19):
 *  posuvník v procentech, 100 % = kompaktní měřítko (rodičovská
 *  tlačítka 44 px, text 14 px). Dětský trénink se nemění nikdy
 *  (tlačítka min. 56 px, text min. 17 px). */
export const UI_SCALE_MIN = 85;
export const UI_SCALE_MAX = 125;
/** Na malém mobilu posuvník končí níž, aby největší prvky nerozbily layout. */
export const UI_SCALE_MOBILE_MAX = 115;
export const UI_SCALE_STEP = 5;
export const UI_SCALE_DEFAULT = 100;

/** Největší povolená hodnota posuvníku podle šířky displeje. */
export function uiScaleMaxForWidth(width: number): number {
  return width < 600 ? UI_SCALE_MOBILE_MAX : UI_SCALE_MAX;
}

/** Ořízne hodnotu na rozsah a krok posuvníku; neplatná = výchozí 100 %. */
export function clampUiScale(value: unknown, max: number = UI_SCALE_MAX): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return UI_SCALE_DEFAULT;
  const stepped = Math.round(value / UI_SCALE_STEP) * UI_SCALE_STEP;
  return Math.min(max, Math.max(UI_SCALE_MIN, stepped));
}

/** 5 barev, které si rodič může zvolit sám (editor v nastavení). */
export interface CustomColors {
  /** Hlavní barva (tlačítka, logo, aktivní krok). */
  primary: string;
  /** Akcent (hvězdičky, tlačítko Zavolat). */
  accent: string;
  /** Pozadí stránky. */
  bg: string;
  /** Barva karet a tlačítek. */
  surface: string;
  /** Barva textu. */
  ink: string;
}

/** Id barevného provedení (1.18.21); null = dosavadní zelená paleta. */
export type ColorSchemeId =
  | "mint"
  | "deep-green"
  | "forest"
  | "blue"
  | "cream"
  | "purple"
  | "turquoise"
  | "oled"
  | "oled-blue"
  | "oled-purple";

export interface ThemeSettings {
  mode: ThemeMode;
  /** Barevné provedení (1.18.21): každé má světlou i tmavou
   *  variantu, takže přepínač režimu i posuvník velikosti fungují
   *  v kombinaci s každým provedením. null = dosavadní zelená
   *  paleta beze změny (migrace starých dat bez tohoto pole). */
  colorScheme: ColorSchemeId | null;
  /** Velikost prvků v % (1.18.19); chybí u starých dat = 100 %. */
  uiScale: number;
  /** null = vestavěná paleta podle režimu; jinak vlastní barvy. */
  custom: CustomColors | null;
  textSize: TextSize;
  /** Automatický tematický vzhled podle světa a režimu (1.20.0);
   *  chybí u starých dat = zapnutý, vlastní barvy mají přednost. */
  autoThematic?: boolean;
}

export const DEFAULT_THEME: ThemeSettings = {
  mode: "light",
  colorScheme: null,
  uiScale: UI_SCALE_DEFAULT,
  custom: null,
  textSize: "normal",
  autoThematic: true,
};

/** Design tokeny 1.18.0 — jediný zdroj pravdy pro paletu (návrh schválený Jiřím 10. 12. 2026). */
export const DESIGN_TOKENS_180 = {
  /** Minimální velikost textu (trvalé pravidlo PAS/ADHD — návrh psal 14 px, platí 17 px). */
  minTextPx: 17,
  /** Minimální výška tlačítek (trvalé pravidlo — návrh psal 48 px, platí 56 px). */
  minButtonPx: 56,
  /** Zaoblení karet a tlačítek z návrhu. */
  radiusPx: 22,
  /** Maximální délka přechodu (klidný režim: žádné přechody vůbec). */
  maxTransitionSec: 0.15,
  /** Písmo nadpisů / textu z návrhu (self-host Nunito, fallback system-ui). */
  fontDisplay: "Nunito",
  fontBody: "Nunito Sans",
} as const;

/**
 * Stálé barvy tísňových linek (1.18.0) — stejné v tréninku, taháku
 * i profilech, ve světlém i tmavém režimu.
 */
export const LINE_COLORS: Record<"112" | "150" | "155" | "158", string> = {
  "112": "#18332E",
  // 150/158 ztmavené v 1.18.20: bílý popisek dlaždice měl kontrast
  // jen 3,4:1 / 4,3:1, teď přes 5:1 (WCAG AA), odstín zůstává.
  "150": "#B94A2E",
  "155": "#C23B4E",
  "158": "#356FA3",
};

/** Vestavěná světlá paleta 1.18.0 — stejné hodnoty jako styles.css :root. */
export const LIGHT_COLORS: Record<string, string> = {
  bg: "#EEF6F3",
  surface: "#FFFFFF",
  surfaceSoft: "#F4FAF7",
  ink: "#18332E",
  muted: "#4E655E",
  border: "#D9E8E2",
  // WCAG 2.2 AA 1.4.11: hranice ovládacích prvků aspoň 3:1
  // vůči kartě i pozadí (jemný --border má jen ~1,3:1).
  controlBorder: "#5F7D72",
  blue: "#1F7A68",
  blueDark: "#14594C",
  blueSoft: "#DFF2EC",
  blueLight: "#356FA3",
  accent: "#E9A820",
  accentSoft: "#FEF3D3",
  warnBg: "#FEF3D3",
  warnInk: "#7A5800",
  danger: "#C23B4E",
  gradientTop: "#F7FBF9",
  sky: "#356FA3",
  skySoft: "#E1EEF9",
  coral: "#B94A2E",
  coralSoft: "#FDEBE6",
  sun: "#E9A820",
  sunSoft: "#FEF3D3",
  lilac: "#6A5FB8",
  lilacSoft: "#EBE8FA",
  iconFire: "#B94A2E",
  iconWater: "#1D6FB8",
  iconHealth: "#0E7A55",
  iconDanger: "#B4233A",
  iconWarning: "#9A6200",
  iconNature: "#3E6B34",
  iconSafety: "#14594C",
  iconPeople: "#6A5FB8",
  iconHome: "#8A5A2B",
  iconTech: "#5B5BD6",
  iconNeutral: "#4E655E",
  onBlue: "#FFFFFF",
  onBlueDark: "#FFFFFF",
  onAccent: "#18332E",
  onCoral: "#FFFFFF",
  onDanger: "#FFFFFF",
};

/** Vestavěná tmavá paleta (1.18.0, kontrast 1.18.20) — karty
 *  zřetelně světlejší než pozadí, rámeček přes 3:1 vůči pozadí,
 *  text na světlých akcentech tmavý (on*). Stejné hodnoty jako
 *  styles.css :root[data-theme="dark"]. */
export const DARK_COLORS: Record<string, string> = {
  bg: "#0C1B16",
  surface: "#1D3830",
  surfaceSoft: "#26453B",
  ink: "#EDF6F2",
  muted: "#BCD6CD",
  border: "#45705F",
  controlBorder: "#7FA99A",
  blue: "#4FBFA5",
  blueDark: "#9BE0CB",
  blueSoft: "#265244",
  blueLight: "#8FC1E3",
  accent: "#F6C945",
  accentSoft: "#453A1A",
  warnBg: "#453A1A",
  warnInk: "#F8D267",
  danger: "#F5A09A",
  gradientTop: "#0C1B16",
  sky: "#8FC1E3",
  skySoft: "#213D55",
  coral: "#F09A7E",
  coralSoft: "#4A322A",
  sun: "#F6C945",
  sunSoft: "#453A1A",
  lilac: "#B8AEE8",
  lilacSoft: "#37325A",
  iconFire: "#F09A7E",
  iconWater: "#8FC1E3",
  iconHealth: "#7CE8C3",
  iconDanger: "#F5A09A",
  iconWarning: "#F6C945",
  iconNature: "#A7D98B",
  iconSafety: "#9BE0CB",
  iconPeople: "#C4B8FF",
  iconHome: "#E8B27D",
  iconTech: "#B8B8FF",
  iconNeutral: "#BCD6CD",
  onBlue: "#0A1F18",
  onBlueDark: "#0A1F18",
  onAccent: "#241A00",
  onCoral: "#2A1208",
  onDanger: "#2A0E12",
};


/** Klíčové barvy jednoho barevného provedení pro jeden režim. */
export interface SchemeKeyColors {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  primary: string;
  accent: string;
}

/**
 * Barevná provedení (1.18.21, schváleno Jiřím 13. 12. 2026) —
 * výběr v nastavení Vzhled. Každé provedení má světlou i tmavou
 * variantu; ostatní proměnné se odvozují v resolveColors.
 * Kontrast všech dvojic text/plocha hlídá
 * tests/colorSchemes1821.test.ts (WCAG AA ≥ 4,5:1).
 * Tyrkysová světlá primární je oproti návrhu ztmavená
 * (#0E7C86 → #0C7280): popisek tlačítka i primární barva na
 * pozadí měly jen 4,49:1 / 4,43:1.
 */
export const COLOR_SCHEMES: {
  id: ColorSchemeId;
  label: string;
  labelSk: string;
  light: SchemeKeyColors;
  dark: SchemeKeyColors;
}[] = [
  {
    id: "mint",
    label: "Světle zelená",
    labelSk: "Svetlo zelená",
    light: { bg: "#E7F6EE", surface: "#FFFFFF", ink: "#12362A", muted: "#3D5C50", primary: "#0E7A55", accent: "#E9A820" },
    dark: { bg: "#0D241B", surface: "#1C3A2E", ink: "#EDF6F2", muted: "#BCD6CD", primary: "#4FBFA5", accent: "#F6C945" },
  },
  {
    id: "deep-green",
    label: "Tmavě zelená",
    labelSk: "Tmavozelená",
    light: { bg: "#E3F0EA", surface: "#FFFFFF", ink: "#102E26", muted: "#3A574D", primary: "#146B57", accent: "#E9A820" },
    dark: { bg: "#0A1E18", surface: "#1F4034", ink: "#F2FBF6", muted: "#B9D6C8", primary: "#3ECF8E", accent: "#F6C945" },
  },
  {
    id: "forest",
    label: "Lesní",
    labelSk: "Lesná",
    light: { bg: "#F3EFE0", surface: "#FFFDF4", ink: "#26331F", muted: "#55604A", primary: "#3E6B34", accent: "#D98E1B" },
    dark: { bg: "#12291C", surface: "#24402E", ink: "#FDF6E3", muted: "#D8CFAE", primary: "#8FCB6B", accent: "#F2B544" },
  },
  {
    id: "blue",
    label: "Modrá klidná",
    labelSk: "Modrá pokojná",
    light: { bg: "#E8F2FB", surface: "#FFFFFF", ink: "#14304A", muted: "#405A70", primary: "#1D6FB8", accent: "#F2B544" },
    dark: { bg: "#0B1E33", surface: "#1A3550", ink: "#EAF4FD", muted: "#BFD7EC", primary: "#6DB3E8", accent: "#F6C945" },
  },
  {
    id: "cream",
    label: "Teplá krémová",
    labelSk: "Teplá krémová",
    light: { bg: "#FDF3E3", surface: "#FFFDF8", ink: "#4A2C14", muted: "#6E5238", primary: "#B45309", accent: "#E9A820" },
    dark: { bg: "#2B1A0E", surface: "#45301C", ink: "#FDF0DC", muted: "#E6CDA8", primary: "#F0A35E", accent: "#F6C945" },
  },
  {
    id: "purple",
    label: "Fialová jemná",
    labelSk: "Fialová jemná",
    light: { bg: "#F1EAFD", surface: "#FFFFFF", ink: "#33204D", muted: "#5A4A73", primary: "#7C3AED", accent: "#F2B544" },
    dark: { bg: "#1E1433", surface: "#33254F", ink: "#F3EEFD", muted: "#D3C6EC", primary: "#B79CED", accent: "#F6C945" },
  },
  {
    id: "turquoise",
    label: "Tyrkysová",
    labelSk: "Tyrkysová",
    light: { bg: "#E0F7F5", surface: "#FFFFFF", ink: "#0B3B3A", muted: "#38605E", primary: "#0C7280", accent: "#F2B544" },
    dark: { bg: "#082A2E", surface: "#17474C", ink: "#E6FAF8", muted: "#B5DDDA", primary: "#4FC3C9", accent: "#F6C945" },
  },
  // Černá OLED/AMOLED provedení (P2 1.18.21): tmavá varianta má
  // pravé černé pozadí #000000 (pixely OLED displeje jsou vypnuté),
  // karty jen o odstín světlejší a rámeček s kontrastem ≥ 3:1.
  // Světlá varianta je neutrální světlá — výběr OLED ale přepne
  // režim na Tmavý (withColorScheme), jinak by černá nebyla vidět.
  {
    id: "oled",
    label: "Černá OLED",
    labelSk: "Čierna OLED",
    light: { bg: "#F2F5F3", surface: "#FFFFFF", ink: "#14201B", muted: "#42564E", primary: "#0E7A55", accent: "#E9A820" },
    dark: { bg: "#000000", surface: "#101613", ink: "#F4F8F6", muted: "#C4D6CE", primary: "#4FE3B1", accent: "#F6C945" },
  },
  {
    id: "oled-blue",
    label: "Černá OLED modrá",
    labelSk: "Čierna OLED modrá",
    light: { bg: "#EFF4FA", surface: "#FFFFFF", ink: "#122334", muted: "#3E5468", primary: "#1D6FB8", accent: "#F2B544" },
    dark: { bg: "#000000", surface: "#0D1218", ink: "#F2F7FC", muted: "#BFD2E4", primary: "#6FC1FF", accent: "#F6C945" },
  },
  {
    id: "oled-purple",
    label: "Černá OLED fialová",
    labelSk: "Čierna OLED fialová",
    light: { bg: "#F4F0FB", surface: "#FFFFFF", ink: "#2A1C42", muted: "#54456E", primary: "#7C3AED", accent: "#F2B544" },
    dark: { bg: "#000000", surface: "#130F1A", ink: "#F6F2FC", muted: "#D5C8EC", primary: "#C4A6FF", accent: "#F6C945" },
  },
];

/** Je hodnota platné id barevného provedení? (migrace/validace) */
export function isColorSchemeId(value: unknown): value is ColorSchemeId {
  return typeof value === "string" && COLOR_SCHEMES.some((s) => s.id === value);
}

/** Provedení podle id, nebo null. */
export function colorSchemeById(id: ColorSchemeId | null | undefined) {
  return COLOR_SCHEMES.find((s) => s.id === id) ?? null;
}

/**
 * Výběr barevného provedení (1.18.21): ruší vlastní barvy
 * (provedení a editor se vylučují), režim i velikosti zůstávají.
 */
/** Je provedení černé OLED/AMOLED (pravé černé pozadí #000)? */
export function isOledScheme(id: ColorSchemeId | null | undefined): boolean {
  return id === "oled" || id === "oled-blue" || id === "oled-purple";
}

export function withColorScheme(
  theme: ThemeSettings,
  colorScheme: ColorSchemeId | null,
): ThemeSettings {
  // OLED provedení dává smysl jen v tmavém režimu — výběr ho zapne,
  // jinak by rodič černé pozadí vůbec neviděl. Ostatní provedení
  // režim nemění (každé má světlou i tmavou variantu).
  return {
    ...theme,
    colorScheme,
    custom: null,
    mode: isOledScheme(colorScheme) ? "dark" : theme.mode,
  };
}

/**
 * Vlastní barvy z editoru (1.18.21): ruší barevné provedení —
 * custom má přednost a po uložení nesmí zůstat obojí.
 */
export function withCustomColors(
  theme: ThemeSettings,
  custom: CustomColors | null,
): ThemeSettings {
  return { ...theme, custom, colorScheme: custom ? null : theme.colorScheme };
}

/** Předvolby v editoru motivu (id, popisek, celé ThemeSettings). */
export const PRESETS: { id: string; label: string; theme: ThemeSettings }[] = [
  { id: "green", label: "Světlý zelený", theme: { mode: "light", colorScheme: null, uiScale: UI_SCALE_DEFAULT, custom: null, textSize: "normal" } },
  { id: "dark", label: "Tmavý zelený", theme: { mode: "dark", colorScheme: null, uiScale: UI_SCALE_DEFAULT, custom: null, textSize: "normal" } },
  {
    id: "teal",
    label: "Teal",
    theme: {
      mode: "light",
      colorScheme: null,
      uiScale: UI_SCALE_DEFAULT,
      // E-V1 (audit 1.18.20): primární teal ztmavena #1F7A68 → #12594A,
      // text v primární barvě na světlém pozadí měl jen 3,37:1,
      // teď přes 6:1 (WCAG AA) na pozadí, kartě i jemné ploše.
      custom: { primary: "#12594A", accent: "#E9A820", bg: "#EEF6F3", surface: "#FFFFFF", ink: "#18332E" },
      textSize: "normal",
    },
  },
];

/** Která předvolba odpovídá aktuálnímu motivu, nebo null (vlastní). */
export function matchingPreset(theme: ThemeSettings): string | null {
  for (const p of PRESETS) {
    if (p.theme.mode !== theme.mode) continue;
    if ((theme.colorScheme ?? null) !== null) continue;
    if (p.theme.custom === null && theme.custom === null) return p.id;
    if (p.theme.custom && theme.custom) {
      const a = p.theme.custom;
      const b = theme.custom;
      if (a.primary === b.primary && a.accent === b.accent && a.bg === b.bg && a.surface === b.surface && a.ink === b.ink) {
        return p.id;
      }
    }
  }
  return null;
}

/** Vestavěné barvy jako CustomColors — výchozí bod pro editor.
 *  S barevným provedením (1.18.21) vychází editor z jeho barev. */
export function builtInAsCustom(
  mode: "light" | "dark",
  colorScheme?: ColorSchemeId | null,
): CustomColors {
  const scheme = colorSchemeById(colorScheme);
  if (scheme) {
    const k = mode === "dark" ? scheme.dark : scheme.light;
    return { primary: k.primary, accent: k.accent, bg: k.bg, surface: k.surface, ink: k.ink };
  }
  const c = mode === "dark" ? DARK_COLORS : LIGHT_COLORS;
  return { primary: c.blue, accent: c.accent, bg: c.bg, surface: c.surface, ink: c.ink };
}

/** Doplní chybějící pole motivu výchozími hodnotami (migrace starých dat). */
export function normalizeTheme(t?: Partial<ThemeSettings> | null): ThemeSettings {
  if (!t) return { ...DEFAULT_THEME };
  const mode: ThemeMode = t.mode === "dark" || t.mode === "system" ? t.mode : "light";
  const textSize: TextSize = t.textSize === "large" ? "large" : "normal";
  const uiScale = clampUiScale(t.uiScale);
  const custom = t.custom
    ? {
        primary: t.custom.primary ?? LIGHT_COLORS.blue,
        accent: t.custom.accent ?? LIGHT_COLORS.accent,
        bg: t.custom.bg ?? LIGHT_COLORS.bg,
        surface: t.custom.surface ?? LIGHT_COLORS.surface,
        ink: t.custom.ink ?? LIGHT_COLORS.ink,
      }
    : null;
  const colorScheme = isColorSchemeId(t.colorScheme) ? t.colorScheme : null;
  return { mode, colorScheme, uiScale, custom, textSize, autoThematic: t.autoThematic !== false };
}

/** Systémové nastavení tmavého režimu (pro mode "system"). */
export function prefersDark(): boolean {
  try {
    return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

/** Vyřeší režim na "light" | "dark" (u "system" podle systému). */
export function resolveMode(mode: ThemeMode): "light" | "dark" {
  return mode === "system" ? (prefersDark() ? "dark" : "light") : mode;
}

/**
 * Přepnutí motivu Světlý/Tmavý/Podle systému (1.18.20): vlastní
 * barvy se tím ruší a platí vestavěná paleta zvoleného režimu.
 * Barevné provedení (1.18.21) přepnutí režimu NERUŠÍ — každé
 * provedení má světlou i tmavou variantu.
 * Dřív vlastní barvy (inline proměnné) paletu přebíjely, takže
 * přepínač režimu neměl viditelný účinek — „nefungoval".
 * Velikost textu i prvků zůstává.
 */
export function withMode(theme: ThemeSettings, mode: ThemeMode): ThemeSettings {
  return { ...theme, mode, custom: null };
}

/* ---------- práce s barvami (hex) ---------- */

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function toHex(n: number): string {
  return Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
}

/** Smíchá barvu `hex` směrem k `target` (0 = původní, 1 = cíl). */
export function mix(hex: string, target: string, amount: number): string {
  const a = hexToRgb(hex);
  const b = hexToRgb(target);
  if (!a || !b) return hex;
  return `#${toHex(a.r + (b.r - a.r) * amount)}${toHex(a.g + (b.g - a.g) * amount)}${toHex(a.b + (b.b - a.b) * amount)}`;
}

/** Relativní jas barvy (WCAG). */
export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(rgb.r) + 0.7152 * f(rgb.g) + 0.0722 * f(rgb.b);
}

/** Kontrastní poměr dvou barev (1–21, WCAG AA pro běžný text je 4.5). */
export function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

/** Která barva textu (tmavá/světlá) je na daném pozadí čitelnější. */
export function bestInkFor(bg: string): string {
  const dark = LIGHT_COLORS.ink;
  const light = DARK_COLORS.ink;
  return contrastRatio(bg, dark) >= contrastRatio(bg, light) ? dark : light;
}

/** Klidná kontrola čitelnosti textu na pozadí; ok = poměr aspoň 4.5. */
export function checkTextContrast(bg: string, ink: string): { ratio: number; ok: boolean } {
  const ratio = contrastRatio(bg, ink);
  return { ratio, ok: ratio >= 4.5 };
}

/* ---------- výpočet všech CSS proměnných ---------- */

/** Názvy proměnných (camelCase) → CSS var(--kebab-case). */
export const COLOR_VAR_NAMES = [
  "bg",
  "surface",
  "surfaceSoft",
  "ink",
  "muted",
  "border",
  "controlBorder",
  "blue",
  "blueDark",
  "blueSoft",
  "blueLight",
  "accent",
  "accentSoft",
  "warnBg",
  "warnInk",
  "danger",
  "gradientTop",
  "sky",
  "skySoft",
  "coral",
  "coralSoft",
  "sun",
  "sunSoft",
  "lilac",
  "lilacSoft",
  "iconFire",
  "iconWater",
  "iconHealth",
  "iconDanger",
  "iconWarning",
  "iconNature",
  "iconSafety",
  "iconPeople",
  "iconHome",
  "iconTech",
  "iconNeutral",
  "onBlue",
  "onBlueDark",
  "onAccent",
  "onCoral",
  "onDanger",
] as const;

export function varName(key: string): string {
  return "--" + key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
}

/**
 * Spočítá všechny barvy pro daný motiv. Bez vlastních barev vrátí
 * vestavěnou paletu režimu; s vlastními barvami odvodí jemné varianty
 * z pěti zvolených barev (světlé plochy, ohraničení, tlumený text).
 */

const ICON_TOKEN_KEYS = ["iconFire","iconWater","iconHealth","iconDanger","iconWarning","iconNature","iconSafety","iconPeople","iconHome","iconTech","iconNeutral"] as const;

/** Tematické barvy ikon přizpůsobí skutečným plochám provedení/vlastních barev.
 *  Grafická ikona musí mít aspoň 3:1 vůči pozadí, kartě i jemné ploše;
 *  při slabém kontrastu se posune k barvě textu, odstín zůstává tematický. */
/** Posune barvu k inkoustu, dokud nemá daný kontrast vůči všem plochám. */
function ensureContrast(color: string, surfaces: string[], ink: string, min: number): string {
  // Cíl posunu je extrém za inkoustem (černá/bílá): samotný
  // inkoust může mít na jemné ploše jen těsně pod 4,5:1.
  const extreme = relativeLuminance(ink) < 0.5 ? "#000000" : "#FFFFFF";
  let out = color;
  for (let step = 1; step <= 20 && surfaces.some((s) => contrastRatio(out, s) < min); step += 1) {
    out = mix(color, extreme, step / 20);
  }
  return out;
}

function iconTokens(base: Record<string,string>, surfaces: string[], ink: string): Record<string,string> {
  const out: Record<string,string> = {};
  for (const key of ICON_TOKEN_KEYS) {
    let color = base[key];
    for (let step = 1; step <= 20 && surfaces.some((surface) => contrastRatio(color, surface) < 3); step += 1) {
      color = mix(base[key], ink, step / 20);
    }
    out[key] = color;
  }
  return out;
}

export function resolveColors(theme: ThemeSettings, mode: "light" | "dark"): Record<string, string> {
  const base = mode === "dark" ? DARK_COLORS : LIGHT_COLORS;
  if (!theme.custom) {
    const scheme = colorSchemeById(theme.colorScheme);
    if (!scheme) return { ...base };
    // Barevné provedení (1.18.21): klíčové barvy ze schématu,
    // ostatní odvozené stejně konzistentně jako u vlastních barev;
    // warn/danger a barvy kategorií (sky/coral/sun/lilac) zůstávají
    // bezpečné vestavěné hodnoty režimu.
    const k = mode === "dark" ? scheme.dark : scheme.light;
    const dark = mode === "dark";
    // OLED: pravé černé pozadí — jemné plochy a rámeček se odvozují
    // silněji, aby karty na černé šly poznat (rámeček ≥ 3:1).
    const oled = dark && k.bg === "#000000";
    const schemeSurfaces = [k.bg, k.surface, oled ? mix(k.surface, k.ink, 0.08) : dark ? mix(k.surface, k.ink, 0.12) : mix(k.surface, k.bg, 0.55), dark ? mix(k.primary, k.surface, 0.82) : mix(k.primary, k.surface, 0.85)];
    const blueDark = ensureContrast(dark ? mix(k.primary, k.ink, 0.55) : mix(k.primary, k.ink, 0.35), schemeSurfaces, k.ink, 4.5);
    return {
      bg: k.bg,
      surface: k.surface,
      surfaceSoft: oled ? mix(k.surface, k.ink, 0.08) : dark ? mix(k.surface, k.ink, 0.12) : mix(k.surface, k.bg, 0.55),
      ink: k.ink,
      muted: k.muted,
      border: oled ? mix(k.surface, k.ink, 0.45) : dark ? mix(k.surface, k.ink, 0.35) : mix(k.surface, k.ink, 0.18),
      controlBorder: ensureContrast(mix(k.surface, k.ink, 0.45), schemeSurfaces, k.ink, 3),
      blue: k.primary,
      blueDark,
      blueSoft: dark ? mix(k.primary, k.surface, 0.82) : mix(k.primary, k.surface, 0.85),
      blueLight: base.blueLight,
      accent: k.accent,
      accentSoft: dark ? mix(k.accent, k.surface, 0.8) : mix(k.accent, k.surface, 0.85),
      warnBg: base.warnBg,
      warnInk: base.warnInk,
      danger: base.danger,
      gradientTop: oled ? "#000000" : dark ? k.bg : mix(k.primary, k.surface, 0.92),
      sky: base.sky,
      skySoft: base.skySoft,
      coral: base.coral,
      coralSoft: base.coralSoft,
      sun: base.sun,
      sunSoft: base.sunSoft,
      lilac: base.lilac,
      lilacSoft: base.lilacSoft,
      ...iconTokens(base, [k.bg, k.surface, oled ? mix(k.surface, k.ink, 0.08) : dark ? mix(k.surface, k.ink, 0.12) : mix(k.surface, k.bg, 0.55)], k.ink),
      onBlue: bestInkFor(k.primary),
      onBlueDark: bestInkFor(blueDark),
      onAccent: bestInkFor(k.accent),
      onCoral: base.onCoral,
      onDanger: base.onDanger,
    };
  }
  const c = theme.custom;
  // WCAG AA i pro vlastní barvy: tlumený text, odkazy (blueDark)
  // a hranice prvků se posunou k inkoustu, dokud nemají kontrast
  // 4,5:1 (text) resp. 3:1 (hranice) vůči všem plochám. Dřív
  // muted = mix 45 % mohl mít jen ~2,3:1.
  const customSurfaces = [c.bg, c.surface, mix(c.surface, c.ink, 0.07), mix(c.primary, c.surface, 0.85)];
  const customBlueDark = ensureContrast(mix(c.primary, c.ink, 0.4), customSurfaces, c.ink, 4.5);
  return {
    bg: c.bg,
    surface: c.surface,
    surfaceSoft: mix(c.surface, c.ink, 0.07),
    ink: c.ink,
    muted: ensureContrast(mix(c.ink, c.surface, 0.45), customSurfaces, c.ink, 4.5),
    border: mix(c.surface, c.ink, 0.18),
    controlBorder: ensureContrast(mix(c.surface, c.ink, 0.45), customSurfaces, c.ink, 3),
    blue: c.primary,
    blueDark: customBlueDark,
    blueSoft: mix(c.primary, c.surface, 0.85),
    blueLight: mix(c.primary, "#FFFFFF", 0.25),
    accent: c.accent,
    accentSoft: mix(c.accent, c.surface, 0.85),
    warnBg: base.warnBg,
    warnInk: base.warnInk,
    danger: base.danger,
    gradientTop: mode === "dark" ? c.bg : mix(c.primary, c.surface, 0.9),
    sky: base.sky,
    skySoft: base.skySoft,
    coral: base.coral,
    coralSoft: base.coralSoft,
    sun: base.sun,
    sunSoft: base.sunSoft,
    lilac: base.lilac,
    lilacSoft: base.lilacSoft,
    // Text na barevné ploše podle skutečné barvy plochy (1.18.20),
    // aby popisek tlačítka byl čitelný i s vlastními barvami.
    ...iconTokens(base, [c.bg, c.surface, mix(c.surface, c.ink, 0.07)], c.ink),
    onBlue: bestInkFor(c.primary),
    onBlueDark: bestInkFor(customBlueDark),
    onAccent: bestInkFor(c.accent),
    onCoral: bestInkFor(base.coral),
    onDanger: bestInkFor(base.danger),
  };
}

/**
 * Aplikuje motiv na root element: data-theme, data-text-size a —
 * když má profil vlastní barvy nebo barevné provedení (1.18.21) —
 * inline CSS proměnné. Jinak se inline proměnné smažou, aby
 * platila vestavěná paleta ze styles.css.
 */
export function applyTheme(root: HTMLElement, theme: ThemeSettings): void {
  const mode = resolveMode(theme.mode);
  root.dataset.theme = mode;
  root.dataset.textSize = theme.textSize;
  const uiScale = clampUiScale(theme.uiScale);
  root.dataset.uiScale = String(uiScale);
  root.style.setProperty("--ui-scale-requested", String(uiScale / 100));
  const colors = resolveColors(theme, mode);
  if (theme.custom || colorSchemeById(theme.colorScheme)) {
    for (const key of COLOR_VAR_NAMES) {
      root.style.setProperty(varName(key), colors[key]);
    }
  } else {
    for (const key of COLOR_VAR_NAMES) {
      root.style.removeProperty(varName(key));
    }
  }
}
