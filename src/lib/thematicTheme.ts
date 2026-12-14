import {
  isOledScheme,
  type ColorSchemeId,
  type ThemeSettings,
} from "./theme";
import type { LearningMode } from "./learning";

/**
 * Tematické vzhledy 1.20.0: vzhled se jemně přizpůsobí
 * aktivnímu světu/modulu a režimu podle potřeb, ale vždy jen
 * přemapováním na už vytvořená a kontrastně ověřená barevná
 * provedení. Žádná nová paleta, žádné blikání, rozložení se
 * nemění. Vlastní barvy uživatele a vypnutá automatika mají
 * vždy přednost; OLED zůstává pravé černé pozadí.
 */
export type ThematicWorldId =
  | "bezpecnost-a-pomoc"
  | "komunikace-a-porozumeni"
  | "emoce-vztahy-a-hranice"
  | "domov-a-samostatnost"
  | "venku-doprava-a-priroda"
  | "poznani"
  | "digitalni-svet-a-media"
  | "tvoreni-pohyb-a-zdravi";

export const THEMATIC_WORLDS: readonly ThematicWorldId[] = [
  "bezpecnost-a-pomoc",
  "komunikace-a-porozumeni",
  "emoce-vztahy-a-hranice",
  "domov-a-samostatnost",
  "venku-doprava-a-priroda",
  "poznani",
  "digitalni-svet-a-media",
  "tvoreni-pohyb-a-zdravi",
];

/** Starší id světů v datech modulů → katalog osmi světů. */
export function thematicWorldFromModuleWorld(
  world: string | undefined,
): ThematicWorldId | null {
  switch (world) {
    case "bezpecnost-a-pomoc":
      return "bezpecnost-a-pomoc";
    case "emoce-a-vztahy":
      return "emoce-vztahy-a-hranice";
    case "matematika-a-logika":
      return "poznani";
    case "priroda":
      return "venku-doprava-a-priroda";
    case "zivotni-dovednosti":
      return "domov-a-samostatnost";
    default:
      return THEMATIC_WORLDS.includes(world as ThematicWorldId)
        ? (world as ThematicWorldId)
        : null;
  }
}

const WORLD_SCHEME: Record<ThematicWorldId, ColorSchemeId> = {
  "bezpecnost-a-pomoc": "mint",
  "komunikace-a-porozumeni": "blue",
  "emoce-vztahy-a-hranice": "purple",
  "domov-a-samostatnost": "cream",
  "venku-doprava-a-priroda": "forest",
  poznani: "turquoise",
  "digitalni-svet-a-media": "blue",
  "tvoreni-pohyb-a-zdravi": "purple",
};

/** Režim jen zjemní/posílí volbu světa, identitu světa nemaže. */
const MODE_SCHEME: Partial<Record<LearningMode, Partial<Record<ThematicWorldId, ColorSchemeId>>>> = {
  preschool: {
    "bezpecnost-a-pomoc": "mint",
    "domov-a-samostatnost": "cream",
    poznani: "mint",
  },
  simple: {
    "emoce-vztahy-a-hranice": "blue",
    "tvoreni-pohyb-a-zdravi": "mint",
  },
  adult: {
    "emoce-vztahy-a-hranice": "forest",
    "tvoreni-pohyb-a-zdravi": "cream",
  },
  senior: {
    "bezpecnost-a-pomoc": "deep-green",
    "komunikace-a-porozumeni": "blue",
    "emoce-vztahy-a-hranice": "blue",
    "domov-a-samostatnost": "deep-green",
    poznani: "turquoise",
    "tvoreni-pohyb-a-zdravi": "deep-green",
  },
};

function oledVariant(world: ThematicWorldId): ColorSchemeId {
  if (
    world === "komunikace-a-porozumeni" ||
    world === "digitalni-svet-a-media" ||
    world === "poznani"
  ) return "oled-blue";
  if (
    world === "emoce-vztahy-a-hranice" ||
    world === "tvoreni-pohyb-a-zdravi"
  ) return "oled-purple";
  return "oled";
}

export function thematicColorScheme(
  world: ThematicWorldId,
  mode: LearningMode,
  baseScheme: ColorSchemeId | null | undefined,
): ColorSchemeId {
  if (isOledScheme(baseScheme)) return oledVariant(world);
  return MODE_SCHEME[mode]?.[world] ?? WORLD_SCHEME[world];
}

/**
 * Efektivní motiv pro obrazovku. Automatika je výchozí zapnutá,
 * ale vlastní barvy uživatele nikdy nepřepíše a po vypnutí
 * platí přesně zvolené barevné provedení.
 */
export function resolveThematicTheme(
  theme: ThemeSettings,
  world: ThematicWorldId | null,
  mode: LearningMode,
): ThemeSettings {
  if (!world || theme.autoThematic === false || theme.custom) return theme;
  return {
    ...theme,
    colorScheme: thematicColorScheme(world, mode, theme.colorScheme),
  };
}
