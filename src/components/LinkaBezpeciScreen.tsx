import { assetUrl } from "../lib/assetUrl";
import { useState } from "react";
import { LINKA_BEZPECI_INFO, LINKA_STEPS } from "../data/linkaBezpeci";
import { speakWithVoice } from "../lib/voice";
import { IconSound } from "./MenuIcons";
import type { Settings } from "../types";

interface Props {
  settings: Settings;
  onBack: () => void;
}

/**
 * „Jak mluvit s Linkou bezpečí" (1.18.7) — simulovaný rozhovor
 * s konzultantem (116 111). Mimo tísňový číselník: číslo se tu
 * nevolá, jen se trénuje, jak rozhovor probíhá. Dole informace
 * pro dospělé o Rodičovské lince.
 */
export default function LinkaBezpeciScreen({ settings, onBack }: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const [reply, setReply] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const step = LINKA_STEPS[stepIndex];

  const answer = (index: number) => {
    const text = step.options[index].reply;
    setReply(text);
    if (settings.tts) speakWithVoice(text, settings);
    if (stepIndex + 1 >= LINKA_STEPS.length) {
      setDone(true);
    } else {
      setStepIndex(stepIndex + 1);
    }
  };

  return (
    <div className="card">
      <div className="call-top">
        <span className="train-badge">TRÉNINK · NENÍ TO SKUTEČNÉ VOLÁNÍ</span>
        <button className="quit" onClick={onBack}>
          ✕ Ukončit trénink
        </button>
      </div>
      <h2>Jak mluvit s Linkou bezpečí</h2>
      <img
        className="scen-illustration"
        src={assetUrl("illustrations/linka-bezpeci.svg")}
        alt="Telefon se srdcem — Linka bezpečí"
        style={{ width: 160, height: 120 }}
      />
      <p className="sub">
        Linka bezpečí {LINKA_BEZPECI_INFO.number}: pro {LINKA_BEZPECI_INFO.forWhom},
        {" "}{LINKA_BEZPECI_INFO.price}, {LINKA_BEZPECI_INFO.hours}, anonymní.
        Nemusíš říkat svoje jméno. Není to tísňové číslo — když ti někdo
        ubližuje právě teď a jsi v nebezpečí, volej 158.
      </p>
      <div className="bubble disp" aria-live="polite">
        <div className="who">Konzultant Linky bezpečí · {LINKA_BEZPECI_INFO.number}</div>
        <span>{reply ?? step.consultant}</span>
        <button
          className="read-btn"
          onClick={() => speakWithVoice(reply ?? step.consultant, settings)}
        >
          <IconSound size={18} /> Přečíst
        </button>
      </div>
      {!done && (
        <>
          <p className="q-title">{step.consultant}</p>
          <div className="answers">
            {step.options.map((o, i) => (
              <span key={i} className="opt-row">
                <button className="opt" onClick={() => answer(i)}>
                  {o.text}
                </button>
                <button
                  type="button"
                  className="opt-speaker"
                  aria-label={`Přečíst odpověď: ${o.text}`}
                  onClick={() => speakWithVoice(o.text, settings)}
                >
                  <IconSound size={26} />
                </button>
              </span>
            ))}
          </div>
        </>
      )}
      {done && (
        <p className="hint-text">
          Trénink je hotový. Doopravdy můžeš na Linku bezpečí{" "}
          {LINKA_BEZPECI_INFO.number} volat kdykoliv, zdarma a anonymně.
        </p>
      )}
      <div className="card" style={{ marginTop: 16 }}>
        <h3>Pro dospělé: {LINKA_BEZPECI_INFO.parentLine.name}</h3>
        <p>
          {LINKA_BEZPECI_INFO.parentLine.name} {LINKA_BEZPECI_INFO.parentLine.number} —
          pro rodiče a další dospělé, kteří se starají o děti a potřebují
          poradit. Provozuje ji stejná organizace jako Linku bezpečí
          (linkabezpeci.cz).
        </p>
      </div>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
