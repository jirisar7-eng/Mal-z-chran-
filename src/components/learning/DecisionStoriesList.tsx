import type { DecisionStory } from "../../data/learning185";
import { IconBook } from "../MenuIcons";
import ReviewBadge from "./ReviewBadge";

interface Props {
  /** Jen efektivně viditelné příběhy (rodičovský přepínač, jinak výchozí). */
  stories: DecisionStory[];
  /** Celkový počet příběhů ve funkci (30) — pro poznámku pod seznamem. */
  total: number;
  onSelect: (story: DecisionStory) => void;
  onBack: () => void;
}

/**
 * Seznam „Rozhodovací příběhy" (1.18.5) — jedna obrazovka, jedno téma.
 * Ukazuje jen viditelné příběhy; další témata zapne rodič v nastavení.
 */
export default function DecisionStoriesList({ stories, total, onSelect, onBack }: Props) {
  return (
    <div>
      <h2>Rozhodovací příběhy</h2>
      <p className="sub">
        Rozhodni sám, co uděláš. Každá volba ukáže, co by se stalo,
        a co si z toho vzít. Žádná volba není trest — z každé se něco naučíš.
      </p>
      <div className="path">
        {stories.map((s) => (
          <button key={s.id} className="scen" onClick={() => onSelect(s)}>
            <span className="scen-cat-ico" aria-hidden="true">
              <IconBook size={56} />
            </span>
            <span className="scen-text">
              <span className="scen-title">
                {s.id} — {s.title}
              </span>
              <small>
                {s.topic} · {s.points.length} body
              </small>
              {s.review.length > 0 && (
                <span>
                  <ReviewBadge />
                </span>
              )}
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
        ))}
      </div>
      <p className="hint-text">
        Zobrazuje se {stories.length} z {total} témat. Další témata zapne
        rodič v nastavení „Témata výuky".
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na trénink
      </button>
    </div>
  );
}
