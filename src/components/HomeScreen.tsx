import SamMascot from "./SamMascot";
import {
  IconBook,
  IconBranch,
  IconChat,
  IconMic,
  IconPin,
  IconSearch,
  IconShield,
  IconStar,
} from "./MenuIcons";
import { ModuleIcon } from "./TopicIcons";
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
 * Domov — kompaktní přehled (oprava layoutu po 1.20.3).
 * Učení je vidět přímo na Domově: naučné moduly jsou dlaždice
 * v mřížce o 2 sloupcích na mobilu (dotyková plocha min.
 * 96 px, text min. 17 px), doporučený modul je zvýrazněný
 * štítkem „Pokračovat" na svém stálém místě — žádná samostatná
 * karta pokračování a žádný duplicitní seznam modulů pod ní.
 * Každá dlaždice má vlastní ikonu a barvu. Můj tahák a Více
 * na Domově nejsou: obojí je pořád ve spodní navigaci, karta
 * navíc byla duplicita. Hero je krátké (Sam + dvě řádky).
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

/** Barva dlaždice modulu: měkké pozadí + sytá ikona, jen tokeny motivu. */
const MODULE_TILE_COLORS: Record<string, { bg: string; fg: string }> = {
  "prvni-veta": { bg: "var(--blue-soft)", fg: "var(--icon-safety)" },
  "bezpecny-domov": { bg: "var(--sun-soft)", fg: "var(--icon-home)" },
  "emoce-hranice-pomoc": { bg: "var(--coral-soft)", fg: "var(--coral)" },
  "pocitani-a-tvary": { bg: "var(--lilac-soft)", fg: "var(--lilac)" },
  "rocni-obdobi-a-pocasi": { bg: "var(--accent-soft)", fg: "var(--icon-warning)" },
  "cas-a-denni-plan": { bg: "var(--sky-soft)", fg: "var(--sky)" },
};

export default function HomeScreen(props: Props) {
  const {
    profileId,
    profileName,
    learningMode,
    language,
    onTrain,
    onBadges,
    aiReady,
    aiHint,
    freeCallEnabled,
    onFreeCall,
    onAiSettings,
    onLearning,
    onAddress,
    onSpotDanger,
    onDecisionStories,
    onSocialStories,
    onWhichNumber,
  } = props;
  const modeConfig = LEARNING_MODE_CONFIGS[learningMode];
  const modules = LEARNING_MODULES.filter((module) => module.modes.includes(learningMode));
  const recommendation = recommendNextActivity(modules, loadLearningProgress(profileId));
  const continueModuleId = recommendation?.moduleId ?? modules[0]?.id;
  const dignified = learningMode === "adult" || learningMode === "senior";
  const heroText = dignified
    ? "Bezpečí a nové věci vlastním tempem."
    : learningMode === "preschool"
      ? "Učíme se společně s dospělým. Krok za krokem."
      : "Učíme se bezpečí a nové věci. Krok za krokem.";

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
        <SamMascot width={48} />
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
        <div className="home-grid home-grid-modules">
          {modules.map((module) => {
            const isContinue = module.id === continueModuleId;
            const colors = MODULE_TILE_COLORS[module.id] ?? {
              bg: "var(--blue-soft)",
              fg: "var(--icon-safety)",
            };
            const title = localized(module.title, language);
            return (
              <button
                key={module.id}
                type="button"
                className={`home-tile${isContinue ? " is-continue" : ""}`}
                aria-label={
                  isContinue
                    ? `${title} — ${language === "sk" ? "Pokračovať" : "Pokračovat"}`
                    : undefined
                }
                onClick={() => onLearning(module.id)}
              >
                <span
                  className="home-tile-ico"
                  style={{ background: isContinue ? "var(--surface)" : colors.bg, color: colors.fg }}
                  aria-hidden="true"
                >
                  <ModuleIcon id={module.id} size={26} />
                </span>
                <span className="home-tile-title" data-no-translate>
                  {title}
                </span>
                {isContinue && <span className="home-tile-badge">Pokračovat</span>}
              </button>
            );
          })}
        </div>
        {modeConfig.withAdult && (
          <p className="home-tile-note">
            Společně s dospělým, bez AI a bez skutečného volání
          </p>
        )}
        <button type="button" className="home-overview" onClick={() => onLearning()}>
          <span
            className="home-tile-ico"
            style={{ background: "var(--blue-soft)", color: "var(--icon-safety)" }}
            aria-hidden="true"
          >
            <IconBook size={24} />
          </span>
          <span className="home-overview-text">
            Naučné moduly a světy
            <small className="home-overview-sub">Všechny světy a témata</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      </section>

      <section className="home-section" aria-label="Bezpečí a pomoc">
        <h3 className="home-section-title">Bezpečí a pomoc</h3>
        <div className="home-grid">
          <button type="button" className="home-tile" onClick={onTrain}>
            <span
              className="home-tile-ico"
              style={{ background: "var(--sky-soft)", color: "var(--icon-safety)" }}
              aria-hidden="true"
            >
              <IconShield size={26} />
            </span>
            <span className="home-tile-title">Situace k tréninku</span>
          </button>
          <button
            type="button"
            className={`home-tile ${featureDisabledClassName(freeCallEnabled)}`.trim()}
            disabled={!freeCallEnabled}
            aria-disabled={!freeCallEnabled || undefined}
            aria-describedby={!freeCallEnabled ? "home-freecall-disabled" : undefined}
            onClick={aiReady ? onFreeCall : onAiSettings}
          >
            <span
              className="home-tile-ico"
              style={{ background: "var(--lilac-soft)", color: "var(--lilac)" }}
              aria-hidden="true"
            >
              <IconMic size={26} />
            </span>
            <span className="home-tile-title">Zavolat dispečerovi</span>
          </button>
          <button type="button" className="home-tile" onClick={onWhichNumber}>
            <span
              className="home-tile-ico home-tile-ico-number"
              style={{ background: "var(--coral-soft)", color: "var(--quit-ink)" }}
              aria-hidden="true"
            >
              112
            </span>
            <span className="home-tile-title">
              Kdy volat které číslo
              <small className="home-tile-sub">150, 155 a 158</small>
            </span>
          </button>
          <button type="button" className="home-tile" onClick={onSpotDanger}>
            <span
              className="home-tile-ico"
              style={{ background: "var(--sun-soft)", color: "var(--icon-warning)" }}
              aria-hidden="true"
            >
              <IconSearch size={26} />
            </span>
            <span className="home-tile-title">Najdi nebezpečí</span>
          </button>
        </div>
        {!freeCallEnabled ? (
          <p
            className="home-tile-note feature-disabled-note"
            id="home-freecall-disabled"
          >
            {FEATURE_DISABLED_MESSAGE}
          </p>
        ) : (
          !aiReady && (
            <p className="home-tile-note">
              {aiHint.replace("Volný hovor s AI — ", "")}
            </p>
          )
        )}
      </section>

      <section className="home-section" aria-label="Příběhy a moje věci">
        <h3 className="home-section-title">Příběhy a moje věci</h3>
        <div className="home-grid">
          <button type="button" className="home-tile" onClick={onDecisionStories}>
            <span
              className="home-tile-ico"
              style={{ background: "var(--lilac-soft)", color: "var(--lilac)" }}
              aria-hidden="true"
            >
              <IconBranch size={26} />
            </span>
            <span className="home-tile-title">Rozhodovací příběhy</span>
          </button>
          <button type="button" className="home-tile" onClick={onSocialStories}>
            <span
              className="home-tile-ico"
              style={{ background: "var(--sky-soft)", color: "var(--sky)" }}
              aria-hidden="true"
            >
              <IconChat size={26} />
            </span>
            <span className="home-tile-title">Sociální příběhy</span>
          </button>
          <button type="button" className="home-tile" onClick={onAddress}>
            <span
              className="home-tile-ico"
              style={{ background: "var(--sun-soft)", color: "var(--icon-home)" }}
              aria-hidden="true"
            >
              <IconPin size={26} />
            </span>
            <span className="home-tile-title">Nauč se svou adresu</span>
          </button>
          <button type="button" className="home-tile" onClick={onBadges}>
            <span
              className="home-tile-ico"
              style={{ background: "var(--accent-soft)", color: "var(--icon-warning)" }}
              aria-hidden="true"
            >
              <IconStar size={26} />
            </span>
            <span className="home-tile-title">Pokrok a hvězdičky</span>
          </button>
        </div>
      </section>

      <p className="home-note">Tohle je jen cvičení. Skutečná pomoc se volá na 112.</p>
    </div>
  );
}
