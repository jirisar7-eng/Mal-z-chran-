import { SCENARIOS } from "../data/scenarios";
import type { Progress, Scenario } from "../types";

interface Props {
  progress: Progress;
  onSelect: (scenario: Scenario) => void;
  onSettings: () => void;
  onAddress: () => void;
}

export default function ScenarioList({ progress, onSelect, onSettings, onAddress }: Props) {
  return (
    <div className="card">
      <h1>🚑 Malý záchranář</h1>
      <p className="sub">Trénink volání pomoci pro děti</p>
      <div className="notice">
        <b>⚠️ Důležité:</b> Tohle je jen trénink a hra. Nikdy se odsud doopravdy
        nikam nedovoláš. Když se něco stane doopravdy, volej <b>112</b>.
      </div>
      <h2>Vyber, co se stalo:</h2>
      {SCENARIOS.map((s) => {
        const p = progress[s.id];
        const stars = p?.stars ? "★".repeat(p.stars) + "☆".repeat(3 - p.stars) : "";
        return (
          <button key={s.id} className="scen" onClick={() => onSelect(s)}>
            <span className="ico">{s.icon}</span>
            <span>
              {s.title}
              <small>{s.description}</small>
            </span>
            <span className="stars">{stars}</span>
          </button>
        );
      })}
      <div className="numbers">
        <span>112 — tísňová linka</span>
        <span>155 — záchranka</span>
        <span>150 — hasiči</span>
        <span>158 — policie</span>
      </div>
      <button className="btn ghost small" onClick={onAddress}>
        🏠 Nauč se svou adresu
      </button>
      <button className="btn ghost small" onClick={onSettings}>
        ⚙️ Nastavení pro rodiče
      </button>
    </div>
  );
}
