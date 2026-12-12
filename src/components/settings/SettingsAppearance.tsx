import { useState } from "react";
import { applyTheme, DEFAULT_THEME } from "../../lib/theme";
import type { ThemeSettings } from "../../lib/theme";
import ThemeSettingsPanel from "../ThemeSettings";
import type { Settings } from "../../types";
import { resolveChristmasTheme } from "../../lib/christmas";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Vzhled (1.15.5, dřív sekce v jednom
 * dlouhém nastavení). Právě jedno téma: motiv, vlastní barvy
 * a velikost textu. Náhled se aplikuje hned, uloží se tlačítkem
 * Uložit; při návratu bez uložení se vrátí původní motiv.
 */
export default function SettingsAppearance({ settings, onSave, onBack }: Props) {
  const [theme, setTheme] = useState<ThemeSettings>(settings.theme ?? DEFAULT_THEME);
  const [christmas, setChristmas] = useState(resolveChristmasTheme(settings.christmasTheme));

  const cancel = () => {
    applyTheme(document.documentElement, settings.theme ?? DEFAULT_THEME);
    document.body.classList.toggle("christmas", resolveChristmasTheme(settings.christmasTheme));
    onBack();
  };

  return (
    <div className="card">
      <h2>🎨 Vzhled</h2>
      <p className="sub">
        Motiv a velikost textu se ukládají pro toto dítě. Změna se hned
        ukáže — uloží se až tlačítkem Uložit.
      </p>
      <ThemeSettingsPanel value={theme} onChange={setTheme} />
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
          }}
        />
        <span>🎄 Vánoční vzhled</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Jemné statické vločky a čepice na Samovi — nic nebliká ani se
        nehýbe. V prosinci je zapnutý sám, tady ho můžete vypnout.
      </p>
      <button className="btn" onClick={() => onSave({ ...settings, theme, christmasTheme: christmas })}>
        Uložit
      </button>
      <button className="btn ghost" onClick={cancel}>
        ← Zpět
      </button>
    </div>
  );
}
