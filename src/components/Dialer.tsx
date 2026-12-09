import { useState } from "react";
import type { Scenario } from "../types";

interface Props {
  scenario: Scenario;
  onCall: () => void;
  onBack: () => void;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "112"];
const EMERGENCY_NUMBERS = ["112", "150", "155", "158"];

export default function Dialer({ scenario, onCall, onBack }: Props) {
  const [dialed, setDialed] = useState("");
  const [hint, setHint] = useState<{ bad: boolean; text: string } | null>(null);

  const press = (key: string) => {
    if (key === "⌫") setDialed((d) => d.slice(0, -1));
    else if (key === "112") setDialed("112");
    else if (dialed.length < 3) setDialed((d) => d + key);
  };

  const call = () => {
    const okNumbers = ["112", scenario.number];
    if (okNumbers.includes(dialed)) {
      onCall();
      return;
    }
    if (EMERGENCY_NUMBERS.includes(dialed)) {
      setHint({
        bad: true,
        text: `Na číslo ${dialed} ses dovolal/a, ale pro tuto situaci je lepší ${scenario.number} (${scenario.numberName}) nebo 112 — to funguje vždycky. Zkus to znovu.`,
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
      <div className="steps">
        <div className="step on">1. Vytoč číslo</div>
        <div className="step">2. Popiš situaci</div>
        <div className="step">3. Hodnocení</div>
      </div>
      <h2>
        {scenario.icon} {scenario.title}
      </h2>
      <p className="sub">
        {scenario.description} Vytoč číslo, na které zavoláš.
      </p>
      <div className="phone-display">{dialed ? dialed.split("").join(" ") : "_ _ _"}</div>
      <div className="pad">
        {KEYS.map((k) => (
          <button key={k} className="key" onClick={() => press(k)}>
            {k}
          </button>
        ))}
      </div>
      <button className="btn red" disabled={dialed.length < 3} onClick={call}>
        📞 Zavolat
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět k výběru
      </button>
      {hint && (
        <div className={`hint${hint.bad ? " bad" : ""}`}>
          <span dangerouslySetInnerHTML={{ __html: hint.text }} />
        </div>
      )}
    </div>
  );
}
