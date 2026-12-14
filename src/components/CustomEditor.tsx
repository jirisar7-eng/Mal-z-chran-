import { useState } from "react";
import { numberName } from "../lib/storage";
import { newSynthesisId } from "../lib/ids";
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
  const [safetyBefore, setSafetyBefore] = useState(existing?.safetyBefore ?? "");
  const [safetyAfter, setSafetyAfter] = useState(existing?.safetyAfter ?? "");
  const [category, setCategory] = useState(existing?.category ?? "jine");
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
      id: existing?.id ?? newSynthesisId("SCENARIO"),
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
      safetyBefore: safetyBefore.trim() || undefined,
      safetyAfter: safetyAfter.trim() || undefined,
      category,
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
      {/* UX 1.18.23: nepovinná pole byla před povinným názvem
          a Uložit na 1,75 obrazovky. Nově povinné nahoře
          (název, číslo, otázky), nepovinné pod rozbalením
          a Uložit sticky dole. */}
      <p className="sub">
        Každá otázka má správnou a jednu špatnou odpověď. Osoby pište obecně
        — „někdo“, „někdo dospělý“ — ne konkrétní členy rodiny.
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

      <span className="group-label" id="ce-number-label">Na jaké číslo se volá?</span>
      <div role="group" aria-labelledby="ce-number-label" style={{ display: "flex", gap: 8 }}>
        {NUMBERS.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={n === number}
            onClick={() => setNumber(n)}
            style={{
              flex: 1,
              minHeight: 56,
              borderRadius: 14,
              border: n === number ? "3px solid var(--ink)" : "2px solid var(--control-border)",
              background: n === number ? "var(--blue)" : "var(--surface)",
              color: n === number ? "var(--on-blue)" : "var(--ink)",
              fontFamily: "inherit",
              fontSize: 19,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            {n}
          </button>
        ))}
      </div>

      {steps.map((draft, i) => (
        <div key={i} className="card" style={{ background: "var(--surface-soft)", marginTop: 12 }}>
          <h3>Otázka {i + 1}</h3>
          <label htmlFor={`ce-q-${i}`}>Otázka dispečera</label>
          <input
            id={`ce-q-${i}`}
            type="text"
            value={draft.question}
            onChange={(e) => updateStep(i, { question: e.target.value })}
          />
          <label htmlFor={`ce-correct-${i}`}>Správná odpověď</label>
          <input
            id={`ce-correct-${i}`}
            type="text"
            value={draft.correct}
            onChange={(e) => updateStep(i, { correct: e.target.value })}
          />
          <label htmlFor={`ce-wrong-${i}`}>Špatná odpověď</label>
          <input
            id={`ce-wrong-${i}`}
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

      <details className="song-lyrics" style={{ marginTop: 12 }}>
        <summary>Nepovinné: tipy, kategorie a závěr</summary>
        <label htmlFor="ce-safety-before">Výuková informace před voláním (nepovinné)</label>
        <input
          id="ce-safety-before"
          type="text"
          value={safetyBefore}
          onChange={(e) => setSafetyBefore(e.target.value)}
          placeholder="např. Jdi ven a zavři za sebou dveře."
        />
        <label htmlFor="ce-safety-after">Tip po hovoru (nepovinné)</label>
        <input
          id="ce-safety-after"
          type="text"
          value={safetyAfter}
          onChange={(e) => setSafetyAfter(e.target.value)}
          placeholder="např. Nech telefon zapnutý, dispečer může volat zpátky."
        />
        <label htmlFor="ce-category">Kategorie</label>
        <select
          id="ce-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="select"
        >
          <option value="pozar">Požár / plyn</option>
          <option value="zdravi">Zdraví</option>
          <option value="bezpecnost">Bezpečnost</option>
          <option value="jine">Jiné</option>
        </select>
        <label htmlFor="ce-closing">Závěrečná slova dispečera</label>
        <input
          id="ce-closing"
          type="text"
          value={closing}
          placeholder="např. Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň, kde jsi."
          onChange={(e) => setClosing(e.target.value)}
        />
      </details>

      {error && <div className="hint bad" role="alert">{error}</div>}

      <div
        style={{
          position: "sticky",
          bottom: 76,
          display: "flex",
          gap: 8,
          background: "var(--surface)",
          padding: "8px 0 4px",
          marginTop: 12,
        }}
      >
        <button className="btn" onClick={save} style={{ flex: 1, marginTop: 0 }}>
          Uložit situaci
        </button>
        <button className="btn ghost" onClick={onBack} style={{ flex: 1, marginTop: 0 }}>
          ← Zpět bez uložení
        </button>
      </div>
    </div>
  );
}
