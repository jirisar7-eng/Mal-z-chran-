import { AVATARS } from "../types";
import { homeGreeting } from "../lib/addressing";
import { badgeDef } from "../lib/badges";
import type { BadgeId } from "../lib/badges";
import type { ChildProfile, Progress, Scenario } from "../types";

interface Props {
  scenarios: Scenario[];
  progress: Progress;
  /** Aktivní dětský profil (1.5.0) — avatar a jméno na domově. */
  profile: ChildProfile;
  /** Odemčené odznaky aktivního profilu (1.8.0). */
  badges: BadgeId[];
  onBadges: () => void;
  onSelect: (scenario: Scenario) => void;
  onRandom: () => void;
  onSettings: () => void;
  onAddress: () => void;
  onCustom: () => void;
  onCrisisCard: () => void;
  onParents: () => void;
  onProfiles: () => void;
  onDownloadApk: () => void;
  onSupport: () => void;
}

export default function ScenarioList({ scenarios, progress, profile, badges, onBadges, onSelect, onRandom, onSettings, onAddress, onCustom, onCrisisCard, onParents, onProfiles, onDownloadApk, onSupport }: Props) {
  const adult = profile.audience === "adult";
  return (
    <>
      <header className="home-head">
        {!adult && <img className="mascot" src="/mascot.svg" alt="Sam Záchranář" width="72" height="72" />}
        <div>
          <h1>Malý záchranář</h1>
          <p className="home-sub">{homeGreeting(profile.audience)}</p>
        </div>
      </header>
      <button className="profile-chip" onClick={onProfiles} aria-label="Profily — přepnout, kdo hraje">
        <img src={`/${AVATARS[profile.avatar].file}`} alt={AVATARS[profile.avatar].label} width="40" height="40" />
        <span>
          {adult ? "Profil: " : "Hraje: "}<b>{profile.name}</b>
        </span>
        <span className="chev">›</span>
      </button>
      {badges.length > 0 && (
        <button className="badges-row" onClick={onBadges} aria-label="Moje odznaky">
          {badges.map((id) => {
            const def = badgeDef(id);
            return <img key={id} src={`/${def.icon}`} alt={def.title} width="36" height="36" />;
          })}
          <span>
            Moje odznaky: <b>{badges.length} / 6</b>
          </span>
          <span className="chev">›</span>
        </button>
      )}
      <div className="notice">
        ⚠️ Tohle je jen trénink a hra. Nikdy se odsud doopravdy nikam
        nedovoláš. Když se něco stane doopravdy, volej <b>112</b>.
      </div>
      <h2 className="section-title">Vyber, co se stalo:</h2>
      <div className="path">
        {scenarios.map((s, idx) => {
          const p = progress[s.id];
          const stars = p?.stars ? "★".repeat(p.stars) + "☆".repeat(3 - p.stars) : "";
          const done = (p?.stars ?? 0) > 0;
          return (
            <div key={s.id} className="path-step">
              <span className={`path-dot${done ? " done" : ""}`} aria-hidden="true">
                {done ? "✓" : idx + 1}
              </span>
              <button className="scen" onClick={() => onSelect(s)}>
                {s.illustration ? (
                  <img className="scen-illustration" src={`/${s.illustration}`} alt="" />
                ) : (
                  <span className="ico">{s.icon}</span>
                )}
                <span className="scen-text">
                  <span className="scen-title">{s.title}</span>
                  <small>{s.description}</small>
                </span>
                {stars && <span className="stars">{stars}</span>}
                <span className="chev">›</span>
              </button>
            </div>
          );
        })}
      </div>
      <button className="btn blue" onClick={onRandom}>
        🎲 Náhodná situace
      </button>
      <div className="numbers">
        <span><b>112</b> — tísňová linka</span>
        <span><b>155</b> — záchranka</span>
        <span><b>150</b> — hasiči</span>
        <span><b>158</b> — policie</span>
      </div>
      <button className="btn ghost small" onClick={onBadges}>
        🏅 Moje odznaky
      </button>
      <button className="btn ghost small" onClick={onCrisisCard}>
        📋 Můj tahák
      </button>
      <button className="btn ghost small" onClick={onDownloadApk}>
        📱 Stáhnout aplikaci (APK)
      </button>
      <button className="btn ghost small" onClick={onSupport}>
        ❤️ Podpořit vývoj
      </button>
      <button className="btn ghost small" onClick={onAddress}>
        🏠 Nauč se svou adresu
      </button>
      <button className="btn ghost small" onClick={onSettings}>
        ⚙️ Nastavení pro rodiče
      </button>
      <button className="btn ghost small" onClick={onProfiles}>
        {adult ? "👤 Profily" : "👧👦 Profily dětí"}
      </button>
      <button className="btn ghost small" onClick={onParents}>
        👨‍👩‍👧 Pro rodiče — přehled pokroku
      </button>
      <button className="btn ghost small" onClick={onCustom}>
        ✏️ Vlastní situace (pro rodiče)
      </button>
    </>
  );
}
