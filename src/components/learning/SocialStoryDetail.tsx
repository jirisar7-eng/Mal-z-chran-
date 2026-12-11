import { useState } from "react";
import type { SocialStory } from "../../data/learning185";
import { REVIEW_LABELS } from "../../data/learning185";
import ReviewBadge from "./ReviewBadge";

interface Props {
  story: SocialStory;
  onBack: () => void;
}

/**
 * Detail sociálního příběhu (1.18.5): jeden krok = jedna obrazovka,
 * tlačítko „Další", proužek postupu, kdykoli přerušitelné tlačítkem
 * „Zpět na seznam". Žádný test ani hodnocení — na konci je jen
 * klidné ukončení příběhu.
 */
export default function SocialStoryDetail({ story, onBack }: Props) {
  const [stepIdx, setStepIdx] = useState(0);
  const lastStep = stepIdx === story.steps.length - 1;

  return (
    <div>
      <h2>
        {story.id} — {story.title}
      </h2>
      <p className="sub">{story.topic}</p>
      {story.review.length > 0 && (
        <p>
          <ReviewBadge />{" "}
          <small>
            ({story.review.map((r) => REVIEW_LABELS[r]).join(", ")})
          </small>
        </p>
      )}
      <p className="hint-text">
        Krok {stepIdx + 1} z {story.steps.length} · nikam nespěcháme
      </p>
      <div className="card">
        <p style={{ margin: 0, fontSize: "var(--font-base)" }}>
          {story.steps[stepIdx]}
        </p>
      </div>
      {lastStep && (
        <div className="card">
          <p style={{ margin: 0 }}>
            To je konec příběhu. Když se bojíš, můžeš to říct — to je
            v pořádku.
          </p>
        </div>
      )}
      {lastStep ? (
        <button className="btn" onClick={onBack}>
          Zpět na seznam
        </button>
      ) : (
        <button className="btn" onClick={() => setStepIdx(stepIdx + 1)}>
          Další
        </button>
      )}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na seznam
      </button>
    </div>
  );
}
