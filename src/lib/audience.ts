import type { Audience, ChildProfile } from "../types";

/**
 * Typ profilu — varianta aplikace pro kluky, holky a dospělé (1.7.0,
 * GitHub issue #4). Typ určuje jen oslovení a tón, nikdy ne obsah
 * nácviku: scénáře, číselník, krizová karta i bezpečnostní kroky jsou
 * pro všechny stejné.
 *
 * - 'boy' / 'girl' — dětský režim, mužské / ženské tvary oslovení.
 * - 'adult' — dospělý režim: bez zdrobnělin, bez hvězdiček, bez maskota.
 * - undefined (není vyplněno) — staré profily z doby před 1.7.0; oslovení
 *   zůstává v neutrálních tvarech se lomítkem („zvládl/a jsi"), jako dřív.
 */

/** Popisky a vysvětlení pro volbu typu v editoru profilu. */
export const AUDIENCE_OPTIONS: {
  value: Audience | "unset";
  label: string;
  hint: string;
}[] = [
  {
    value: "boy",
    label: "Kluk",
    hint: "Oslovení v mužských tvarech — „Zvládl jsi to.“",
  },
  {
    value: "girl",
    label: "Holka",
    hint: "Oslovení v ženských tvarech — „Zvládla jsi to.“",
  },
  {
    value: "adult",
    label: "Dospělý",
    hint: "Klidný dospělý režim — bez zdrobnělin, bez hvězdiček a bez maskota.",
  },
  {
    value: "unset",
    label: "Zatím neurčeno",
    hint: "Oslovení zůstane neutrální — „Zvládl/a jsi to.“",
  },
];

/** Je hodnota platný typ profilu? */
export function isValidAudience(value: unknown): value is Audience {
  return value === "boy" || value === "girl" || value === "adult";
}

/** Typ aktivního profilu, nebo undefined když není zvolený (starý profil). */
export function resolveAudience(profile: ChildProfile): Audience | undefined {
  return isValidAudience(profile.audience) ? profile.audience : undefined;
}

/** Je aktivní profil dospělý? */
export function isAdultProfile(profile: ChildProfile): boolean {
  return profile.audience === "adult";
}

/** Je daný typ dospělý? */
export function isAdultAudience(audience: Audience | undefined): boolean {
  return audience === "adult";
}
