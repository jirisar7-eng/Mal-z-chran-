import CrisisCardContent from "./CrisisCardContent";
import type { Settings } from "../types";

interface Props {
  settings: Settings;
  onBack: () => void;
  onPractice: () => void;
}

/** Krizová karta „Tahák" — samostatná obrazovka (specifikace 3.5). */
export default function CrisisCardScreen({ settings, onBack, onPractice }: Props) {
  return (
    <div className="card">
      <h2>📋 Můj tahák — co říct dispečerovi</h2>
      <p className="sub">
        Tohle si můžeš přečíst i při skutečném volání. Aplikace ale nikdy sama
        nevolá.
      </p>
      <CrisisCardContent settings={settings} />
      <button className="btn blue" onClick={onPractice}>
        🗣️ Procvičit, co řeknu dispečerovi
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
