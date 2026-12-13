import { assetUrl } from "../lib/assetUrl";
import SkillsFeedback from "./SkillsFeedback";
import { getTipsForScenario } from "../data/tips";
import { safetyTipForScenario } from "../data/safetyTeaching";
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
  /* Výukový tip „kdy jít do bezpečí" na konci scénáře (1.18.8) —
     místo dřívější bezpečnostní brány; obsah čeká na odbornou revizi. */
  const safetyTip = safetyTipForScenario(scenario.id) ?? scenario.safetyAfter ?? null;
  /* Jméno se předává syrové — scoreTitle si čárku přidá sám.
     Dřív tu bylo `, ${childName}` a scoreTitle přidalo další čárku:
     „Skvělá práce, , Dítě!" (2. průchod auditu 1.18.6, bod 1). */
  const title = scoreTitle(audience, settings.childName, stars);
  const headline = scoreHeadline(audience, stars);
  const starsText = starsLine(audience, stars);

  return (
    <div className="card">
      <div className="score-head">
        {!adult && <img className="score-sam" src={assetUrl("images/sam-cely.webp")} alt="Sam, pejsek záchranář" width="96" height="58" />}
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
          <b>Nový odznak!</b>
          {newlyUnlocked.map((id) => {
            const def = badgeDef(id);
            return (
              <div key={id} className="badge-item">
                <img src={assetUrl(def.icon)} alt={def.title} width="56" height="56" />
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

      {/* Dovednosti „popsal-situaci" a „uvedl-adresu" už stojí
          v čtyřbodovém checklistu nad touhle sekcí — do zpětné
          vazby se nepředávají, jinak by byly na obrazovce dvakrát
          (2. průchod auditu 1.18.6, bod 2d). */}
      <SkillsFeedback
        results={results.filter((r) => r.skill !== "popsal-situaci" && r.skill !== "uvedl-adresu")}
        audience={audience}
      />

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
            </div>
          ))}
        </div>
      )}
      {safetyTip && (
        <div className="hint">
          <b>Kdy jít do bezpečí</b>
          <div>
            • {safetyTip}
          </div>
        </div>
      )}
      {/* UX 1.18.23: akce byly až na 1,51 obrazovky pod tipy.
          Sticky lišta dole je drží viditelné (min. 56 px). */}
      <div
        style={{
          position: "sticky",
          bottom: 8,
          display: "flex",
          gap: 8,
          background: "var(--surface)",
          padding: "8px 0 4px",
          marginTop: 12,
        }}
      >
        <button className="btn" onClick={onOther} style={{ flex: 1, marginTop: 0, minHeight: 56, fontSize: 17 }}>
          Vybrat jinou situaci
        </button>
        <button className="btn ghost" onClick={onRetry} style={{ flex: 1, marginTop: 0, minHeight: 56, fontSize: 17 }}>
          Zkusit znovu
        </button>
      </div>
    </div>
  );
}
