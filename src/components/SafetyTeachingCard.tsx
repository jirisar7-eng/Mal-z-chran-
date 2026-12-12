import CategoryIcon from "./CategoryIcon";
import { SAFETY_CARD_TITLE, SAFETY_GROUPS } from "../data/safetyTeaching";
import type { Scenario } from "../types";

interface Props {
  scenario: Scenario;
}

/**
 * Výuková karta „Kdy jít do bezpečí" (1.18.8) v detailu scénáře
 * před číselníkem. Od 1.18.9 (P1 z auditu) je obsah podle scénáře
 * a jeho čísla: generická věta „zůstaň u něj a volej 155" se
 * neukazuje u policie, hasičů ani kousnutí zvířetem. Tři skupiny
 * Ven/Dovnitř/Nahoru se ukazují jen u situací, kterých se týkají
 * (požár, plyn, bouřka); jinak platí výuková věta scénáře.
 * Obsah čeká na odbornou revizi.
 */
const GROUP_SCENARIOS = new Set(["pozar", "plyn", "bourka"]);

export default function SafetyTeachingCard({ scenario }: Props) {
  const showGroups = GROUP_SCENARIOS.has(scenario.id);
  return (
    <div className="safety-card">
      <h3>
        <CategoryIcon category="bezpecnost" size={22} />
        {SAFETY_CARD_TITLE}
      </h3>
      {scenario.safetyBefore && <p className="safety-scenario">{scenario.safetyBefore}</p>}
      {showGroups && (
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
      )}
      <p className="safety-stay">
        V téhle situaci volej {scenario.number} ({scenario.numberName}) — nebo
        vždycky 112.
      </p>
    </div>
  );
}
