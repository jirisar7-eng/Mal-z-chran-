import { useEffect, useState } from "react";
import { sttSupported } from "../../lib/stt";
import { watchCzechVoiceAvailability } from "../../lib/tts";
import VolumeSlider from "../VolumeSlider";
import { setMusicVolume } from "../../lib/music";
import type { Settings } from "../../types";
import { IconSound, IconLeaf, IconMic, IconMusic } from "../MenuIcons";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Zvuk a hovor (1.15.5, dřív sekce v jednom
 * dlouhém nastavení). Právě jedno téma: záchranná brzda, předčítání,
 * klidný režim, hlasové odpovídání a piktogramy.
 */
export default function SettingsSound({ settings, onSave, onBack }: Props) {
  const [rescueButton, setRescueButton] = useState(settings.rescueButton ?? true);
  const [tts, setTts] = useState(settings.tts);
  const [calmMode, setCalmMode] = useState(settings.calmMode ?? true);
  const [sttEnabled, setSttEnabled] = useState(settings.sttEnabled ?? false);
  const [pictograms, setPictograms] = useState(settings.pictograms ?? true);
  /** Hudba na pozadí (1.18.8) — výchozí vypnutá. */
  const [musicEnabled, setMusicEnabled] = useState(settings.musicEnabled ?? false);
  const [musicTrack, setMusicTrack] = useState<"dream" | "march" | "calm" | "anthem">(settings.musicTrack ?? "dream");
  const [musicVolume, setMusicVolumeState] = useState(settings.musicVolume ?? 0.25);
  /** Dostupnost českého hlasu pro předčítání (1.18.1): null = zatím
      se neví (hlasy se načítají), true/false = je známo. */
  const [czechVoiceAvailable, setCzechVoiceAvailable] = useState<boolean | null>(null);

  useEffect(
    () => watchCzechVoiceAvailability(setCzechVoiceAvailable),
    [],
  );

  const save = () => {
    onSave({ ...settings, rescueButton, tts, calmMode, sttEnabled, pictograms, musicEnabled, musicTrack, musicVolume });
  };

  return (
    <div className="card">
      <h2><IconSound size={24} /> Zvuk a hovor</h2>
      <p className="sub">
        Jak dispečer mluví, jak dítě odpovídá a co mu v hovoru pomůže.
      </p>
      <div className="row">
        <button
          className={`toggle${rescueButton ? " on" : ""}`}
          role="switch"
          aria-checked={rescueButton}
          aria-label="Záchranná brzda v hovoru"
          onClick={() => setRescueButton((v) => !v)}
        />
        <span>Záchranné brzdy „Nevím, co říct" a „Bojím se" v hovoru</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Když dítě v hovoru zamrzne nebo se bojí, tlačítko mu nabídne
        klidnou kartu s jednoduchou větou a uklidněním. Nepočítá se to
        jako chyba a neubírá hvězdičku.
      </p>
      <div className="row">
        <button
          className={`toggle${tts ? " on" : ""}`}
          role="switch"
          aria-checked={tts}
          aria-label="Předčítání"
          onClick={() => setTts((v) => !v)}
        />
        <span><IconSound size={18} /> Předčítat otázky dispečera nahlas</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Výchozí zapnuto: dispečer mluví sám. Hlas jde vypnout i přímo
        v hovoru přepínačem u dispečera — bez chození do nastavení.
      </p>
      {czechVoiceAvailable === false && (
        <p className="hint-text" style={{ marginTop: 4 }}>
          V tomto zařízení není český hlas pro předčítání k dispozici, takže
          dispečer mluvit nebude — text zůstane vidět a trénink funguje dál.
        </p>
      )}
      <div className="row">
        <button
          className={`toggle${calmMode ? " on" : ""}`}
          role="switch"
          aria-checked={calmMode}
          aria-label="Klidný režim"
          onClick={() => setCalmMode((v) => !v)}
        />
        <span><IconLeaf size={18} /> Klidný režim</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Vypne animace, jemné přechody i hudbu na pozadí. Na hlas dispečera nemá vliv —
        ten se řídí přepínačem předčítání, nebo přímo v hovoru.
      </p>
      <div className="row">
        <button
          className={`toggle${sttEnabled ? " on" : ""}`}
          role="switch"
          aria-checked={sttEnabled}
          aria-label="Hlasové odpovídání"
          onClick={() => setSttEnabled((v) => !v)}
          disabled={!sttSupported()}
        />
        <span><IconMic size={18} /> Hlasové odpovídání (mluvení místo klikání)</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        {sttSupported()
          ? "V hovoru přibude tlačítko mikrofonu — dítě může odpověď říct nahlas. Přepis se ukáže k potvrzení a žádná nahrávka se neukládá."
          : "V tomto prohlížeči není hlasový vstup k dispozici (funguje v Chrome a Edge). Dítě odpovídá klikáním."}
      </p>
      <div className="row">
        <button
          className={`toggle${pictograms ? " on" : ""}`}
          role="switch"
          aria-checked={pictograms}
          aria-label="Piktogramy u odpovědí"
          onClick={() => setPictograms((v) => !v)}
        />
        <span>Piktogramy u odpovědí</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        U odpovědí ano / ne / nevím se ukáže jednoduchý obrázek vedle textu.
        Text je vidět vždycky.
      </p>
      <div className="row">
        <button
          className={`toggle${musicEnabled ? " on" : ""}`}
          role="switch"
          aria-checked={musicEnabled}
          aria-label="Hudba na pozadí"
          onClick={() => setMusicEnabled((v) => !v)}
        />
        <span><IconMusic size={18} /> Hudba na pozadí</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Písničky se Samem hrají tiše na běžných obrazovkách. Při hovoru,
        na číselníku a při předčítání hudba sama ztichne. Klidný režim
        hudbu vypíná. Výchozí je vypnutá.
      </p>
      {musicEnabled && (
        <div className="row" role="group" aria-label="Skladba na pozadí">
          {(
            [
              ["dream", "Klidné místo ke snění (bez zpěvu)"],
              ["march", "Pochod záchranářů (bez zpěvu)"],
              ["calm", "Klidová — Jsme tu s tebou"],
              ["anthem", "Hymna — Neboj, víš co dělat"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`btn small${musicTrack === value ? " blue" : " ghost"}`}
              aria-pressed={musicTrack === value}
              onClick={() => setMusicTrack(value)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <VolumeSlider
        value={musicVolume}
        onChange={(v) => {
          setMusicVolumeState(v);
          setMusicVolume(v);
        }}
      />

      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--ui-nav, 60px) + 8px)",
          zIndex: 20,
          display: "flex",
          gap: 8,
          marginTop: 16,
          padding: "8px 0",
          background: "var(--surface)",
        }}
      >
        <button className="btn ghost" style={{ flex: 1, marginTop: 0 }} onClick={onBack}>
          ← Zpět
        </button>
        <button className="btn" style={{ flex: 2, marginTop: 0 }} onClick={save}>
          Uložit
        </button>
      </div>
    </div>
  );
}
