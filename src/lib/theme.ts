/**
 * Motiv aplikace (1.6.0) — tmavý režim a vlastní barvy.
 *
 * - Motiv se ukládá PER PROFIL dítěte (ChildProfile.theme), vše lokálně.
 * - Přepínání: atribut `data-theme` ("light" | "dark") na <html>,
 *   barvy jen přes CSS proměnné v styles.css. Vlastní barvy se
 *   navíc zapíšou jako inline proměnné na rootu (přebijí vestavěnou paletu).
 * - Rozložení, velikosti a chování jsou v obou režimech STEJNÉ
 *   (předvídatelnost pro PAS), žádné blikání.
 * - Výchozí motiv je světlý modrý.
 */

export type ThemeMode = "light" | "dark" | "system";
export type TextSize = "normal" | "large";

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
  /** null = vestavěná paleta podle režimu; jinak vlastní barvy. */
  custom: CustomColors | null;
  textSize: TextSize;
}

export const DEFAULT_THEME: ThemeSettings = {
  mode: "light",
  custom: null,
  textSize: "normal",
};

/** Vestavěná světlá paleta — stejné hodnoty jako styles.css :root. */
export const LIGHT_COLORS: Record<string, string> = {
  bg: "#F4F8FC",
  surface: "#FFFFFF",
  surfaceSoft: "#EDF3F8",
  ink: "#1F2E3D",
  muted: "#5A6B7A",
  border: "#D8E4EF",
  blue: "#2B6CB0",
  blueDark: "#1E4E7E",
  blueSoft: "#E3EEF9",
  blueLight: "#3E8FD0",
  accent: "#E9A13B",
  accentSoft: "#FDF3DC",
  warnBg: "#FFF3C4",
  warnInk: "#6B4E00",
  danger: "#B3261E",
  gradientTop: "#FBEEDC", /* 1.15.2: jemný teplý nádech, stejně jako styles.css :root */
};

/** Vestavěná tmavá paleta — úplně černé pozadí (OLED). */
export const DARK_COLORS: Record<string, string> = {
  bg: "#000000",
  surface: "#121212",
  surfaceSoft: "#1E1E1E",
  ink: "#F2F5F7",
  muted: "#A8B8C4",
  border: "#2A3540",
  blue: "#5B9BD5",
  blueDark: "#9CC3E5",
  blueSoft: "#16222E",
  blueLight: "#7FB3D9",
  accent: "#E9A13B",
  accentSoft: "#2A2113",
  warnBg: "#3A2E00",
  warnInk: "#FFE08A",
  danger: "#F28B82",
  gradientTop: "#000000",
};

/** Předvolby v editoru motivu (id, popisek, celé ThemeSettings). */
export const PRESETS: { id: string; label: string; theme: ThemeSettings }[] = [
  { id: "blue", label: "Světlý modrý", theme: { mode: "light", custom: null, textSize: "normal" } },
  { id: "dark", label: "Tmavý černý", theme: { mode: "dark", custom: null, textSize: "normal" } },
  {
    id: "teal",
    label: "Teal",
    theme: {
      mode: "light",
      custom: { primary: "#2E7D74", accent: "#E9A13B", bg: "#FAFBFC", surface: "#FFFFFF", ink: "#22333F" },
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
  const custom = t.custom
    ? {
        primary: t.custom.primary ?? LIGHT_COLORS.blue,
        accent: t.custom.accent ?? LIGHT_COLORS.accent,
        bg: t.custom.bg ?? LIGHT_COLORS.bg,
        surface: t.custom.surface ?? LIGHT_COLORS.surface,
        ink: t.custom.ink ?? LIGHT_COLORS.ink,
      }
    : null;
  return { mode, custom, textSize };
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
