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
  if (t === "ano" || /^ano[.,!\s]/.test(t)) return "ano";
  if (t === "ne" || /^ne[.,!\s]/.test(t)) return "ne";
  if (t.startsWith("nevím")) return "nevim";
  if (t.includes("nebezpeč")) return "nebezpeci";
  if (t.includes("bezpeč")) return "bezpecí";
  if (t.includes("telefon") || t.includes("zavol")) return "telefon";
  return null;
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
          <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#FFFFFF">?</text>
        </svg>
      );
    case "bezpecí":
      return (
        <svg {...common}>
          <path d="M12 2.5 L20 5.5 V11 C20 16.5 16.5 20.5 12 21.5 C7.5 20.5 4 16.5 4 11 V5.5 Z" fill="#2B6CB0" />
          <path d="M8.5 11.5 L11 14 L15.5 9" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "nebezpeci":
      return (
        <svg {...common}>
          <path d="M12 3 L22 20.5 H2 Z" fill="#E9A13B" stroke="#1E4E7E" strokeWidth="1.6" strokeLinejoin="round" />
          <text x="12" y="17" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1F2E3D">!</text>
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
  }
}
