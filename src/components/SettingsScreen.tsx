import { useState } from "react";
import type { Settings } from "../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

export default function SettingsScreen({ settings, onSave, onBack }: Props) {
  const [name, setName] = useState(settings.childName);
  const [street, setStreet] = useState(settings.street);
  const [houseNumber, setHouseNumber] = useState(settings.houseNumber);
  const [city, setCity] = useState(settings.city);
  const [tts, setTts] = useState(settings.tts);
  const [calmMode, setCalmMode] = useState(settings.calmMode ?? true);

  return (
    <div className="card">
      <h2>⚙️ Nastavení pro rodiče</h2>
      <p className="sub">
        Adresa se použije v tréninku místo ukázkové. Všechno zůstává jen v tomto
        zařízení.
      </p>
      <label htmlFor="set-name">Jméno dítěte</label>
      <input
        type="text"
        id="set-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="např. Jiřík"
      />
      <label htmlFor="set-street">Ulice</label>
      <input
        type="text"
        id="set-street"
        value={street}
        onChange={(e) => setStreet(e.target.value)}
        placeholder="např. Slunečná"
      />
      <label htmlFor="set-num">Číslo domu</label>
      <input
        type="text"
        id="set-num"
        value={houseNumber}
        onChange={(e) => setHouseNumber(e.target.value)}
        placeholder="např. 12"
      />
      <label htmlFor="set-city">Město</label>
      <input
        type="text"
        id="set-city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="např. Pardubice"
      />
      <div className="row">
        <button
          className={`toggle${tts ? " on" : ""}`}
          aria-label="Předčítání"
          onClick={() => setTts((v) => !v)}
        />
        <span>🔊 Předčítat otázky dispečera nahlas</span>
      </div>
      <div className="row">
        <button
          className={`toggle${calmMode ? " on" : ""}`}
          aria-label="Klidný režim"
          onClick={() => setCalmMode((v) => !v)}
        />
        <span>🌿 Klidný režim</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Vypne animace, dispečer nemluví sám — přečte jen když si to dítě přeje.
      </p>
      <button
        className="btn"
        onClick={() =>
          onSave({
            childName: name.trim(),
            street: street.trim(),
            houseNumber: houseNumber.trim(),
            city: city.trim(),
            tts,
            calmMode,
          })
        }
      >
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
