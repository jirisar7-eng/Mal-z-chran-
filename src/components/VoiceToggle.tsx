import { IconSound, IconSoundOff } from "./MenuIcons";

interface Props {
  /** Je hlas dispečera zapnutý? */
  enabled: boolean;
  /** Přepnutí hlasu (uloží se do nastavení, platí dál). */
  onToggle: () => void;
  /** Krátký popisek do řádku vedle jména dispečera (1.18.23). */
  compact?: boolean;
}

/**
 * Přepínač hlasu dispečera přímo v hovoru (1.18.2) — bez chození
 * do nastavení. Ikona reproduktoru (SVG, ne emoji) + slovní stav,
 * aby bylo poznat i bez zvuku, co je zapnuté.
 */
export default function VoiceToggle({ enabled, onToggle, compact }: Props) {
  return (
    <button
      type="button"
      className={`voice-toggle${enabled ? " on" : ""}`}
      aria-pressed={enabled}
      aria-label={enabled ? "Vypnout hlas dispečera" : "Zapnout hlas dispečera"}
      onClick={onToggle}
      style={compact ? { marginBottom: 0, padding: "8px 10px", gap: 6 } : undefined}
    >
      {enabled ? <IconSound size={22} /> : <IconSoundOff size={22} />}
      <span>{compact ? "Hlas: " : "Hlas dispečera: "}{enabled ? "zapnutý" : "vypnutý"}</span>
    </button>
  );
}
