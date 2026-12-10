import { useState } from "react";
import { blankProfile } from "../lib/profiles";
import { AUDIENCE_OPTIONS } from "../lib/audience";
import AvatarPicker from "./AvatarPicker";
import type { Audience, AvatarId, ChildProfile } from "../types";

interface Props {
  /** null = nový profil, jinak úprava stávajícího. */
  existing: ChildProfile | null;
  onSave: (profile: ChildProfile) => void;
  onBack: () => void;
}

/**
 * Formulář dětského profilu (1.5.0): jméno, věk, avatar, adresa.
 * Nastavení krizové karty (upřesnění místa, přístup do domu, zdravotní
 * poznámky) se vyplňuje v nastavení pro rodiče u aktivního profilu.
 */
export default function ProfileEditor({ existing, onSave, onBack }: Props) {
  const [name, setName] = useState(existing?.name ?? "");
  const [age, setAge] = useState(existing?.age !== null && existing?.age !== undefined ? String(existing.age) : "");
  const [avatar, setAvatar] = useState<AvatarId>(existing?.avatar ?? "sam");
  /** Typ profilu (1.7.0) — volba při vytvoření; u starého profilu „zatím neurčeno". */
  const [audience, setAudience] = useState<Audience | "unset">(existing?.audience ?? "unset");
  const [street, setStreet] = useState(existing?.street ?? "");
  const [houseNumber, setHouseNumber] = useState(existing?.houseNumber ?? "");
  const [city, setCity] = useState(existing?.city ?? "");

  const save = () => {
    const parsedAge = age.trim() === "" ? null : Number.parseInt(age.trim(), 10);
    const base = existing ?? blankProfile();
    onSave({
      ...base,
      name: name.trim() || "Dítě",
      age: Number.isFinite(parsedAge) && parsedAge !== null && parsedAge > 0 && parsedAge < 100 ? parsedAge : null,
      avatar,
      audience: audience === "unset" ? undefined : audience,
      street: street.trim(),
      houseNumber: houseNumber.trim(),
      city: city.trim(),
    });
  };

  return (
    <div className="card">
      <h2>{existing ? `Upravit profil — ${existing.name}` : "➕ Nový profil dítěte"}</h2>
      <p className="sub">
        Jméno a adresa se použijí v tréninku a na krizové kartě. Všechno
        zůstává jen v tomto zařízení.
      </p>

      <label htmlFor="prof-name">Jméno dítěte</label>
      <input
        type="text"
        id="prof-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="např. Jiřík"
      />

      <label htmlFor="prof-age">Věk (v letech, nepovinné)</label>
      <input
        type="number"
        id="prof-age"
        inputMode="numeric"
        min="1"
        max="18"
        value={age}
        onChange={(e) => setAge(e.target.value)}
        placeholder="např. 8"
      />

      <label>Avatar</label>
      <AvatarPicker value={avatar} onChange={setAvatar} />

      <label>Pro koho je profil</label>
      <p className="sub" style={{ marginTop: -6 }}>
        Oslovení v hodnocení a uvítání se přizpůsobí. Dospělý režim je klidný
        a věcný — bez hvězdiček a bez maskota. Obsah tréninku je pro všechny
        stejný.
      </p>
      <div role="radiogroup" aria-label="Pro koho je profil">
        {AUDIENCE_OPTIONS.map((opt) => (
          <label key={opt.value} className="radio-row">
            <input
              type="radio"
              name="audience"
              value={opt.value}
              checked={audience === opt.value}
              onChange={() => setAudience(opt.value)}
            />
            <span>
              <b>{opt.label}</b> — {opt.hint}
            </span>
          </label>
        ))}
      </div>

      <label htmlFor="prof-street">Ulice</label>
      <input
        type="text"
        id="prof-street"
        value={street}
        onChange={(e) => setStreet(e.target.value)}
        placeholder="např. Slunečná"
      />
      <label htmlFor="prof-num">Číslo domu</label>
      <input
        type="text"
        id="prof-num"
        value={houseNumber}
        onChange={(e) => setHouseNumber(e.target.value)}
        placeholder="např. 12"
      />
      <label htmlFor="prof-city">Město</label>
      <input
        type="text"
        id="prof-city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="např. Pardubice"
      />

      <button className="btn" onClick={save}>
        Uložit profil
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
