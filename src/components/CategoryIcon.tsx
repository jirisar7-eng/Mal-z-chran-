/**
 * Ikony kategorií situací (1.15.2) — vlastní malé SVG místo emoji.
 *
 * Kategorie: "pozar" | "zdravi" | "bezpecnost" | "jine" (viz
 * `Scenario.category`). Neznámá nebo chybějící kategorie spadne
 * na "jine" — nikdy se nevykreslí prázdné místo ani emoji.
 * Ikony jsou jednoduché geometrické tvary (plamen, stetoskop,
 * štít se zaškrtnutím, krabice), barva se dědí z `currentColor`.
 *
 * Paleta kategorií je tu jako data (světlá + tmavá), aby ji testy
 * mohly zkontrolovat proti WCAG 4,5:1 — stejné hex hodnoty musí
 * být i v `src/styles/scenarios.css` (test to hlídá).
 */

export type CategoryKey = "pozar" | "zdravi" | "bezpecnost" | "jine";

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  pozar: "Požár",
  zdravi: "Zdraví",
  bezpecnost: "Bezpečnost",
  jine: "Jiné",
};

/** accent = proužek karty a ikona, soft = podklad chipu a ilustrace, ink = text chipu. */
export const CATEGORY_STYLE: Record<CategoryKey, { accent: string; soft: string; ink: string }> = {
  pozar: { accent: "#C2410C", soft: "#FDEADB", ink: "#7C2D12" },
  zdravi: { accent: "#2E7D4F", soft: "#E2F2E8", ink: "#1E5B37" },
  bezpecnost: { accent: "#2B6CB0", soft: "#E3EEF9", ink: "#1E4E7E" },
  jine: { accent: "#6B5B95", soft: "#EFEBF5", ink: "#463A6B" },
};

export const CATEGORY_STYLE_DARK: Record<CategoryKey, { accent: string; soft: string; ink: string }> = {
  pozar: { accent: "#F08A4B", soft: "#2E1D12", ink: "#FFD9B3" },
  zdravi: { accent: "#6FBF8F", soft: "#12241A", ink: "#BFE8CF" },
  bezpecnost: { accent: "#7FB3D9", soft: "#16222E", ink: "#BFD9EF" },
  jine: { accent: "#A99BD1", soft: "#211D33", ink: "#D5CDEF" },
};

/** Normalizace kategorie ze scénáře — cokoli neznámého je "jine". */
export function categoryKey(category: string | undefined): CategoryKey {
  if (category === "pozar" || category === "zdravi" || category === "bezpecnost" || category === "jine") {
    return category;
  }
  return "jine";
}

interface Props {
  category: string | undefined;
  size?: number;
}

export default function CategoryIcon({ category, size = 24 }: Props) {
  const key = categoryKey(category);
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
  };
  if (key === "pozar") {
    return (
      <svg {...common} fill="currentColor">
        <path d="M12 2.8c1.3 2.9-3.7 5.2-3.7 8.9a4.5 4.5 0 0 0 9 0c0-1.6-.8-2.8-1.7-3.9-.3 1-.9 1.7-1.8 2.1.4-2.3-.6-4.9-1.8-7.1z" />
      </svg>
    );
  }
  if (key === "zdravi") {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3v6a5 5 0 0 0 10 0V3" />
        <path d="M3 3h4M13 3h4" />
        <path d="M12 14v3" />
        <circle cx="12" cy="19" r="2" />
      </svg>
    );
  }
  if (key === "bezpecnost") {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l7 2.6v5.2c0 4.8-3 8.3-7 9.7-4-1.4-7-4.9-7-9.7V5.6L12 3z" fill="currentColor" fillOpacity="0.14" />
        <path d="M8.8 11.8l2.2 2.2 4.2-4.4" />
      </svg>
    );
  }
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
