import { useMemo, useState } from "react";
import { homeAddress } from "../lib/storage";
import type { Settings } from "../types";

interface Props {
  settings: Settings;
  onBack: () => void;
}

interface QuizPart {
  question: string;
  correct: string;
  wrong: string[];
}

export default function AddressQuiz({ settings, onBack }: Props) {
  const [phase, setPhase] = useState<"intro" | "quiz" | "done">("intro");
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const hasAddress = Boolean(settings.street && settings.houseNumber && settings.city);

  if (!hasAddress) {
    return (
      <div className="card">
        <h2>🏠 Nauč se svou adresu</h2>
        <div className="hint bad">
          Nejdřív vyplň adresu v <b>Nastavení pro rodiče</b> — pak si ji tu můžeš
          procvičit.
        </div>
        <button className="btn ghost" onClick={onBack}>
          ← Zpět
        </button>
      </div>
    );
  }

  const parts: QuizPart[] = [
    {
      question: "Jak se jmenuje tvoje ulice?",
      correct: settings.street,
      wrong: ["Slunečná", "Lipová", "Krátká"].filter((x) => x !== settings.street).slice(0, 2),
    },
    {
      question: "Jaké je číslo tvého domu?",
      correct: settings.houseNumber,
      wrong: ["5", "27", "101"].filter((x) => x !== settings.houseNumber).slice(0, 2),
    },
    {
      question: "Ve kterém městě bydlíš?",
      correct: settings.city,
      wrong: ["Praha", "Brno", "Olomouc"].filter((x) => x !== settings.city).slice(0, 2),
    },
  ];

  if (phase === "intro") {
    return (
      <div className="card">
        <h2>🏠 Nauč se svou adresu</h2>
        <div className="big-addr">📍 {homeAddress(settings)}</div>
        <p className="sub">Přečti si adresu pozorně. Pak ji zkus říct zpaměti.</p>
        <button className="btn" onClick={() => setPhase("quiz")}>
          Jdu na to!
        </button>
        <button className="btn ghost" onClick={onBack}>
          ← Zpět
        </button>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="card">
        <h2>🏠 Nauč se svou adresu</h2>
        <div className="big-addr">
          {score === parts.length ? "🎉 Umíš to celou!" : "👍 Dobrá práce!"}
        </div>
        <p className="sub">
          Správně: {score} ze {parts.length}. Zkus si to zopakovat zítra — ať ji
          umíš i ve stresu.
        </p>
        <button
          className="btn"
          onClick={() => {
            setIndex(0);
            setScore(0);
            setFeedback(null);
            setPhase("intro");
          }}
        >
          Zkusit znovu
        </button>
        <button className="btn ghost" onClick={onBack}>
          ← Zpět
        </button>
      </div>
    );
  }

  const part = parts[index];
  const options = useMemo(() => {
    const p = parts[index];
    return [...p.wrong, p.correct].sort(() => Math.random() - 0.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, phase]);

  return (
    <div className="card">
      <h2>🏠 Nauč se svou adresu</h2>
      <div className="quiz-q">{part.question}</div>
      {options.map((option) => (
        <button
          key={option}
          className="opt"
          disabled={feedback !== null}
          onClick={() => {
            const correct = option === part.correct;
            if (correct) setScore((s) => s + 1);
            setFeedback(correct ? "✅ Správně!" : `Správně je: ${part.correct}`);
            window.setTimeout(() => {
              setFeedback(null);
              if (index + 1 >= parts.length) setPhase("done");
              else setIndex((i) => i + 1);
            }, 1200);
          }}
        >
          {option}
        </button>
      ))}
      {feedback && <div className="hint">{feedback}</div>}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
