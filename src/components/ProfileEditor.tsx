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
  /** Režim podle potřeb (1.20.0), žádná horní věková hranice. */
  const [learningMode, setLearningMode] = useState<ChildProfile["learningMode"]>(existing?.learningMode);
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
      learningMode,
      street: street.trim(),
      houseNumber: houseNumber.trim(),
      city: city.trim(),
    });
  };

  return (
    <div className="card">
      <h2>{existing ? `Upravit profil — ${existing.name}` : "Nový profil dítěte"}</h2>
      <p className="sub">
        Jméno a adresa se použijí v tréninku a na krizové kartě. Data
        zůstávají v tomto zařízení, dokud rodič nezapne synchronizaci.
      </p>

      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 2 }}>
          <label htmlFor="prof-name">Jméno dítěte</label>
          <input
            type="text"
            id="prof-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="např. Jiřík"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label htmlFor="prof-age">Věk (nepovinné)</label>
          <input
            type="number"
            id="prof-age"
            inputMode="numeric"
            min="1"
            max="120"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="např. 8"
          />
        </div>
      </div>

      <span className="group-label">Avatar</span>
      <AvatarPicker value={avatar} onChange={setAvatar} />

      <span className="group-label">Pro koho je profil</span>
      <p className="sub" style={{ marginTop: -6 }}>
        Určuje jen oslovení. Dospělý režim je věcný, bez hvězdiček
        a maskota; obsah tréninku je stejný.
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

      <label htmlFor="prof-mode">Režim podle potřeb</label>
      <p className="sub" style={{ marginTop: -6 }}>
        Bez horní věkové hranice. Předškolní režim je jen s dospělým,
        bez AI a bez skutečného volání; dospělý a senior režim je důstojný a věcný.
      </p>
      <select
        id="prof-mode"
        value={learningMode ?? ""}
        onChange={(e) => setLearningMode((e.target.value || undefined) as ChildProfile["learningMode"])}
      >
        <option value="">Automaticky podle typu profilu</option>
        <option value="preschool">Předškolní s dospělým (obrázkový)</option>
        <option value="school">Školní</option>
        <option value="simple">Jednoduchý (velké ovládání)</option>
        <option value="adult">Dospělý</option>
        <option value="senior">Senior</option>
      </select>

      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 2 }}>
          <label htmlFor="prof-street">Ulice</label>
          <input
            type="text"
            id="prof-street"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="např. Slunečná"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label htmlFor="prof-num">Číslo domu</label>
          <input
            type="text"
            id="prof-num"
            value={houseNumber}
            onChange={(e) => setHouseNumber(e.target.value)}
            placeholder="např. 12"
          />
        </div>
      </div>
      <label htmlFor="prof-city">Město</label>
      <input
        type="text"
        id="prof-city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="např. Pardubice"
      />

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
          Uložit profil
        </button>
      </div>
    </div>
  );
}
