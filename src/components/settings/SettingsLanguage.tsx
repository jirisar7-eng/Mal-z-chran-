import { useState } from "react";
import type { AppLanguage, Settings } from "../../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Jazyk (1.18.7). Právě jedno téma: čeština /
 * slovenština celé aplikace (UI, scénáře, výuka, nápověda, podmínky,
 * AI dispečer, předčítání i hlasové odpovídání). Čísla 112/150/155/158
 * se nemění.
 */
export default function SettingsLanguage({ settings, onSave, onBack }: Props) {
  const [language, setLanguage] = useState<AppLanguage>(settings.language ?? "cs");
  const save = () => onSave({ ...settings, language });

  const choice = (value: AppLanguage, label: string, sub: string) => (
    <button
      type="button"
      className={`btn ${language === value ? "" : "ghost"}`}
      aria-pressed={language === value}
      onClick={() => setLanguage(value)}
      style={{ minHeight: 56 }}
    >
      {label}
      <small className="menu-sub">{sub}</small>
    </button>
  );

  return (
    <div className="card">
      <h2>Jazyk</h2>
      <p className="sub">
        Jazyk celé aplikace — obrazovky, scénáře, výuka, nápověda,
        podmínky i hlas dispečera. Tísňová čísla 112, 150, 155 a 158
        jsou v obou jazycích stejná.
      </p>
      {choice("cs", "Čeština", "Výchozí jazyk aplikace")}
      {choice("sk", "Slovenština", "Celá aplikácia po slovensky")}
      <p className="hint-text">
        Slovenský překlad čeká na kontrolu rodilým mluvčím; v podmínkách
        užití je to výslovně uvedeno.
      </p>
      <button className="btn" onClick={save}>
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
