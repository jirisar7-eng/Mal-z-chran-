import { useState } from "react";
import type { Settings } from "../../types";
import { APP_VERSION, APP_VERSION_LABEL } from "../../data/changelog";
import { checkVersionJson } from "../../lib/updateManager";
import { IconGear } from "../MenuIcons";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Aktualizace (1.18.22). Právě jedno téma:
 * automatické aktualizace aplikace a ruční kontrola nové verze.
 * Výchozí zapnuté: nová verze se stáhne na pozadí a přechod
 * proběhne sám na bezpečné obrazovce, nikdy uprostřed hovoru,
 * tréninku ani omalovánky. Data dítěte se aktualizací nemažou.
 */
export default function SettingsUpdates({ settings, onSave, onBack }: Props) {
  const [autoUpdate, setAutoUpdate] = useState(settings.autoUpdate ?? true);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const manualCheck = async () => {
    setChecking(true);
    setResult(null);
    try {
      // Service worker (PWA): vynutit kontrolu nové verze hned.
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update();
      }
      const newer = await checkVersionJson(fetch, APP_VERSION);
      if (newer) {
        setResult("Nová verze je připravená. Aktualizuji…");
        window.setTimeout(() => window.location.reload(), 600);
      } else {
        setResult(`Máte nejnovější verzi ${APP_VERSION_LABEL}.`);
      }
    } catch {
      setResult("Kontrola se nepodařila — zkuste to prosím znovu, až budete online.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="card">
      <h2><IconGear size={24} /> Aktualizace</h2>
      <p className="sub">
        Současná verze: Bezpečně se Samem {APP_VERSION_LABEL}.
      </p>
      <div className="row">
        <button
          className={`toggle${autoUpdate ? " on" : ""}`}
          role="switch"
          aria-checked={autoUpdate}
          aria-label="Automatické aktualizace"
          onClick={() => setAutoUpdate((v) => !v)}
        />
        <span>Automatické aktualizace</span>
      </div>
      <details className="song-lyrics">
        <summary style={{ display: "list-item", padding: "14px 0" }}>Jak automatické aktualizace fungují</summary>
        <p className="hint-text" style={{ marginTop: 4 }}>
          Když vyjde nová verze, aplikace si ji sama stáhne na pozadí
        a přejde na ni bez zavírání a bez ručního obnovování.
        Nikdy uprostřed hovoru, tréninku ani omalovánky — tam se
        aktualizace odloží, až bude bezpečno. Profily, pokrok
        i nastavení dítěte zůstanou zachované a stažené písničky
        se nemažou. Když automatické aktualizace vypnete, nová verze
          se nabídne tlačítkem na domovské obrazovce.
        </p>
      </details>
      <button type="button" className="btn ghost" onClick={manualCheck} disabled={checking}>
        {checking ? "Kontroluji…" : "Zkontrolovat aktualizace"}
      </button>
      {result && (
        <p className="hint-text" role="status" style={{ marginTop: 8 }}>{result}</p>
      )}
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
        <button className="btn" style={{ flex: 2, marginTop: 0 }} onClick={() => onSave({ ...settings, autoUpdate })}>
          Uložit
        </button>
      </div>
    </div>
  );
}
