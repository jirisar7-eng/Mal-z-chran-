interface Props {
  /** 0 = žádný krok aktivní (domov, nastavení, kvíz, vlastní), 1 = číselník, 2 = hovor, 3 = hodnocení. */
  active: 0 | 1 | 2 | 3;
}

const STEPS = ["Vytoč číslo", "Popiš situaci", "Hodnocení"];

/** Ukazatel kroků 1–2–3 — vždy nahoře na stejném místě, vždy všechny 3 kroky s popisky. */
export default function StepsBar({ active }: Props) {
  return (
    <div className="steps" aria-label="Kroky tréninku">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const cls = active === n ? "step on" : n < active ? "step done" : "step";
        return (
          <div key={label} className={cls}>
            <span className="step-dot">{n}</span>
            <span className="step-label">{label}</span>
          </div>
        );
      })}
    </div>
  );
}
