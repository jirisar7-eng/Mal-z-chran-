import { useEffect, useState } from "react";
import { GUIDE_STEPS } from "../data/parentsGuideSteps";
import type { GuideTarget } from "../data/parentsGuideSteps";
import { loadGuideStep, saveGuideStep } from "../lib/parentsGuide";
import {
  IconFamily,
  IconHome,
  IconLock,
  IconPalette,
  IconRobot,
  IconShield,
  IconSound,
} from "./MenuIcons";
import type { GuideIcon } from "../data/parentsGuideSteps";

interface Props {
  /** Krok, od kterého se začne (jinak uložený postup z localStorage). */
  initialStep?: number;
  /** Přeskočit / zavřít — postup zůstává uložený, jde pokračovat z nápovědy. */
  onClose: () => void;
  /** Hotovo na posledním kroku — průvodce se už sám nenabízí. */
  onFinish: () => void;
  /** Otevřít místo v nastavení, o kterém krok mluví (jinak jen text cesty). */
  onGoTo?: (target: GuideTarget) => void;
}

/** SVG ikona kroku — žádné emoji jako ikony (pravidlo PAS/ADHD). */
function StepIcon({ icon }: { icon: GuideIcon }) {
  switch (icon) {
    case "family":
      return <IconFamily size={34} />;
    case "home":
      return <IconHome size={34} />;
    case "robot":
      return <IconRobot size={34} />;
    case "sound":
      return <IconSound size={34} />;
    case "palette":
      return <IconPalette size={34} />;
    case "lock":
      return <IconLock size={34} />;
    case "shield":
      return <IconShield size={34} />;
  }
}

/**
 * Průvodce pro rodiče (1.18.3) — interaktivní průvodce nastavením.
 * 7 kroků v pevném pořadí, každý krok = jedna obrazovka s jedním
 * tématem (co to je / co nastavit / proč to tak je). Na každém kroku
 * je viditelné „Přeskočit". Postup se ukládá lokálně — po zavření
 * jde pokračovat od stejného kroku z nápovědy (Začínáme).
 * Design přesně 1.18.0: paleta, Nunito, zaoblení 22 px.
 */
export default function ParentsGuide({ initialStep, onClose, onFinish, onGoTo }: Props) {
  const [step, setStep] = useState(() => {
    if (initialStep !== undefined) {
      return Math.max(0, Math.min(GUIDE_STEPS.length - 1, Math.floor(initialStep)));
    }
    return loadGuideStep();
  });

  /* Každý zobrazený krok se hned uloží — po zavření se pokračuje tady. */
  useEffect(() => {
    saveGuideStep(step);
  }, [step]);

  const current = GUIDE_STEPS[step];
  const isLast = step === GUIDE_STEPS.length - 1;

  return (
    <div className="card guide-card">
      <div className="guide-head">
        <span className="train-badge">PRŮVODCE PRO RODIČE</span>
        <button type="button" className="guide-skip" onClick={onClose}>
          Přeskočit
        </button>
      </div>

      <div
        className="guide-dots"
        role="img"
        aria-label={`Krok ${step + 1} ze ${GUIDE_STEPS.length}: ${current.title}`}
      >
        {GUIDE_STEPS.map((s, i) => (
          <span
            key={s.id}
            className={`guide-dot${i < step ? " done" : i === step ? " current" : ""}`}
          />
        ))}
      </div>
      <p className="guide-step-label">
        Krok {step + 1} ze {GUIDE_STEPS.length}
      </p>

      <div className="guide-hero">
        <span className="guide-icon" aria-hidden="true">
          <StepIcon icon={current.icon} />
        </span>
        <h2>{current.title}</h2>
      </div>
      <p className="sub">{current.intro}</p>

      {current.points.map((point) => (
        <div key={point.label}>
          <h3>{point.label}</h3>
          <p>{point.text}</p>
        </div>
      ))}

      <p className="guide-where">
        <b>Kde to najdete:</b> {current.where}
      </p>

      {onGoTo && (
        <button type="button" className="btn ghost" onClick={() => onGoTo(current.id)}>
          Otevřít v nastavení
        </button>
      )}
      <p className="small-note">
        {isLast
          ? "Tlačítkem Hotovo průvodce dokončíte — pak se už sám nenabízí."
          : "Kdykoli můžete přeskočit — postup se uloží a pokračovat jde z nápovědy (Začínáme → Průvodce pro rodiče)."}
      </p>
      {/* Sticky lišta (UX 1.18.23): Další je vidět bez scrollu,
          ne až pod textem kroku a sekundárním tlačítkem. */}
      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--bottom-nav-clearance, 78px) + 8px)",
          zIndex: 20,
          display: "flex",
          gap: 8,
          marginTop: 16,
          padding: "8px 0",
          background: "var(--surface)",
        }}
      >
        {step > 0 && (
          <button
            type="button"
            className="btn ghost"
            style={{ flex: 1, marginTop: 0 }}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            ← Zpět
          </button>
        )}
        <button
          type="button"
          className="btn"
          style={{ flex: 2, marginTop: 0 }}
          onClick={() => {
            if (isLast) onFinish();
            else setStep((s) => Math.min(GUIDE_STEPS.length - 1, s + 1));
          }}
        >
          {isLast ? "Hotovo" : "Další →"}
        </button>
      </div>
    </div>
  );
}
