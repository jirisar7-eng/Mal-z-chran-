import { useState } from "react";
import SafetyCard from "./SafetyCard";
import { dialedWrongNumber } from "../lib/addressing";
import { playDialBeep } from "../lib/beep";
import type { Audience, Scenario } from "../types";

interface Props {
  scenario: Scenario;
  /** Typ profilu (1.7.0) — oslovení ve zprávě o špatném čísle. */
  audience?: Audience;
  onCall: () => void;
  onBack: () => void;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "112"];
const EMERGENCY_NUMBERS = ["112", "150", "155", "158"];

export default function Dialer({ scenario, audience, onCall, onBack }: Props) {
  const [dialed, setDialed] = useState("");
  const [hint, setHint] = useState<{ bad: boolean; text: string } | null>(null);
  /** Bezpečnostní krok před voláním — dokud ho dítě nepotvrdí, číselník se neukáže. */
  const [safetyConfirmed, setSafetyConfirmed] = useState(!scenario.safetyBefore);

  const press = (key: string) => {
    if (key === "⌫") setDialed((d) => d.slice(0, -1));
    else if (key === "112") setDialed("112");
    else if (dialed.length < 3) setDialed((d) => d + key);
  };

  const call = () => {
    const okNumbers = ["112", scenario.number];
    if (okNumbers.includes(dialed)) {
      // Pípnutí po vytočení (1.18.1) — hraje vždy, je to součást
      // simulace hovoru, ne předčítání; klidný režim ho nevypíná.
      playDialBeep();
      onCall();
      return;
    }
    if (EMERGENCY_NUMBERS.includes(dialed)) {
      setHint({
        bad: true,
        text: dialedWrongNumber(audience, dialed, scenario.number, scenario.numberName),
      });
    } else {
      setHint({
        bad: true,
        text: `Tohle číslo na tísňovou linku nepatří. Zkus ${scenario.number} nebo 112 — to funguje vždycky.`,
      });
    }
    setDialed("");
  };

  return (
    <div className="card">
      <div className="quit-row">
        <button className="quit" onClick={onBack}>
          ✕ Ukončit trénink
        </button>
      </div>
      <h2>
        {scenario.illustration ? (
          <img className="scen-illustration small" src={`/${scenario.illustration}`} alt={scenario.title} />
        ) : (
          scenario.icon
        )}{" "}
        {scenario.title}
      </h2>
      <p className="sub">
        {scenario.description} Vytoč číslo, na které zavoláš.
      </p>

      {!safetyConfirmed && scenario.safetyBefore ? (
        <SafetyCard text={scenario.safetyBefore} onConfirm={() => setSafetyConfirmed(true)} />
      ) : (
        <>
          <div className="phone-display">{dialed ? dialed.split("").join(" ") : "_ _ _"}</div>
          <div className="pad">
            {KEYS.map((k) => (
              <button key={k} className="key" onClick={() => press(k)}>
                {k}
              </button>
            ))}
          </div>
          <button className="btn red" disabled={dialed.length < 3} onClick={call}>
            Zavolat
          </button>
          <p className="hint-text" style={{ marginTop: 12 }}>
            Po vytočení uslyšíš pípnutí a pak se ozve dispečer. Nezavěšuj,
            dokud ti to neřekne. Tohle je jen trénink, nic se doopravdy nevolá.
          </p>
          {hint && (
            <div className={`hint${hint.bad ? " bad" : ""}`}>
              <span dangerouslySetInnerHTML={{ __html: hint.text }} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
