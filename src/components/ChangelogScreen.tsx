import { APP_VERSION_LABEL, CHANGELOG } from "../data/changelog";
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

export default function ChangelogScreen({ onBack }: Props) {
  return (
    <div className="card changelog">
      <h2><IconBook size={24} /> Co je nového</h2>
      <p className="sub">Bezpečně se Samem • verze {APP_VERSION_LABEL}</p>
      {CHANGELOG.map((entry) => (
        <div key={entry.version}>
          <h3>
            Verze {entry.version} — {formatDate(entry.date)}
          </h3>
          <ul>
            {entry.changes.map((change) => (
              <li key={change}>{change}</li>
            ))}
          </ul>
        </div>
      ))}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
