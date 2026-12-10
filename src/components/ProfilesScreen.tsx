import { useState } from "react";
import { AVATARS } from "../types";
import type { ChildProfile, ProfilesState } from "../types";

interface Props {
  profiles: ProfilesState;
  onActivate: (id: string) => void;
  onEdit: (profile: ChildProfile) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

/**
 * Správa dětských profilů (1.5.0): přepínání, přidání, úprava, smazání.
 * Potvrzení smazání je druhá obrazovka v rámci stejného místa, ne
 * vyskakovací okno. Poslední profil smazat nejde.
 */
export default function ProfilesScreen({ profiles, onActivate, onEdit, onCreate, onDelete, onBack }: Props) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="card">
      <h2>👧👦 Profily dětí</h2>
      <p className="sub">
        Každé dítě má svůj profil — jméno, avatara, adresu a svůj pokrok.
        Hraje vždycky jen aktivní profil. Všechno zůstává jen v tomto zařízení.
      </p>

      {profiles.profiles.map((p) => {
        const isActive = p.id === profiles.activeId;
        const address = [p.street, p.houseNumber, p.city].filter(Boolean).join(" ") || "Adresa nevyplněna";
        return (
          <div key={p.id} className={`profile-row${isActive ? " active" : ""}`}>
            <img src={`/${AVATARS[p.avatar].file}`} alt={AVATARS[p.avatar].label} width="52" height="52" />
            <div className="profile-info">
              <div>
                <b>{p.name}</b>
                {p.age !== null ? `, ${p.age} let` : ""}
                {isActive ? " — hraje teď" : ""}
              </div>
              <div className="hint-text">{address}</div>
            </div>
            <div className="profile-actions">
              {!isActive && (
                <button type="button" className="btn ghost small" onClick={() => onActivate(p.id)}>
                  Hrát jako {p.name}
                </button>
              )}
              <button type="button" className="btn ghost small" onClick={() => onEdit(p)}>
                Upravit
              </button>
              {profiles.profiles.length > 1 &&
                (confirmDeleteId === p.id ? (
                  <button
                    type="button"
                    className="btn ghost small"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      onDelete(p.id);
                    }}
                  >
                    Opravdu smazat?
                  </button>
                ) : (
                  <button type="button" className="btn ghost small" onClick={() => setConfirmDeleteId(p.id)}>
                    Smazat
                  </button>
                ))}
            </div>
          </div>
        );
      })}

      <button className="btn blue" onClick={onCreate}>
        ➕ Přidat dítě
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
