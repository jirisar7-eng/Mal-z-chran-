import { useState } from "react";
import { DECISION_STORIES } from "../../data/decisionStories185";
import { SPOT_DANGER_SCENES } from "../../data/spotDanger185";
import { SOCIAL_STORIES } from "../../data/socialStories185";
import type { TopicPreferences } from "../../data/learning185";
import { isTopicVisible } from "../../data/learning185";
import type { Settings } from "../../types";
import ReviewBadge from "../learning/ReviewBadge";

interface Props {
  settings: Settings;
  onSave: (settings: Settings) => void;
  onBack: () => void;
}

/**
 * Nastavení pro rodiče — Témata výuky (1.18.5). Právě jedno téma:
 * která témata ze tří nových funkcí se ukazují v Tréninku.
 *
 * Každá skupina má 30 přepínačů. Efektivní viditelnost = přepínač
 * rodiče, jinak výchozí (12 nejčastějších témat z každé skupiny).
 * Ukládá se do Settings.topics (localStorage, vzor storage.ts).
 */
const GROUPS = [
  { key: "spotDanger", title: "Najdi nebezpečí", items: SPOT_DANGER_SCENES },
  { key: "decision", title: "Rozhodovací příběhy", items: DECISION_STORIES },
  { key: "social", title: "Sociální příběhy", items: SOCIAL_STORIES },
] as const;

export default function SettingsTopics({ settings, onSave, onBack }: Props) {
  const [topics, setTopics] = useState<TopicPreferences>({ ...(settings.topics ?? {}) });

  const save = () => {
    onSave({ ...settings, topics: { ...topics } });
  };

  const resetDefaults = () => {
    setTopics({});
  };

  /** Hromadné zapnutí/vypnutí celé skupiny (UX 1.18.23). */
  const setGroup = (items: readonly { id: string }[], on: boolean) => {
    const next = { ...topics };
    for (const item of items) next[item.id] = on;
    setTopics(next);
  };

  return (
    <div className="card">
      <h2>Témata výuky</h2>
      <p className="sub">
        Která témata se ukazují v Tréninku. Bez změny se ukazuje
        12 nejčastějších témat z každé skupiny.
      </p>
      {GROUPS.map((group) => {
        const onCount = group.items.filter((item) => isTopicVisible(item, topics)).length;
        return (
        <details key={group.key} className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
          <summary style={{ display: "list-item", padding: "14px 0" }}>
            {group.title} — zapnuto {onCount} z {group.items.length}
          </summary>
          <div className="row" style={{ marginBottom: 8 }}>
            <button
              type="button"
              className="btn ghost small"
              style={{ flex: 1, marginTop: 0 }}
              onClick={() => setGroup(group.items, true)}
            >
              Zapnout vše
            </button>
            <button
              type="button"
              className="btn ghost small"
              style={{ flex: 1, marginTop: 0 }}
              onClick={() => setGroup(group.items, false)}
            >
              Vypnout vše
            </button>
          </div>
          {group.items.map((item) => {
            const on = isTopicVisible(item, topics);
            return (
              <div className="row" key={item.id}>
                <button
                  type="button"
                  className={`toggle${on ? " on" : ""}`}
                  role="switch"
                  aria-checked={on}
                  aria-label={`${item.id} — ${item.title}`}
                  onClick={() =>
                    setTopics({ ...topics, [item.id]: !on })
                  }
                />
                <span>
                  {item.id} — {item.title}
                  {item.review.length > 0 && (
                    <>
                      {" "}
                      <ReviewBadge />
                    </>
                  )}
                </span>
              </div>
            );
          })}
        </details>
        );
      })}
      <button className="btn ghost" onClick={resetDefaults}>
        Vrátit výchozí témata
      </button>
      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--bottom-nav-clearance, 78px) + 8px)",
          zIndex: 20,
          display: "flex",
          gap: 8,
          marginTop: 16,
          padding: "8px 0",
          background: "var(--surface)",
        }}
      >
        <button className="btn ghost" style={{ flex: 1, marginTop: 0 }} onClick={onBack}>
          ← Zpět
        </button>
        <button className="btn" style={{ flex: 2, marginTop: 0 }} onClick={save}>
          Uložit
        </button>
      </div>
    </div>
  );
}
