import { useState } from "react";
import { applyTheme, DEFAULT_THEME } from "../../lib/theme";
import type { ThemeSettings } from "../../lib/theme";
import ThemeSettingsPanel from "../ThemeSettings";
import type { Settings } from "../../types";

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

  const cancel = () => {
    applyTheme(document.documentElement, settings.theme ?? DEFAULT_THEME);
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
      <button className="btn" onClick={() => onSave({ ...settings, theme })}>
        Uložit
      </button>
      <button className="btn ghost" onClick={cancel}>
        ← Zpět
      </button>
    </div>
  );
}
