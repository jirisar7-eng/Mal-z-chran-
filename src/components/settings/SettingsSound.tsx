import { useEffect, useState } from "react";
import { sttSupported } from "../../lib/stt";
import { watchCzechVoiceAvailability } from "../../lib/tts";
import type { Settings } from "../../types";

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
  /** Dostupnost českého hlasu pro předčítání (1.18.1): null = zatím
      se neví (hlasy se načítají), true/false = je známo. */
  const [czechVoiceAvailable, setCzechVoiceAvailable] = useState<boolean | null>(null);

  useEffect(
    () => watchCzechVoiceAvailability(setCzechVoiceAvailable),
    [],
  );

  const save = () => {
    onSave({ ...settings, rescueButton, tts, calmMode, sttEnabled, pictograms });
  };

  return (
    <div className="card">
      <h2>🔊 Zvuk a hovor</h2>
      <p className="sub">
        Jak dispečer mluví, jak dítě odpovídá a co mu v hovoru pomůže.
      </p>
      <div className="row">
        <button
          className={`toggle${rescueButton ? " on" : ""}`}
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
          aria-label="Předčítání"
          onClick={() => setTts((v) => !v)}
        />
        <span>🔊 Předčítat otázky dispečera nahlas</span>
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
          aria-label="Klidný režim"
          onClick={() => setCalmMode((v) => !v)}
        />
        <span>🌿 Klidný režim</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Vypne animace a jemné přechody. Na hlas dispečera nemá vliv —
        ten se řídí přepínačem předčítání, nebo přímo v hovoru.
      </p>
      <div className="row">
        <button
          className={`toggle${sttEnabled ? " on" : ""}`}
          aria-label="Hlasové odpovídání"
          onClick={() => setSttEnabled((v) => !v)}
          disabled={!sttSupported()}
        />
        <span>🎤 Hlasové odpovídání (mluvení místo klikání)</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        {sttSupported()
          ? "V hovoru přibude tlačítko mikrofonu — dítě může odpověď říct nahlas. Přepis se ukáže k potvrzení a žádná nahrávka se neukládá."
          : "V tomto prohlížeči není hlasový vstup k dispozici (funguje v Chrome a Edge). Dítě odpovídá klikáním."}
      </p>
      <div className="row">
        <button
          className={`toggle${pictograms ? " on" : ""}`}
          aria-label="Piktogramy u odpovědí"
          onClick={() => setPictograms((v) => !v)}
        />
        <span>🖼️ Piktogramy u odpovědí</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        U odpovědí ano / ne / nevím se ukáže jednoduchý obrázek vedle textu.
        Text je vidět vždycky.
      </p>

      <button className="btn" onClick={save}>
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
