import { useState } from "react";
import { CHANGELOG } from "../data/changelog";
import { APP_VERSION_LABEL } from "../data/version";
import type { ChangelogEntry } from "../data/changelog";
import { IconBook } from "./MenuIcons";

interface Props {
  onBack: () => void;
}

/** ISO datum z dat (2026-12-13) → 13. 12. 2026 (cs i sk stejně). */
function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  return `${Number(m[3])}. ${Number(m[2])}. ${m[1]}`;
}

function Entry({ entry }: { entry: ChangelogEntry }) {
  return (
    <div>
      <h3>
        Verze {entry.version} — {formatDate(entry.date)}
      </h3>
      <ul>
        {entry.changes.map((change) => (
          <li key={change}>{change}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Co je nového (audit UX 13. 12. 2026): viditelná je jen poslední
 * verze, starší jsou pod tlačítkem „Starší verze“. Zpět je nahoře
 * i ve sticky liště dole, aby se nemuselo scrollovat přes celou
 * historii (dřív 29,6 obrazovky).
 */
export default function ChangelogScreen({ onBack }: Props) {
  const [showOlder, setShowOlder] = useState(false);
  const [latest, ...older] = CHANGELOG;
  return (
    <div className="card changelog">
      <h2><IconBook size={24} /> Co je nového</h2>
      <p className="sub">Bezpečně se Samem • verze {APP_VERSION_LABEL}</p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
      {latest && <Entry entry={latest} />}
      {older.length > 0 && (
        <button
          type="button"
          className="btn ghost"
          aria-expanded={showOlder}
          onClick={() => setShowOlder((v) => !v)}
        >
          {showOlder ? "Skrýt starší verze" : `Starší verze (${older.length})`}
        </button>
      )}
      {showOlder &&
        older.map((entry) => <Entry key={entry.version} entry={entry} />)}
      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--bottom-nav-clearance, 78px) + 8px)",
          zIndex: 20,
          marginTop: 16,
          padding: "8px 0",
          background: "var(--surface)",
        }}
      >
        <button className="btn ghost" style={{ marginTop: 0 }} onClick={onBack}>
          ← Zpět
        </button>
      </div>
    </div>
  );
}
