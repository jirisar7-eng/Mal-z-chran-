import { useState } from "react";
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
 *
 * UX audit 13. 12. 2026 (P1-1): dlouhá karta schovávala číselník
 * a tlačítko Zavolat pod ohyb (1,46 obrazovky). Nově je vidět jen
 * jeden řádek pro danou situaci (první věta safetyBefore) a zbytek
 * — celé znění, skupiny Ven/Dovnitř/Nahoru a věta s číslem — je
 * pod tlačítkem „Kdy jít do bezpečí". Číselník i Zavolat tak jsou
 * na mobilu vidět bez scrollu. Tlačítko min. 56 px, text min. 17 px.
 */
const GROUP_SCENARIOS = new Set(["pozar", "plyn", "bourka"]);

/** První věta výukové věty scénáře — jeden řádek nad číselníkem. */
function firstSentence(text: string): string {
  const match = text.match(/^.*?[.!?](?=\s|$)/);
  return match ? match[0] : text;
}

export default function SafetyTeachingCard({ scenario }: Props) {
  const [expanded, setExpanded] = useState(false);
  const showGroups = GROUP_SCENARIOS.has(scenario.id);
  const callLine = `V téhle situaci volej ${scenario.number} (${scenario.numberName}) — nebo vždycky 112.`;
  const oneLine = scenario.safetyBefore ? firstSentence(scenario.safetyBefore) : callLine;
  /* V rozbalení jen zbytek věty, první věta už je vidět nahoře. */
  const rest =
    scenario.safetyBefore && scenario.safetyBefore.startsWith(oneLine)
      ? scenario.safetyBefore.slice(oneLine.length).trim()
      : scenario.safetyBefore;
  const hasMore =
    showGroups ||
    (scenario.safetyBefore !== undefined && scenario.safetyBefore !== oneLine) ||
    oneLine !== callLine;
  return (
    <div className="safety-card" style={{ padding: 12, marginBottom: 10 }}>
      {/* Jeden řádek pro situaci + tlačítko vedle něj — karta tak
          číselník neposouvá pod ohyb ani u delších vět. */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <p
          className="safety-scenario"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flex: 1,
            minWidth: 0,
            margin: 0,
            fontSize: 17,
            lineHeight: 1.35,
          }}
        >
          <CategoryIcon category="bezpecnost" size={22} />
          <span>{oneLine}</span>
        </p>
        {hasMore && (
          <button
            type="button"
            className="btn ghost"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            style={{
              width: 132,
              flexShrink: 0,
              minHeight: 56,
              marginTop: 0,
              padding: "8px 10px",
              fontSize: 17,
              lineHeight: 1.25,
            }}
          >
            {SAFETY_CARD_TITLE} {expanded ? "▴" : "▾"}
          </button>
        )}
      </div>
      {expanded && (
        <div style={{ marginTop: 10 }}>
          {rest && (
            <p className="safety-scenario" style={{ fontSize: 17, marginBottom: 10 }}>
              {rest}
            </p>
          )}
          {showGroups && (
            <ul className="safety-groups">
              {SAFETY_GROUPS.map((g) => (
                <li key={g.id} style={{ fontSize: 17 }}>
                  <span className="safety-ico" aria-hidden="true">{g.icon}</span>
                  <span>
                    <b>{g.title}:</b> {g.text}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="safety-stay" style={{ fontSize: 17, marginBottom: 0 }}>
            {callLine}
          </p>
        </div>
      )}
    </div>
  );
}
