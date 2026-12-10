import { IconSound, IconSoundOff } from "./MenuIcons";

interface Props {
  /** Je hlas dispečera zapnutý? */
  enabled: boolean;
  /** Přepnutí hlasu (uloží se do nastavení, platí dál). */
  onToggle: () => void;
}

/**
 * Přepínač hlasu dispečera přímo v hovoru (1.18.2) — bez chození
 * do nastavení. Ikona reproduktoru (SVG, ne emoji) + slovní stav,
 * aby bylo poznat i bez zvuku, co je zapnuté.
 */
export default function VoiceToggle({ enabled, onToggle }: Props) {
  return (
    <button
      type="button"
      className={`voice-toggle${enabled ? " on" : ""}`}
      aria-pressed={enabled}
      aria-label={enabled ? "Vypnout hlas dispečera" : "Zapnout hlas dispečera"}
      onClick={onToggle}
    >
      {enabled ? <IconSound size={22} /> : <IconSoundOff size={22} />}
      <span>Hlas dispečera: {enabled ? "zapnutý" : "vypnutý"}</span>
    </button>
  );
}
