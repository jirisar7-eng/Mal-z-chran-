import { APP_VERSION, CHANGELOG } from "../data/changelog";

interface Props {
  onBack: () => void;
}

export default function ChangelogScreen({ onBack }: Props) {
  return (
    <div className="card changelog">
      <h2>📋 Co je nového</h2>
      <p className="sub">Malý záchranář • verze {APP_VERSION}</p>
      {CHANGELOG.map((entry) => (
        <div key={entry.version}>
          <h3>
            Verze {entry.version} — {entry.date}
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
