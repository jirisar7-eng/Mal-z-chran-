import { clampMusicVolume } from "../lib/music";

interface Props {
  /** Hlasitost 0–1. */
  value: number | undefined;
  onChange: (value: number) => void;
}

/**
 * Posuvník hlasitosti písniček (1.18.8). Výchozí je tiše (25 %),
 * aby se nikdo nelekl; kdo chce, přidá si. Systémová hlasitost
 * zařízení funguje jako hlavní regulátor nad tímhle nastavením.
 */
export default function VolumeSlider({ value, onChange }: Props) {
  const volume = clampMusicVolume(value);
  const percent = Math.round(volume * 100);
  return (
    <div className="volume-slider">
      <label htmlFor="music-volume">Hlasitost písniček: {percent} %</label>
      <input
        id="music-volume"
        type="range"
        min={0}
        max={100}
        step={5}
        value={percent}
        aria-label="Hlasitost písniček"
        onChange={(e) => onChange(Number(e.target.value) / 100)}
      />
      <p className="hint-text">
        Písničky začínají potichu a hlasitost nabíhá pozvolna. Když
        chceš hlasitěji, posuň posuvník — hlasitost zařízení funguje
        jako hlavní regulátor.
      </p>
    </div>
  );
}
