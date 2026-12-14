import CrisisCardContent from "./CrisisCardContent";
import { IconPrint, IconSpeak } from "./MenuIcons";
import type { Settings } from "../types";
import { printCurrentPage } from "../lib/androidShell";

interface Props {
  settings: Settings;
  onBack: () => void;
  onPractice: () => void;
}

/** Krizová karta „Tahák" — samostatná obrazovka (specifikace 3.5). */
export default function CrisisCardScreen({ settings, onBack, onPractice }: Props) {
  return (
    <div className="card print-card">
      <h2>Můj tahák — co říct dispečerovi</h2>
      <p className="sub">
        Tohle si můžeš přečíst i při skutečném volání. Aplikace ale nikdy sama
        nevolá.
      </p>
      <CrisisCardContent settings={settings} />
      <button className="btn blue" onClick={onPractice}>
        <IconSpeak size={20} /> Procvičit, co řeknu dispečerovi
      </button>
      <button
        className="btn ghost"
        onClick={() => printCurrentPage()}
        aria-label="Vytisknout tahák na papír"
      >
        <IconPrint size={20} /> Vytisknout tahák
      </button>
      <p className="hint-text">
        Vytiskne se jen tahák na jednu stránku A4 — třeba na ledničku. Tiskne
        se jen to, co rodič vyplnil.
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
