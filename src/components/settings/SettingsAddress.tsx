import { useState } from "react";
import CrisisCardSettings from "../CrisisCardSettings";
import type { CrisisCardForm } from "../CrisisCardSettings";
import type { Settings } from "../../types";
import { IconHome } from "../MenuIcons";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Adresa a tahák (1.15.5, dřív začátek
 * jednoho dlouhého nastavení). Právě jedno téma: jméno, věk
 * a adresa dítěte a údaje krizové karty „Tahák".
 */
export default function SettingsAddress({ settings, onSave, onBack }: Props) {
  const [name, setName] = useState(settings.childName);
  const [age, setAge] = useState(settings.childAge !== null && settings.childAge !== undefined ? String(settings.childAge) : "");
  const [street, setStreet] = useState(settings.street);
  const [houseNumber, setHouseNumber] = useState(settings.houseNumber);
  const [city, setCity] = useState(settings.city);
  const [card, setCard] = useState<CrisisCardForm>({
    placeNote: settings.placeNote ?? "",
    accessState: settings.access?.state ?? "neuvedeno",
    accessNote: settings.access?.note ?? "",
    adultsAtHome: settings.adultsAtHome ?? "",
    closeContact: settings.closeContact ?? "",
    healthNotes: settings.healthNotes ?? "",
    healthNotesAllowed: settings.healthNotesAllowed ?? false,
  });

  const save = () => {
    const parsedAge = age.trim() === "" ? null : Number.parseInt(age.trim(), 10);
    onSave({
      ...settings,
      childName: name.trim(),
      childAge: Number.isFinite(parsedAge) && parsedAge !== null && parsedAge > 0 && parsedAge < 100 ? parsedAge : null,
      street: street.trim(),
      houseNumber: houseNumber.trim(),
      city: city.trim(),
      placeNote: card.placeNote.trim(),
      access: { state: card.accessState, note: card.accessNote.trim() },
      adultsAtHome: card.adultsAtHome.trim(),
      closeContact: card.closeContact.trim(),
      // Když je opt-in vypnutý, text poznámek se smaže (ne jen skryje).
      healthNotes: card.healthNotesAllowed ? card.healthNotes.trim() : "",
      healthNotesAllowed: card.healthNotesAllowed,
    });
  };

  return (
    <div className="card">
      <h2><IconHome size={24} /> Adresa a tahák</h2>
      <p className="sub">
        Upravuješ údaje aktivního profilu
        {settings.childName ? ` „${settings.childName}“` : ""} — uložení
        nevytvoří nový profil.
      </p>
      <details className="song-lyrics">
        <summary style={{ display: "list-item", padding: "14px 0" }}>K čemu adresa slouží</summary>
        <p className="hint-text">
          Adresa se použije v tréninku místo ukázkové. Všechno zůstává jen
          v tomto zařízení.
        </p>
      </details>
      <label htmlFor="set-name">Jméno dítěte</label>
      <input
        type="text"
        id="set-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="např. Jiřík"
      />
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 2 }}>
          <label htmlFor="set-street">Ulice</label>
          <input
            type="text"
            id="set-street"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="např. Slunečná"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label htmlFor="set-num">Číslo domu</label>
          <input
            type="text"
            id="set-num"
            value={houseNumber}
            onChange={(e) => setHouseNumber(e.target.value)}
            placeholder="např. 12"
          />
        </div>
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 2 }}>
          <label htmlFor="set-city">Město</label>
          <input
            type="text"
            id="set-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="např. Pardubice"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label htmlFor="set-age">Věk (nepovinné)</label>
          <input
            type="number"
            id="set-age"
            inputMode="numeric"
            min="1"
            max="18"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="např. 8"
          />
        </div>
      </div>

      <CrisisCardSettings value={card} onChange={(patch) => setCard((prev) => ({ ...prev, ...patch }))} />

      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--bottom-nav-clearance, 78px) + 8px)",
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
