import { useState } from "react";
import type { DecisionStory } from "../../data/learning185";
import { LEARNING_PRAISE, REVIEW_LABELS } from "../../data/learning185";
import ReviewBadge from "./ReviewBadge";

/** Písmena možností (A–D) — stejně jako odpovědi v hovoru. */
const LETTERS = ["A", "B", "C", "D"];

interface Props {
  story: DecisionStory;
  onBack: () => void;
}

/**
 * Detail rozhodovacího příběhu (1.18.5): LINEÁRNÍ sekvence bodů.
 * Volba cestu nevětví — každá možnost ukáže svůj výsledek + poučení
 * a pokračuje se na další bod. Na konci je shrnutí s pochvalou
 * v podmiňovacím způsobu. Žádné časové omezení, žádné hvězdičky.
 */
export default function DecisionStoryDetail({ story, onBack }: Props) {
  const [pointIdx, setPointIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const point = story.points[pointIdx];
  const lastPoint = pointIdx === story.points.length - 1;

  const next = () => {
    setChosen(null);
    if (lastPoint) setFinished(true);
    else setPointIdx(pointIdx + 1);
  };

  if (finished) {
    return (
      <div>
        <h2>
          {story.id} — {story.title}
        </h2>
        <div className="card">
          <p style={{ marginTop: 0 }}>
            <b>{LEARNING_PRAISE}</b>
          </p>
          <p style={{ marginBottom: 0 }}>
            Prošel jsi celý příběh — {story.points.length} body. Když se
            něco takového stane doopravdy, zavolej dospělého, nebo 112
            a zůstaň na lince.
          </p>
        </div>
        <button className="btn ghost" onClick={onBack}>
          ← Zpět na seznam
        </button>
      </div>
    );
  }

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
      <div className="card" style={{ marginTop: 0 }}>
        <p style={{ margin: 0 }}>{story.situation}</p>
      </div>
      <p className="hint-text">
        Bod {pointIdx + 1} z {story.points.length} · nikam nespěcháme
      </p>
      <h3 style={{ fontSize: "var(--font-base)" }}>{point.question}</h3>
      {chosen === null ? (
        <div className="path">
          {point.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              className="scen"
              onClick={() => setChosen(i)}
            >
              <span className="scen-text">
                <span className="scen-title">
                  {LETTERS[i]}) {opt.label}
                </span>
              </span>
              <span className="chev" aria-hidden="true">›</span>
            </button>
          ))}
        </div>
      ) : (
        <div>
          <div className="card">
            <p style={{ marginTop: 0 }}>{point.options[chosen].result}</p>
            <p style={{ marginBottom: 0 }}>
              <b>Poučení:</b> {point.options[chosen].lesson}
            </p>
          </div>
          <button className="btn" onClick={next}>
            {lastPoint ? "Shrnutí" : "Další bod"}
          </button>
        </div>
      )}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na seznam
      </button>
    </div>
  );
}
