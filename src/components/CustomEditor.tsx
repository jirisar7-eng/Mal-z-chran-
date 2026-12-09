import { useState } from "react";
import { numberName } from "../lib/storage";
import type { DialogueOption, DialogueStep, Scenario } from "../types";

interface Props {
  existing: Scenario | null;
  onSave: (scenario: Scenario) => void;
  onBack: () => void;
}

interface StepDraft {
  question: string;
  correct: string;
  wrong: string;
}

const NUMBERS = ["112", "150", "155", "158"];

function draftFromScenario(s: Scenario): StepDraft[] {
  return s.steps.map((step) => ({
    question: step.question,
    correct: step.options.find((o) => o.ok)?.text ?? "",
    wrong: step.options.find((o) => !o.ok)?.text ?? "",
  }));
}

/**
 * Editor vlastní situace (port z Android aplikace).
 * Každá otázka má správnou odpověď a jednu špatnou — dítě se při hovoru
 * učí, co říct. Otázek musí být 2–4.
 */
export default function CustomEditor({ existing, onSave, onBack }: Props) {
  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [number, setNumber] = useState(existing?.number ?? "155");
  const [closing, setClosing] = useState(existing?.closing ?? "");
  const [steps, setSteps] = useState<StepDraft[]>(
    existing ? draftFromScenario(existing) : [{ question: "", correct: "", wrong: "" }, { question: "", correct: "", wrong: "" }],
  );
  const [error, setError] = useState<string | null>(null);

  const updateStep = (i: number, patch: Partial<StepDraft>) => {
    setSteps((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  };

  const buildScenario = (): Scenario | null => {
    if (!title.trim()) return null;
    if (steps.length < 2) return null;
    const builtSteps: DialogueStep[] = [];
    for (const draft of steps) {
      if (!draft.question.trim() || !draft.correct.trim() || !draft.wrong.trim()) return null;
      const correct = draft.correct.trim();
      const options: DialogueOption[] = [
        { text: correct, ok: true, reply: "Dobře, rozumím." },
        {
          text: draft.wrong.trim(),
          ok: false,
          reply: "Zkus to říct ještě jinak.",
          tip: `Zkus říct: „${correct}"`,
        },
      ];
      builtSteps.push({ question: draft.question.trim(), options });
    }
    return {
      id: existing?.id ?? `custom_${Date.now()}`,
      icon: "✏️",
      title: title.trim(),
      description: description.trim() || "Vlastní situace.",
      number,
      numberName: numberName(number),
      steps: builtSteps,
      closing:
        closing.trim() ||
        "Zvládl/a jsi to moc dobře. Zůstaň v klidu a nech telefon zapnutý.",
      custom: true,
    };
  };

  const save = () => {
    const built = buildScenario();
    if (!built) {
      setError(
        "Vyplň název a u každé otázky všechny tři řádky (otázku, správnou i špatnou odpověď). Otázek musí být aspoň 2.",
      );
      return;
    }
    onSave(built);
  };

  return (
    <div className="card">
      <h2>{existing ? "Upravit situaci" : "Nová vlastní situace"}</h2>
      <p className="sub">
        Každá otázka má správnou odpověď a jednu špatnou — dítě se při hovoru učí,
        co říct.
      </p>

      <label htmlFor="ce-title">Název situace</label>
      <input
        id="ce-title"
        type="text"
        value={title}
        placeholder="např. Někdo se zranil na hřišti"
        onChange={(e) => setTitle(e.target.value)}
      />

      <label htmlFor="ce-desc">Krátký popis</label>
      <input
        id="ce-desc"
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <label>Na jaké číslo se volá?</label>
      <div className="numbers">
        {NUMBERS.map((n) => (
          <span
            key={n}
            onClick={() => setNumber(n)}
            style={{
              cursor: "pointer",
              background: n === number ? "var(--teal)" : "var(--surface)",
              color: n === number ? "var(--surface)" : undefined,
            }}
          >
            {n === number ? `● ${n}` : n}
          </span>
        ))}
      </div>

      <label htmlFor="ce-closing">Závěrečná slova dispečera</label>
      <input
        id="ce-closing"
        type="text"
        value={closing}
        placeholder="např. Pomoc už jede. Zůstaň, kde jsi."
        onChange={(e) => setClosing(e.target.value)}
      />

      {steps.map((draft, i) => (
        <div key={i} className="card" style={{ background: "var(--surface-soft)", marginTop: 12 }}>
          <h3>Otázka {i + 1}</h3>
          <label>Otázka dispečera</label>
          <input
            type="text"
            value={draft.question}
            onChange={(e) => updateStep(i, { question: e.target.value })}
          />
          <label>Správná odpověď</label>
          <input
            type="text"
            value={draft.correct}
            onChange={(e) => updateStep(i, { correct: e.target.value })}
          />
          <label>Špatná odpověď</label>
          <input
            type="text"
            value={draft.wrong}
            onChange={(e) => updateStep(i, { wrong: e.target.value })}
          />
          {steps.length > 2 && (
            <button
              className="btn ghost small"
              onClick={() => setSteps((prev) => prev.filter((_, idx) => idx !== i))}
            >
              Odebrat otázku
            </button>
          )}
        </div>
      ))}

      {steps.length < 4 && (
        <button
          className="btn ghost"
          onClick={() => setSteps((prev) => [...prev, { question: "", correct: "", wrong: "" }])}
        >
          ＋ Přidat otázku
        </button>
      )}

      {error && <div className="hint bad">{error}</div>}

      <button className="btn" onClick={save}>
        Uložit situaci
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět bez uložení
      </button>
    </div>
  );
}
