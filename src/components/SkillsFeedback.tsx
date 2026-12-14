import { nextTimePrefix, skillLabel } from "../lib/addressing";
import type { Audience, SkillId, StepResult } from "../types";
import { IconBulb, IconCheckCircle } from "./MenuIcons";

interface Props {
  results: StepResult[];
  /** Typ profilu (1.7.0) — popisky dovedností v jeho oslovení. */
  audience?: Audience;
  /** Scénář pro přesný popisek dovednosti (požár ≠ stav člověka). */
  scenarioId?: string;
}

/**
 * Detailní zpětná vazba po hovoru (specifikace 2.4): co se povedlo
 * a na čem příště jemně zapracovat. Bez známkování, bez slova „špatně".
 * Hovor došel až do závěru, takže „nepoložil/a jsi telefon jako první"
 * je vždy mezi zvládnutými dovednostmi.
 */
export default function SkillsFeedback({ results, audience, scenarioId }: Props) {
  const earnedSkills: SkillId[] = [];
  const missedSkills: SkillId[] = [];
  for (const r of results) {
    if (!r.skill) continue;
    if (r.ok) {
      if (!earnedSkills.includes(r.skill)) earnedSkills.push(r.skill);
    } else if (!missedSkills.includes(r.skill)) {
      missedSkills.push(r.skill);
    }
  }
  if (!earnedSkills.includes("nezavesil-prvni") && !missedSkills.includes("nezavesil-prvni")) {
    earnedSkills.push("nezavesil-prvni");
  }

  return (
    <>
      {earnedSkills.length > 0 && (
        <>
          <h3>Co se povedlo</h3>
          {earnedSkills.map((s) => (
            <div key={s} className="check">
              <IconCheckCircle size={20} /> {skillLabel(s, audience, scenarioId)}
            </div>
          ))}
        </>
      )}
      {missedSkills.length > 0 && (
        <>
          <h3>Na čem příště jemně zapracovat</h3>
          {missedSkills.map((s) => (
            <div key={s} className="check">
              <IconBulb size={20} /> {nextTimePrefix(audience)}
              {skillLabel(s, audience, scenarioId).replace(/^[A-ZŘŠ]/, (c) => c.toLowerCase())}
            </div>
          ))}
        </>
      )}
    </>
  );
}
