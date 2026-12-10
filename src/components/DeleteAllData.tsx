import { useState } from "react";
import { clearAllData } from "../lib/storage";
import { clearProfilesData } from "../lib/profiles";
import { clearBadgesData } from "../lib/badges";

/**
 * Smazání všech dat aplikace (nastavení, pokrok, vlastní situace).
 * Potvrzení je druhá obrazovka v rámci stejného místa, ne vyskakovací
 * okno (podle pravidla „žádná vyskakovací okna"). Po smazání se
 * aplikace chová jako po první instalaci.
 */
export default function DeleteAllData() {
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <>
      <h3 style={{ marginTop: 24 }}>🗑️ Smazat všechna data</h3>
      <p className="sub">
        Smaže nastavení, pokrok, profily dětí, odznaky i vlastní situace.
        Aplikace pak bude jako po první instalaci. Smazání je nevratné.
      </p>
      {confirmDelete ? (
        <div className="hint bad">
          Opravdu smazat všechno?
          <div className="row">
            <button
              type="button"
              className="btn ghost small"
              style={{ flex: 1, marginTop: 8 }}
              onClick={() => {
                clearAllData();
                clearProfilesData();
                clearBadgesData();
                window.location.reload();
              }}
            >
              Ano, smazat vše
            </button>
            <button
              type="button"
              className="btn ghost small"
              style={{ flex: 1, marginTop: 8 }}
              onClick={() => setConfirmDelete(false)}
            >
              Ne, zpět
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn ghost small" onClick={() => setConfirmDelete(true)}>
          🗑️ Smazat všechna data aplikace
        </button>
      )}
    </>
  );
}
