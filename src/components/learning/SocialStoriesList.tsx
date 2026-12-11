import type { SocialStory } from "../../data/learning185";
import { IconFamily } from "../MenuIcons";
import ReviewBadge from "./ReviewBadge";

interface Props {
  /** Jen efektivně viditelné příběhy (rodičovský přepínač, jinak výchozí). */
  stories: SocialStory[];
  /** Celkový počet příběhů ve funkci (30) — pro poznámku pod seznamem. */
  total: number;
  onSelect: (story: SocialStory) => void;
  onBack: () => void;
}

/**
 * Seznam „Sociální příběhy" (1.18.5) — jedna obrazovka, jedno téma.
 * Ukazuje jen viditelné příběhy; další témata zapne rodič v nastavení.
 */
export default function SocialStoriesList({ stories, total, onSelect, onBack }: Props) {
  return (
    <div>
      <h2>Sociální příběhy</h2>
      <p className="sub">
        Klidné příběhy krok za krokem — předem víš, co se stane.
        Žádný test, žádné hodnocení. Kdykoli můžeš přestat.
      </p>
      <div className="path">
        {stories.map((s) => (
          <button key={s.id} className="scen" onClick={() => onSelect(s)}>
            <span className="scen-cat-ico" aria-hidden="true">
              <IconFamily size={56} />
            </span>
            <span className="scen-text">
              <span className="scen-title">
                {s.id} — {s.title}
              </span>
              <small>
                {s.topic} · {s.steps.length} kroků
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
