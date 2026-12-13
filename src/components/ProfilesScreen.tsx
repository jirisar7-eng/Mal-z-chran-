import { assetUrl } from "../lib/assetUrl";
import { useState } from "react";
import { AVATARS } from "../types";
import type { ChildProfile, ProfilesState, Progress, Scenario } from "../types";

interface Props {
  profiles: ProfilesState;
  onActivate: (id: string) => void;
  onEdit: (profile: ChildProfile) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  /**
   * Rodičovský režim (1.18.0): true = správa profilů (upravit,
   * smazat, přidat) — jen po odemčení PINem ze „Více" / nastavení.
   * false = dětský režim (jen přepnutí, kdo hraje) — vstup ze
   * spodního menu „Profily", bez PINu, aby se dítě vždy dostalo
   * ke cvičení. Výchozí true (staré chování pro ostatní volající).
   */
  parentMode?: boolean;
  /** Pokrok aktivního profilu pro cestu pokroku (1.18.0). */
  progress?: Progress;
  /** Všechny situace (vestavěné + vlastní) pro cestu pokroku. */
  scenarios?: Scenario[];
}

/**
 * Správa dětských profilů (1.5.0): přepínání, přidání, úprava, smazání.
 * Potvrzení smazání je druhá obrazovka v rámci stejného místa, ne
 * vyskakovací okno. Poslední profil smazat nejde.
 */
function activeProfileName(profiles: ProfilesState): string {
  return profiles.profiles.find((p) => p.id === profiles.activeId)?.name ?? "";
}

export default function ProfilesScreen({ profiles, onActivate, onEdit, onCreate, onDelete, onBack, parentMode = true, progress = {}, scenarios = [] }: Props) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="card">
      <h2>Profily dětí</h2>
      <p className="sub">
        Každé dítě má svůj profil — jméno, avatara, adresu a svůj pokrok.
        Hraje vždycky jen aktivní profil. Všechno zůstává jen v tomto zařízení.
      </p>

      {profiles.profiles.map((p) => {
        const isActive = p.id === profiles.activeId;
        const address = [p.street, p.houseNumber, p.city].filter(Boolean).join(" ") || "Adresa nevyplněna";
        return (
          <div key={p.id} className={`profile-row${isActive ? " active" : ""}`}>
            <img src={assetUrl(AVATARS[p.avatar].file)} alt={AVATARS[p.avatar].label} width="52" height="52" />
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
              {parentMode && (
                <button type="button" className="btn ghost small" onClick={() => onEdit(p)}>
                  Upravit
                </button>
              )}
              {parentMode && profiles.profiles.length > 1 &&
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

      {scenarios.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <b>Cesta pokroku — {activeProfileName(profiles)}</b>
          <div className="profile-journey" aria-label="Cesta pokroku">
            {scenarios.map((s, i) => {
              const done = (progress[s.id]?.count ?? 0) > 0;
              const isNext = !done && scenarios.slice(0, i).every((x) => (progress[x.id]?.count ?? 0) > 0);
              return (
                <span key={s.id} style={{ display: "contents" }}>
                  {i > 0 && <span className={`journey-line${done ? " done" : ""}`} />}
                  <span className={`journey-dot${done ? " done" : isNext ? " next" : ""}`} aria-label={s.title}>
                    {done ? "✓" : isNext ? "→" : "·"}
                  </span>
                </span>
              );
            })}
          </div>
          <p className="small-note" style={{ textAlign: "left", marginTop: 10 }}>
            Zvládnuto {scenarios.filter((s) => (progress[s.id]?.count ?? 0) > 0).length} z {scenarios.length} situací.
            Hvězdičky se nikdy neberou zpět.
          </p>
        </div>
      )}
      {parentMode && (
        <button className="btn blue" onClick={onCreate}>
          Přidat dítě
        </button>
      )}
      {!parentMode && (
        <p className="hint-text">
          Profily přidává, upravuje a maže jen rodič — v sekci Více
          po odemčení PINem (Dítě a trénink → Profily dětí).
        </p>
      )}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
