import CategoryIcon from "./CategoryIcon";
import { SAFETY_CARD_TITLE, SAFETY_GROUPS, SAFETY_STAY_LINE } from "../data/safetyTeaching";

interface Props {
  /** Výuková věta k této situaci (dřív safetyBefore) — jen informace, žádná brána. */
  scenarioText?: string;
}

/**
 * Výuková karta „Kdy jít do bezpečí" (1.18.8) v detailu scénáře
 * před číselníkem. Nahradila bezpečnostní bránu „Jsem v bezpečí,
 * chci volat" (rozhodnutí Jiřího 11. 12. 2026) — nic nepotvrzuje,
 * číselník je pod ní hned vidět. Obsah čeká na odbornou revizi.
 */
export default function SafetyTeachingCard({ scenarioText }: Props) {
  return (
    <div className="safety-card">
      <h3>
        <CategoryIcon category="bezpecnost" size={22} />
        {SAFETY_CARD_TITLE}
      </h3>
      {scenarioText && <p className="safety-scenario">{scenarioText}</p>}
      <ul className="safety-groups">
        {SAFETY_GROUPS.map((g) => (
          <li key={g.id}>
            <span className="safety-ico" aria-hidden="true">{g.icon}</span>
            <span>
              <b>{g.title}:</b> {g.text}
            </span>
          </li>
        ))}
      </ul>
      <p className="safety-stay">{SAFETY_STAY_LINE}</p>
      <p className="hint-text">Čeká na odborné schválení</p>
    </div>
  );
}
