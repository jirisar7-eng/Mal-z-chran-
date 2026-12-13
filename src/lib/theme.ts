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

export interface ThemeSettings {
  mode: ThemeMode;
  /** Velikost prvků v % (1.18.19); chybí u starých dat = 100 %. */
  uiScale: number;
  /** null = vestavěná paleta podle režimu; jinak vlastní barvy. */
  custom: CustomColors | null;
  textSize: TextSize;
}

export const DEFAULT_THEME: ThemeSettings = {
  mode: "light",
  uiScale: UI_SCALE_DEFAULT,
  custom: null,
  textSize: "normal",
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
  /** Písmo nadpisů / textu z návrhu (Google Fonts, fallback system-ui). */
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
  onBlue: "#0A1F18",
  onBlueDark: "#0A1F18",
  onAccent: "#241A00",
  onCoral: "#2A1208",
  onDanger: "#2A0E12",
};

/** Předvolby v editoru motivu (id, popisek, celé ThemeSettings). */
export const PRESETS: { id: string; label: string; theme: ThemeSettings }[] = [
  { id: "green", label: "Světlý zelený", theme: { mode: "light", uiScale: UI_SCALE_DEFAULT, custom: null, textSize: "normal" } },
  { id: "dark", label: "Tmavý zelený", theme: { mode: "dark", uiScale: UI_SCALE_DEFAULT, custom: null, textSize: "normal" } },
  {
    id: "teal",
    label: "Teal",
    theme: {
      mode: "light",
      uiScale: UI_SCALE_DEFAULT,
      custom: { primary: "#1F7A68", accent: "#E9A820", bg: "#EEF6F3", surface: "#FFFFFF", ink: "#18332E" },
      textSize: "normal",
    },
  },
];

/** Která předvolba odpovídá aktuálnímu motivu, nebo null (vlastní). */
export function matchingPreset(theme: ThemeSettings): string | null {
  for (const p of PRESETS) {
    if (p.theme.mode !== theme.mode) continue;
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

/** Vestavěné barvy jako CustomColors — výchozí bod pro editor. */
export function builtInAsCustom(mode: "light" | "dark"): CustomColors {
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
  return { mode, uiScale, custom, textSize };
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
export function resolveColors(theme: ThemeSettings, mode: "light" | "dark"): Record<string, string> {
  const base = mode === "dark" ? DARK_COLORS : LIGHT_COLORS;
  if (!theme.custom) return { ...base };
  const c = theme.custom;
  return {
    bg: c.bg,
    surface: c.surface,
    surfaceSoft: mix(c.surface, c.ink, 0.07),
    ink: c.ink,
    muted: mix(c.ink, c.surface, 0.45),
    border: mix(c.surface, c.ink, 0.18),
    blue: c.primary,
    blueDark: mix(c.primary, c.ink, 0.4),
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
    onBlue: bestInkFor(c.primary),
    onBlueDark: bestInkFor(mix(c.primary, c.ink, 0.4)),
    onAccent: bestInkFor(c.accent),
    onCoral: bestInkFor(base.coral),
    onDanger: bestInkFor(base.danger),
  };
}

/**
 * Aplikuje motiv na root element: data-theme, data-text-size a —
 * jen když má profil vlastní barvy — inline CSS proměnné.
 * Bez vlastních barev se inline proměnné smažou, aby platila
 * vestavěná paleta ze styles.css.
 */
export function applyTheme(root: HTMLElement, theme: ThemeSettings): void {
  const mode = resolveMode(theme.mode);
  root.dataset.theme = mode;
  root.dataset.textSize = theme.textSize;
  const uiScale = clampUiScale(theme.uiScale);
  root.dataset.uiScale = String(uiScale);
  root.style.setProperty("--ui-scale-requested", String(uiScale / 100));
  const colors = resolveColors(theme, mode);
  if (theme.custom) {
    for (const key of COLOR_VAR_NAMES) {
      root.style.setProperty(varName(key), colors[key]);
    }
  } else {
    for (const key of COLOR_VAR_NAMES) {
      root.style.removeProperty(varName(key));
    }
  }
}
