import SamMascot from "./SamMascot";
import {
  IconBook,
  IconCard,
  IconPhone,
  IconShield,
  IconStar,
  IconTarget,
} from "./MenuIcons";
import { FEATURE_DISABLED_MESSAGE, featureDisabledClassName } from "../lib/featureFlags";
import { LEARNING_MODULES } from "../data/learningModules";
import {
  LEARNING_MODE_CONFIGS,
  loadLearningProgress,
  localized,
  recommendNextActivity,
  type LearningMode,
} from "../lib/learning";
import type { AppLanguage } from "../types";

/**
 * Domov 1.20.0 — široká naučná aplikace bez horní věkové
 * hranice. Vzhled vědomě navazuje na původní Domov ze
 * screenshotu: Sam, pruh stanic, velké karty s ikonami,
 * barevné/OLED vzhledy a spodní navigace v App. „Pro dítě"
 * už není jediná cesta: nahoře je pokračování učení podle
 * režimu profilu, pak bezpečnostní trénink, naučné
 * moduly/světy, moje věci a kompaktní podpora pro dospělé.
 */
interface Props {
  profileId: string;
  profileName: string;
  learningMode: LearningMode;
  language: AppLanguage;
  onTrain: () => void;
  onCrisisCard: () => void;
  onBadges: () => void;
  aiReady: boolean;
  aiHint: string;
  freeCallEnabled: boolean;
  onFreeCall: () => void;
  onAiSettings: () => void;
  onSongs: () => void;
  onColoring: () => void;
  onAccount: () => void;
  onMore: () => void;
  onProfiles: () => void;
  onAddress: () => void;
  onSpotDanger: () => void;
  onDecisionStories: () => void;
  onSocialStories: () => void;
  onWhichNumber: () => void;
  onLinkaBezpeci: () => void;
  onLearning: (moduleId?: string) => void;
}


export default function HomeScreen(props: Props) {
  const {
    profileId,
    profileName,
    learningMode,
    language,
    onTrain,
    onCrisisCard,
    onBadges,
    aiReady,
    aiHint,
    freeCallEnabled,
    onFreeCall,
    onAiSettings,
    onMore,
    onLearning,
  } = props;
  const modeConfig = LEARNING_MODE_CONFIGS[learningMode];
  const modules = LEARNING_MODULES.filter((module) => module.modes.includes(learningMode));
  const recommendation = recommendNextActivity(modules, loadLearningProgress(profileId));
  const continueModule =
    modules.find((module) => module.id === recommendation?.moduleId) ?? modules[0];
  const dignified = learningMode === "adult" || learningMode === "senior";
  const heroText = dignified
    ? "Bezpečí, samostatnost a nové věci vlastním tempem. Bez horní věkové hranice."
    : learningMode === "preschool"
      ? "Učíme se společně s dospělým. V klidu a krok za krokem."
      : "Učíme se bezpečí, samostatnost a nové věci. V klidu a krok za krokem.";

  return (
    <div className={`home-screen home-mode-${learningMode}`}>
      <div className="home-top">
        <span className="home-logo">
          <SamMascot width={26} />
          Bezpečně se Samem
        </span>
        <span className="train-badge">DOMOV</span>
      </div>

      <div className="home-hero">
        <SamMascot width={64} />
        <div className="home-hero-text">
          <h2>Ahoj! Já jsem Sam.</h2>
          <p>{heroText}</p>
        </div>
      </div>


      <section className="home-section" aria-label="Pokračovat v učení">
        <div className="home-section-head">
          <h3 className="home-section-title">Pokračovat v učení</h3>
          <span className="home-section-meta">
            {profileName ? `${profileName} · ` : ""}
            {localized(modeConfig.label, language)}
          </span>
        </div>
        <div className="path-cards home-cards home-learning-cards home-kid-cards">
      {continueModule && (
        <button
          type="button"
          className="path-card home-continue-card"
          onClick={() => onLearning(continueModule.id)}
        >
          <span className="path-ico" style={{ background: "var(--surface)" }} aria-hidden="true">
            <IconBook size={26} />
          </span>
          <span className="path-text">
            <span data-no-translate>{localized(continueModule.title, language)}</span>
            <small className="path-sub">
              <span data-no-translate>{localized(continueModule.subtitle, language)}</span>
              {modeConfig.withAdult ? " · společně s dospělým, bez AI a bez skutečného volání" : ""}
            </small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}
        </div>
      </section>

      <section className="home-section" aria-label="Bezpečí a pomoc">
        <h3 className="home-section-title">Bezpečí a pomoc</h3>
        <div className="path-cards home-cards home-learning-cards home-kid-cards">
        <button type="button" className="path-card" onClick={onTrain}>
          <span className="path-ico" style={{ background: "var(--sky-soft)" }} aria-hidden="true">
            <IconShield size={26} />
          </span>
          <span className="path-text">
            Situace k tréninku
            <small className="path-sub">Trénuj krok za krokem</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button
          type="button"
          className={`path-card ${featureDisabledClassName(freeCallEnabled)}`.trim()}
          disabled={!freeCallEnabled}
          aria-disabled={!freeCallEnabled || undefined}
          aria-describedby={!freeCallEnabled ? "home-freecall-disabled" : undefined}
          onClick={aiReady ? onFreeCall : onAiSettings}
        >
          <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
            <IconPhone size={26} />
          </span>
          <span className="path-text">
            Zavolat dispečerovi
            <small
              className={`path-sub${!freeCallEnabled ? " feature-disabled-note" : ""}`}
              id={!freeCallEnabled ? "home-freecall-disabled" : undefined}
            >
              {!freeCallEnabled
                ? FEATURE_DISABLED_MESSAGE
                : aiReady
                  ? "Volný hovor s AI dispečerem — jen cvičně"
                  : aiHint.replace("Volný hovor s AI — ", "")}
            </small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        </div>
      </section>

      <section className="home-section" aria-label="Naučné moduly a světy">
        <div className="path-cards home-cards home-learning-cards home-kid-cards">
          <button type="button" className="path-card" onClick={() => onLearning()}>
            <span className="path-ico" style={{ background: "var(--lilac-soft)" }} aria-hidden="true">
              <IconBook size={26} />
            </span>
            <span className="path-text">
              Všechny naučné moduly
              <small className="path-sub">První věta, domov, emoce, počítání, příroda a čas</small>
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
        </div>
      </section>

      <section className="home-section" aria-label="Moje věci">
        <h3 className="home-section-title">Moje věci</h3>
        <div className="path-cards home-cards home-learning-cards home-kid-cards">
        <button type="button" className="path-card" onClick={onCrisisCard}>
          <span className="path-ico" style={{ background: "var(--sun-soft)" }} aria-hidden="true">
            <IconCard size={26} />
          </span>
          <span className="path-text">
            Můj tahák
            <small className="path-sub">Moje adresa a důležitá čísla</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onBadges}>
          <span className="path-ico" style={{ background: "var(--sky-soft)" }} aria-hidden="true">
            <IconStar size={26} />
          </span>
          <span className="path-text">
            Pokrok a hvězdičky
            <small className="path-sub">Hvězdičky a klidné opakování</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        </div>
      </section>

      <section className="home-section home-section-more" aria-label="Více">
        <div className="path-cards home-cards home-learning-cards home-kid-cards">
          <button type="button" className="path-card" onClick={onMore}>
            <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
              <IconTarget size={26} />
            </span>
            <span className="path-text">
              Více
              <small className="path-sub">Další učení, nápověda a nastavení</small>
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
        </div>
      </section>
      <p className="home-note">Tohle je jen cvičení. Skutečná pomoc se volá na 112.</p>
    </div>
  );
}
