import { assetUrl } from "../lib/assetUrl";
import { NUMBER_SECTIONS } from "../data/whichNumber";
import { speakWithVoice } from "../lib/voice";
import type { Scenario, Settings } from "../types";

interface Props {
  settings: Settings;
  scenarios: Scenario[];
  onSelect: (scenario: Scenario) => void;
  onBack: () => void;
}

/**
 * „Kdy volat které číslo" (1.18.7) — mřížka velkých piktogramových
 * dlaždic podle linek 150/155/158/112. Ťuknutí na dlaždici situaci
 * přečte nahlas (stejné předčítání jako reproduktor u odpovědí,
 * vč. AI hlasu a slovenštiny); otevření scénáře je samostatné
 * tlačítko pod dlaždicí, aby se čtení a otevření nepletly
 * nečtoucímu dítěti. Popisky min. 17 px, dlaždice min. 56 px.
 */
export default function WhichNumberScreen({ settings, scenarios, onSelect, onBack }: Props) {
  return (
    <div className="card">
      <h2>Kdy volat které číslo</h2>
      <p className="sub">
        Ťukni na obrázek a poslechneš si, kdy se které číslo volá.
        Tohle je jen trénink — nikam se doopravdy nevolá.
      </p>
      {NUMBER_SECTIONS.map((section) => (
        <section key={section.number} aria-label={`${section.number} ${section.name}`}>
          <h3 className="number-section-title" style={{ background: section.color }}>
            {section.number} — {section.name}
          </h3>
          <div className="tile-grid">
            {section.tiles.map((tile) => {
              const scenario = tile.scenarioId
                ? scenarios.find((s) => s.id === tile.scenarioId)
                : undefined;
              return (
                <div key={`${section.number}-${tile.label}`} className="number-tile-wrap">
                  <button
                    type="button"
                    className="number-tile-btn"
                    aria-label={`Přečíst: ${tile.label}, volat ${section.number}`}
                    onClick={() =>
                      speakWithVoice(
                        `${tile.label}. Volej ${section.number}, ${section.name}.`,
                        settings,
                      )
                    }
                  >
                    <img src={assetUrl(tile.illustration)} alt="" />
                    <span>{tile.label}</span>
                  </button>
                  {scenario && (
                    <button
                      type="button"
                      className="btn ghost tile-open"
                      onClick={() => onSelect(scenario)}
                    >
                      Trénovat: {scenario.title}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <p className="hint-text">
        112 funguje vždy — když si nejsi jistý/á, kterou složku volat, volej 112.
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
