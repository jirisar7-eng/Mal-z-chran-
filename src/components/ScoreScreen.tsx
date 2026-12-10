import SkillsFeedback from "./SkillsFeedback";
import { getTipsForScenario } from "../data/tips";
import { resolveAudience } from "../lib/audience";
import { badgeDef } from "../lib/badges";
import type { BadgeId } from "../lib/badges";
import {
  scoreChecks,
  scoreEncouragement,
  scoreHeadline,
  scoreTitle,
  starsLine,
  tipsHeading,
} from "../lib/addressing";
import type { ChildProfile, Scenario, Settings, StepResult } from "../types";

interface Props {
  scenario: Scenario;
  settings: Settings;
  /** Aktivní profil — oslovení a tón hodnocení podle jeho typu (1.7.0). */
  profile: ChildProfile;
  results: StepResult[];
  stars: number;
  /** Odznaky odemčené tímto hovorem (1.8.0) — ukážou se v hodnocení. */
  newlyUnlocked?: BadgeId[];
  onRetry: () => void;
  onOther: () => void;
}

export default function ScoreScreen({ scenario, settings, profile, results, stars, newlyUnlocked, onRetry, onOther }: Props) {
  const audience = resolveAudience(profile);
  const adult = audience === "adult";
  const checks = scoreChecks(audience, scenario.number).map((text, i) => ({
    ok: i === 0 || i === 3 ? true : Boolean(results[i - 1]?.ok),
    text,
  }));

  const tips = [...new Set(results.filter((r) => r.tip).map((r) => r.tip as string))];
  const scenarioTips = getTipsForScenario(scenario.id);
  const name = settings.childName ? `, ${settings.childName}` : "";
  const title = scoreTitle(audience, name, stars);
  const headline = scoreHeadline(audience, stars);
  const starsText = starsLine(audience, stars);

  return (
    <div className="card">
      <div className="score-head">
        {!adult && <img src="/mascot.svg" alt="Sam Záchranář" width="64" height="64" />}
        <div>
          <h2>{title}</h2>
          <p className="sub" style={{ marginBottom: 0 }}>{headline}</p>
        </div>
      </div>
      {starsText ? (
        <div className="check">{starsText}</div>
      ) : (
        <div className="check">Souhrn dovedností z tréninku je níže.</div>
      )}
      {newlyUnlocked && newlyUnlocked.length > 0 && (
        <div className="new-badge">
          <b>🏅 Nový odznak!</b>
          {newlyUnlocked.map((id) => {
            const def = badgeDef(id);
            return (
              <div key={id} className="badge-item">
                <img src={`/${def.icon}`} alt={def.title} width="56" height="56" />
                <span className="badge-text">
                  <b>{def.title}</b>
                  <small>{def.description}</small>
                </span>
              </div>
            );
          })}
        </div>
      )}
      {checks.map((c, i) => (
        <div key={i} className="check">
          {c.ok ? "✅" : "💡"} {c.text}
        </div>
      ))}

      <SkillsFeedback results={results} audience={audience} />

      {tips.length > 0 ? (
        <div className="hint">
          💡 <b>{tipsHeading(audience)}</b>
          {tips.map((t, i) => (
            <div key={i}>• {t}</div>
          ))}
        </div>
      ) : (
        <div className="hint">
          💡 {scoreEncouragement(audience)}
        </div>
      )}
      {scenarioTips.length > 0 && (
        <div className="hint">
          💡 <b>Tipy k této situaci</b>
          {scenarioTips.map((t, i) => (
            <div key={i}>
              • {t.text}
              {t.medical && (
                <small> (Čeká na odborné schválení)</small>
              )}
            </div>
          ))}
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
