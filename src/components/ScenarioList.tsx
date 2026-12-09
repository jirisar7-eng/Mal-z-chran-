import type { Progress, Scenario } from "../types";

interface Props {
  scenarios: Scenario[];
  progress: Progress;
  onSelect: (scenario: Scenario) => void;
  onRandom: () => void;
  onSettings: () => void;
  onAddress: () => void;
  onCustom: () => void;
}

export default function ScenarioList({ scenarios, progress, onSelect, onRandom, onSettings, onAddress, onCustom }: Props) {
  return (
    <>
      <header className="home-head">
        <div className="logo">🚑</div>
        <div>
          <h1>Malý záchranář</h1>
          <p className="home-sub">Trénink volání pomoci pro děti</p>
        </div>
      </header>
      <div className="notice">
        ⚠️ Tohle je jen trénink a hra. Nikdy se odsud doopravdy nikam
        nedovoláš. Když se něco stane doopravdy, volej <b>112</b>.
      </div>
      <h2 className="section-title">Vyber, co se stalo:</h2>
      {scenarios.map((s) => {
        const p = progress[s.id];
        const stars = p?.stars ? "★".repeat(p.stars) + "☆".repeat(3 - p.stars) : "";
        return (
          <button key={s.id} className="scen" onClick={() => onSelect(s)}>
            <span className="ico">{s.icon}</span>
            <span className="scen-text">
              <span className="scen-title">{s.title}</span>
              <small>{s.description}</small>
            </span>
            {stars && <span className="stars">{stars}</span>}
            <span className="chev">›</span>
          </button>
        );
      })}
      <button className="btn blue" onClick={onRandom}>
        🎲 Náhodná situace
      </button>
      <div className="numbers">
        <span><b>112</b> — tísňová linka</span>
        <span><b>155</b> — záchranka</span>
        <span><b>150</b> — hasiči</span>
        <span><b>158</b> — policie</span>
      </div>
      <button className="btn ghost small" onClick={onAddress}>
        🏠 Nauč se svou adresu
      </button>
      <button className="btn ghost small" onClick={onSettings}>
        ⚙️ Nastavení pro rodiče
      </button>
      <button className="btn ghost small" onClick={onCustom}>
        ✏️ Vlastní situace (pro rodiče)
      </button>
    </>
  );
}
