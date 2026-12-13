import type { DialogueOption, PictogramKind } from "../types";

/**
 * Piktogramy u odpovědí (1.5.0) — doplněk k textu, ne náhrada.
 * Kreslí se jako SVG ve stejném plochém stylu jako ilustrace situací
 * (modrá paleta, tlusté obrysy), ne jako emoji — emoji se v různých
 * telefonech vykreslují různě a u dětí s PAS je předvídatelnost
 * vzhledu důležitá. Text odpovědi je vždy vidět.
 */

/** Odvodí piktogram z textu odpovědi (když ho scénář nemá zadaný). */
export function pictogramForOption(option: DialogueOption, filledText: string): PictogramKind | null {
  if (option.pictogram) return option.pictogram;
  const t = filledText.trim().toLowerCase();
  /* „Ano"/„Ne" piktogram nedostanou (1.18.9, P1 z auditu): zelená
     fajfka a červený křížek před odpovědí prozrazovaly správnou
     volbu. Text odpovědi je sám o sobě jasný. */
  if (t.startsWith("nevím")) return "nevim";
  if (t.includes("nebezpeč")) return "nebezpeci";
  if (t.includes("bezpeč")) return "bezpecí";
  if (t.includes("telefon") || t.includes("zavol")) return "telefon";
  /* Varianta B „Bublina" (1.18.24): každá odpověď má dlaždici
     s piktogramem. Kde text žádný konkrétní nedává, je neutrální
     řečová bublina („tohle řeknu") — neprozrazuje správnou volbu
     jako fajfka/křížek a řádky odpovědí začínají stejně. */
  return "rec";
}

const SIZE = 24;

export function PictogramIcon({ kind }: { kind: PictogramKind }) {
  const common = {
    width: SIZE,
    height: SIZE,
    viewBox: "0 0 24 24",
    className: "pictogram",
    "aria-hidden": true as const,
  };
  switch (kind) {
    case "ano":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" fill="#2E7D32" />
          <path d="M7 12.5 L10.5 16 L17 8.5" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "ne":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" fill="#B3261E" />
          <path d="M8 8 L16 16 M16 8 L8 16" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "nevim":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" fill="#2B6CB0" />
          <path d="M9.2 9a3 3 0 1 1 4.4 2.7c-1 .5-1.6 1.1-1.6 2.3" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round"/><circle cx="12" cy="17.4" r="1.4" fill="#FFFFFF"/>
        </svg>
      );
    case "bezpecí":
      return (
        <svg {...common}>
          <path d="M12 2.5 L20 5.5 V11 C20 16.5 16.5 20.5 12 21.5 C7.5 20.5 4 16.5 4 11 V5.5 Z" fill="#2B6CB0" />
          <circle cx="12" cy="11" r="3" fill="#FFFFFF" />
        </svg>
      );
    case "nebezpeci":
      return (
        <svg {...common}>
          <path d="M12 3 L22 20.5 H2 Z" fill="#E9A13B" stroke="#1E4E7E" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 9v5" stroke="#1F2E3D" strokeWidth="2.6" strokeLinecap="round"/><circle cx="12" cy="17" r="1.4" fill="#1F2E3D"/>
        </svg>
      );
    case "telefon":
      return (
        <svg {...common}>
          <path
            d="M6.5 3.5 C5 3.5 3.5 5 3.5 6.5 C3.5 13 11 20.5 17.5 20.5 C19 20.5 20.5 19 20.5 17.5 L20.5 15.5 C20.5 14.5 19.8 13.8 18.8 13.5 L16.5 12.8 C15.6 12.5 14.7 13 14.2 13.8 L13.4 15 C10.5 13.5 9 11 8.5 9.5 L10 8.7 C10.8 8.2 11.3 7.3 11 6.4 L10.3 4.1 C10 3.1 9.3 2.5 8.3 2.5 Z"
            fill="#2B6CB0"
            transform="scale(0.92) translate(1,1)"
          />
        </svg>
      );
    case "rec":
      return (
        <svg {...common}>
          <path
            d="M4 4.5 C4 3.7 4.7 3 5.5 3 H18.5 C19.3 3 20 3.7 20 4.5 V14.5 C20 15.3 19.3 16 18.5 16 H12 L6.5 20.5 V16 H5.5 C4.7 16 4 15.3 4 14.5 Z"
            fill="#2B6CB0"
          />
          <circle cx="8" cy="9.5" r="1.4" fill="#FFFFFF" />
          <circle cx="12" cy="9.5" r="1.4" fill="#FFFFFF" />
          <circle cx="16" cy="9.5" r="1.4" fill="#FFFFFF" />
        </svg>
      );
  }
}
