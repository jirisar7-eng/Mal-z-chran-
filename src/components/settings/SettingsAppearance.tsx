import { useState } from "react";
import { DEFAULT_THEME } from "../../lib/theme";
import type { ThemeSettings } from "../../lib/theme";
import ThemeSettingsPanel from "../ThemeSettings";
import type { Settings } from "../../types";
import { resolveChristmasTheme } from "../../lib/christmas";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  /** Okamžité uložení bez potvrzovacího toastu (1.18.20): každá
   *  změna vzhledu se hned uloží do zařízení, aby po obnovení
   *  stránky zůstala. Chybí-li, použije se onSave. */
  onAutoSave?: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Vzhled (1.15.5, dřív sekce v jednom
 * dlouhém nastavení). Právě jedno téma: motiv, vlastní barvy
 * a velikost textu. Od 1.18.20 se každá změna hned ukáže
 * i uloží do zařízení (nález Jiřího: přepínač světlý/tmavý
 * „nefungoval" — náhled bez Uložit se při návratu/obnovení
 * ztratil). Tlačítko Uložit zůstává jako výslovné potvrzení.
 */
export default function SettingsAppearance({ settings, onSave, onAutoSave, onBack }: Props) {
  const [theme, setTheme] = useState<ThemeSettings>(settings.theme ?? DEFAULT_THEME);
  const [christmas, setChristmas] = useState(resolveChristmasTheme(settings.christmasTheme));
  const autoSave = onAutoSave ?? onSave;

  const changeTheme = (next: ThemeSettings) => {
    setTheme(next);
    autoSave({ ...settings, theme: next, christmasTheme: christmas });
  };

  return (
    <div className="card">
      {/* Nadpis „Vzhled“ má ThemeSettingsPanel — tady se neopakuje (audit UX 13. 12. 2026). */}
      <p className="sub">Změna se hned ukáže i uloží pro toto dítě.</p>
      <ThemeSettingsPanel value={theme} onChange={changeTheme} language={settings.language} />
      <div className="row" style={{ marginTop: 20 }}>
        <button
          className={`toggle${christmas ? " on" : ""}`}
          role="switch"
          aria-checked={christmas}
          aria-label="Vánoční vzhled"
          onClick={() => {
            const next = !christmas;
            setChristmas(next);
            document.body.classList.toggle("christmas", next);
            autoSave({ ...settings, theme, christmasTheme: next });
          }}
        />
        <span>Vánoční vzhled</span>
      </div>
      <details className="song-lyrics">
        <summary style={{ display: "list-item", padding: "14px 0" }}>Co vánoční vzhled dělá</summary>
        <p className="hint-text" style={{ marginTop: 4 }}>
          Jemné statické vločky a čepice na Samovi — nic nebliká ani se
          nehýbe. V prosinci je zapnutý sám, tady ho můžete vypnout.
        </p>
      </details>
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
        <button className="btn" style={{ flex: 2, marginTop: 0 }} onClick={() => onSave({ ...settings, theme, christmasTheme: christmas })}>
          Uložit
        </button>
      </div>
    </div>
  );
}
