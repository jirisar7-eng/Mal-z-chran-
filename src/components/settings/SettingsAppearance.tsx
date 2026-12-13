import { useState } from "react";
import { DEFAULT_THEME } from "../../lib/theme";
import type { ThemeSettings } from "../../lib/theme";
import ThemeSettingsPanel from "../ThemeSettings";
import type { Settings } from "../../types";
import { resolveChristmasTheme } from "../../lib/christmas";
import { IconPalette } from "../MenuIcons";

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
      <h2><IconPalette size={24} /> Vzhled</h2>
      <p className="sub">
        Motiv a velikost textu se ukládají pro toto dítě. Změna se hned
        ukáže i uloží — po obnovení stránky zůstane.
      </p>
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
      <p className="hint-text" style={{ marginTop: 4 }}>
        Jemné statické vločky a čepice na Samovi — nic nebliká ani se
        nehýbe. V prosinci je zapnutý sám, tady ho můžete vypnout.
      </p>
      <button className="btn" onClick={() => onSave({ ...settings, theme, christmasTheme: christmas })}>
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
