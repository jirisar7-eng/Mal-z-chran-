import { homeGreeting } from "../lib/addressing";
import type { ChildProfile, Progress, Scenario } from "../types";
import CategoryIcon, { CATEGORY_LABELS, categoryKey } from "./CategoryIcon";
import ReviewBadge from "./learning/ReviewBadge";
import { IconBook, IconFamily, IconHome, IconStar, IconTarget } from "./MenuIcons";
import { DiceIcon, WarningIcon } from "./UiIcons";

/**
 * Seznam situací — obrazovka pod kartou „Trénovat volání" z domova
 * (1.18.1, dřív domovská obrazovka): jen pozdrav maskota,
 * upozornění, výběr situace, náhodná situace a kompaktní řádek
 * s tísňovými čísly. Všechno ostatní je ve spodním menu
 * (Můj tahák, Profily, Více).
 *
 * Design 1.15.2: karta má barevný proužek podle kategorie, velkou
 * ilustraci situace (nebo velkou ikonu kategorie u vlastní situace
 * bez obrázku), chip s kategorií a malé číslo vedle názvu — šedý
 * kroužek s číslem je pryč. Žádné emoji jako ikony:
 * kostka u náhodné situace a trojúhelník v upozornění jsou SVG.
 */
interface Props {
  scenarios: Scenario[];
  progress: Progress;
  /** Aktivní dětský profil — jen pro pozdrav a oslovení (1.5.0/1.7.0). */
  profile: ChildProfile;
  onSelect: (scenario: Scenario) => void;
  onRandom: () => void;
  /**
   * Volný hovor s AI dispečerem (1.15.6): jen když je AI zapnutá
   * a klíč vložený; jinak se nabídne zapnutí v nastavení AI.
   */
  aiReady: boolean;
  onFreeCall: () => void;
  onAiSettings: () => void;
  /** Kvíz na adresu a odznaky — v Tréninku, bez rodičovského PINu (1.18.4). */
  onAddress: () => void;
  onBadges: () => void;
  /** Nová výuka 1.18.5 — v Tréninku, bez rodičovského PINu. */
  onSpotDanger: () => void;
  onDecisionStories: () => void;
  onSocialStories: () => void;
}

export default function ScenarioList({ scenarios, progress, profile, onSelect, onRandom, aiReady, onFreeCall, onAiSettings, onAddress, onBadges, onSpotDanger, onDecisionStories, onSocialStories }: Props) {
  const adult = profile.audience === "adult";
  return (
    <>
      <header className="home-head">
        {!adult && <img className="mascot" src="/mascot.svg" alt="Sam Záchranář" width="96" height="96" />}
        <div>
          <h1>Malý záchranář</h1>
          <p className="home-sub">{homeGreeting(profile.audience)}</p>
        </div>
      </header>
      <div className="notice">
        <WarningIcon size={20} /> Tohle je jen trénink a hra. Nikdy se odsud doopravdy nikam
        nedovoláš. Když se něco stane doopravdy, volej <b>112</b>.
      </div>
      <h2 className="section-title">Vyber, co se stalo:</h2>
      <div className="path">
        {scenarios.map((s, idx) => {
          const p = progress[s.id];
          const stars = p?.stars ? "★".repeat(p.stars) + "☆".repeat(3 - p.stars) : "";
          const cat = categoryKey(s.category);
          return (
            <button key={s.id} className={`scen cat-${cat}`} onClick={() => onSelect(s)}>
              {s.illustration ? (
                <img className="scen-illustration" src={`/${s.illustration}`} alt="" />
              ) : (
                <span className="scen-cat-ico" aria-hidden="true">
                  <CategoryIcon category={cat} size={56} />
                </span>
              )}
              <span className="scen-text">
                <span className="scen-title">
                  <span className="scen-num">{idx + 1}.</span>
                  {s.title}
                </span>
                <small>{s.description}</small>
                {s.steps.some((step) => step.pendingReview) && <ReviewBadge />}
                <span className="scen-cat">
                  <CategoryIcon category={cat} size={16} />
                  {CATEGORY_LABELS[cat]}
                </span>
              </span>
              {stars && <span className="stars">{stars}</span>}
              <span className="chev">›</span>
            </button>
          );
        })}
      </div>
      <button className="btn blue" onClick={onRandom}>
        <DiceIcon size={24} /> Náhodná situace
      </button>
      <h2 className="section-title">Další trénink:</h2>
      <button type="button" className="menu-row" onClick={onAddress}>
        <span className="menu-ico" aria-hidden="true">
          <IconHome size={22} />
        </span>
        <span className="menu-text">
          Nauč se svou adresu
          <small className="menu-sub">Kvíz na adresu a nácvik „Najdi a řekni“</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onBadges}>
        <span className="menu-ico" aria-hidden="true">
          <IconStar size={22} />
        </span>
        <span className="menu-text">
          Moje odznaky
          <small className="menu-sub">Co už dítě zvládlo, a co ještě čeká</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onSpotDanger}>
        <span className="menu-ico" aria-hidden="true">
          <IconTarget size={22} />
        </span>
        <span className="menu-text">
          Najdi nebezpečí
          <small className="menu-sub">Najdi na obrázku nebezpečná místa</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onDecisionStories}>
        <span className="menu-ico" aria-hidden="true">
          <IconBook size={22} />
        </span>
        <span className="menu-text">
          Rozhodovací příběhy
          <small className="menu-sub">Rozhodni sám, co uděláš</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onSocialStories}>
        <span className="menu-ico" aria-hidden="true">
          <IconFamily size={22} />
        </span>
        <span className="menu-text">
          Sociální příběhy
          <small className="menu-sub">Klidné příběhy krok za krokem</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <h2 className="section-title">Nebo si povídej volně:</h2>
      {aiReady ? (
        <>
          <button className="btn blue" onClick={onFreeCall}>
            Volný hovor s AI dispečerem
          </button>
          <p className="hint-text">
            Povídej si s dispečerem volně, bez scénáře — píšeš nebo mluvíš a
            dispečer se ptá podle toho, co řekneš. Jen trénink — nikomu se
            doopravdy nevolá. AI může chybovat.
          </p>
        </>
      ) : (
        <div className="card" style={{ marginTop: 0 }}>
          <p style={{ marginTop: 0 }}>
            <b>Volný hovor s AI dispečerem</b> — povídej si s dispečerem
            volně, bez scénáře. Nejdřív zapni AI dispečera a vlož klíč
            v nastavení.
          </p>
          <button className="btn ghost" onClick={onAiSettings}>
            Zapnout AI dispečera
          </button>
        </div>
      )}
      <div className="numbers">
        <span><b>112</b> — tísňová linka</span>
        <span><b>155</b> — záchranka</span>
        <span><b>150</b> — hasiči</span>
        <span><b>158</b> — policie</span>
      </div>
    </>
  );
}
