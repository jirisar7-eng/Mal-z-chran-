import type { Scenario, Settings, StepResult } from "../types";

interface Props {
  scenario: Scenario;
  settings: Settings;
  results: StepResult[];
  stars: number;
  onRetry: () => void;
  onOther: () => void;
}

export default function ScoreScreen({ scenario, settings, results, stars, onRetry, onOther }: Props) {
  const checks = [
    { ok: true, text: `Vytočil/a jsi správné číslo (${scenario.number} nebo 112).` },
    { ok: Boolean(results[0]?.ok), text: "Řekl/a jsi, co se stalo." },
    { ok: Boolean(results[1]?.ok), text: "Řekl/a jsi, kde jsi." },
    { ok: true, text: "Zůstal/a jsi v klidu a poslouchal/a jsi dispečera." },
  ];

  const tips = [...new Set(results.filter((r) => r.tip).map((r) => r.tip as string))];
  const name = settings.childName ? `, ${settings.childName}` : "";
  const title = stars === 3 ? `Skvělá práce${name}! 🎉` : `Dobrá práce${name}! 👍`;

  return (
    <div className="card">
      <div className="steps">
        <div className="step">1. Vytoč číslo</div>
        <div className="step">2. Popiš situaci</div>
        <div className="step on">3. Hodnocení</div>
      </div>
      <h2>{title}</h2>
      <div className="check">⭐ Získal/a jsi {stars} ze 3 hvězdiček.</div>
      {checks.map((c, i) => (
        <div key={i} className="check">
          {c.ok ? "✅" : "💡"} {c.text}
        </div>
      ))}
      {tips.length > 0 ? (
        <div className="hint">
          💡 <b>Na příště si zapamatuj:</b>
          {tips.map((t, i) => (
            <div key={i}>• {t}</div>
          ))}
        </div>
      ) : (
        <div className="hint">
          💡 Všechno jsi zvládl/a skvěle. Zkus si to ještě někdy zopakovat — třeba
          s jinou situací.
        </div>
      )}
      <button className="btn" onClick={onRetry}>
        🔄 Zkusit stejnou situaci znovu
      </button>
      <button className="btn ghost" onClick={onOther}>
        Vybrat jinou situaci
      </button>
    </div>
  );
}
