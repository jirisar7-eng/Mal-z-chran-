import type { Progress } from "../types";
import { validateBadgesByProfile } from "./storageValidator";

/**
 * Odznaky za odvahu a trénink (1.8.0) — jemná motivace bez stresu.
 *
 * - Odznak se odemkne za TRÉNINK, ne za výkon: žádné časové limity,
 *   žádné tresty za chyby, žádné „selhal jsi". Záchranná brzda je
 *   odměněná, ne trestená.
 * - Odznaky se ukládají per profil dítěte (klíč `mz_badges_profiles`),
 *   Vše lokálně v localStorage — tento modul sám nic neodesílá.
 * - Ikony jsou vlastní SVG v `public/badges/`, stejný plochý styl
 *   jako avatary a ilustrace.
 */

export type BadgeId =
  | "first-training"
  | "three-trainings"
  | "all-situations"
  | "no-mistakes"
  | "calm-head"
  | "knows-address";

export interface BadgeDef {
  id: BadgeId;
  title: string;
  description: string;
  /** Jak se odznak získá — text pro zamčený odznak. */
  howTo: string;
  /** Cesta k SVG v public/, např. "badges/first.svg". */
  icon: string;
}

export const BADGES: BadgeDef[] = [
  {
    id: "first-training",
    title: "První trénink",
    description: "Zvládl/a jsi svůj první hovor s dispečerem.",
    howTo: "Dokonči svůj první tréninkový hovor.",
    icon: "badges/first.svg",
  },
  {
    id: "three-trainings",
    title: "Zvládl/a jsi 3 tréninky",
    description: "Třikrát jsi trénoval/a volání o pomoc. To je odvaha.",
    howTo: "Dokonči 3 tréninkové hovory, libovolné situace.",
    icon: "badges/three.svg",
  },
  {
    id: "all-situations",
    title: "Všechny situace",
    description: "Vyzkoušel/a jsi všech 23 situací.",
    howTo: "Dokonči aspoň jednou všech 23 situací.",
    icon: "badges/all.svg",
  },
  {
    id: "no-mistakes",
    title: "Bez chyby",
    description: "Celý hovor bez jediné chyby — všechno správně.",
    howTo: "Dokonči hovor bez jediné chyby.",
    icon: "badges/perfect.svg",
  },
  {
    id: "calm-head",
    title: "Klidná hlava",
    description: "Použil/a jsi záchrannou brzdu a hovor klidně dokončil/a.",
    howTo: "V hovoru použij „Nevím, co říct“ nebo „Bojím se“ a hovor dokonči.",
    icon: "badges/calm.svg",
  },
  {
    id: "knows-address",
    title: "Zná svou adresu",
    description: "Kvíz na adresu bez jediné chyby.",
    howTo: "Zvládni kvíz „Nauč se svou adresu“ bez chyby.",
    icon: "badges/address.svg",
  },
];

export const BADGE_IDS: BadgeId[] = BADGES.map((b) => b.id);

export function badgeDef(id: BadgeId): BadgeDef {
  return BADGES.find((b) => b.id === id) ?? BADGES[0];
}

const BADGES_KEY = "mz_badges_profiles";

/** Odznaky per profil — klíč je id profilu, hodnota seznam odemčených odznaků. */
export function loadBadgesByProfile(): Record<string, BadgeId[]> {
  try {
    const raw = localStorage.getItem(BADGES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    // Validace (1.10.1): jen známé id odznaků, bez duplicit, jen pole.
    return validateBadgesByProfile(parsed, BADGE_IDS);
  } catch {
    return {};
  }
}

export function saveBadgesByProfile(map: Record<string, BadgeId[]>): void {
  localStorage.setItem(BADGES_KEY, JSON.stringify(map));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mz-sync-dirty", { detail: "badges" }));
  }
}

/** Smaže odznaky všech profilů (součást „Smazat všechna data"). */
export function clearBadgesData(): void {
  localStorage.removeItem(BADGES_KEY);
}

/**
 * Udělí jeden odznak. Vrátí nový seznam, nebo null, když už ho
 * profil má — odznak se nikdy neuděluje dvakrát.
 */
export function grantBadge(unlocked: BadgeId[], id: BadgeId): BadgeId[] | null {
  if (unlocked.includes(id)) return null;
  return [...unlocked, id];
}

/**
 * Vyhodnotí odznaky po dokončeném hovoru. `progress` je pokrok profilu
 * PO započítání tohoto hovoru. Vrátí jen NOVĚ odemčené odznaky.
 */
export function evaluateBadges(
  progress: Progress,
  unlocked: BadgeId[],
  opts: { badCount: number; usedRescue: boolean; builtInIds: string[] },
): BadgeId[] {
  const earned: BadgeId[] = [];
  const totalCalls = Object.values(progress).reduce((sum, p) => sum + (p?.count ?? 0), 0);
  if (totalCalls >= 1) earned.push("first-training");
  if (totalCalls >= 3) earned.push("three-trainings");
  if (
    opts.builtInIds.length > 0 &&
    opts.builtInIds.every((id) => (progress[id]?.count ?? 0) >= 1)
  ) {
    earned.push("all-situations");
  }
  if (opts.badCount === 0) earned.push("no-mistakes");
  if (opts.usedRescue) earned.push("calm-head");
  return earned.filter((id) => !unlocked.includes(id));
}
