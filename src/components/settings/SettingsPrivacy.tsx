import { useState } from "react";
import DeleteAllData from "../DeleteAllData";
import type { Settings } from "../../types";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Soukromí a data (1.15.5, dřív sekce
 * v jednom dlouhém nastavení). Právě jedno téma: co aplikace
 * odesílá (anonymní statistiky) a smazání všech dat.
 */
export default function SettingsPrivacy({ settings, onSave, onBack }: Props) {
  const [statsEnabled, setStatsEnabled] = useState(settings.statsEnabled ?? false);

  return (
    <div className="card">
      <h2>🔒 Soukromí a data</h2>
      <p className="sub">
        Co aplikace odesílá a jak všechna data smazat. Pokrok, nastavení
        a profily jinak zůstávají jen v tomto zařízení.
      </p>
      <div className="row">
        <button
          className={`toggle${statsEnabled ? " on" : ""}`}
          role="switch"
          aria-checked={statsEnabled}
          aria-label="Anonymní statistiky"
          onClick={() => setStatsEnabled((v) => !v)}
        />
        <span>📊 Anonymní statistiky</span>
      </div>
      <p className="hint-text" style={{ marginTop: 4 }}>
        Výchozí je vypnuto — zapnutím dáváte souhlas. Když je zapnuto, aplikace pošle na náš server jen anonymní počty —
        typ události (návštěva, zahájení a dokončení tréninku, stažení APK),
        id situace a verzi aplikace. Žádná jména, adresy ani údaje o dítěti.
        Události se na serveru uchovávají nejvýš 2 roky. Když vypnete,
        nic se neodesílá — ani dřív uložená fronta. Lokální počítadlo
        na tomto zařízení běží dál, to nikam nejde.
      </p>

      <DeleteAllData />

      <button className="btn" onClick={() => onSave({ ...settings, statsEnabled })}>
        Uložit
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
