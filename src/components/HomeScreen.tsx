import SamMascot from "./SamMascot";
import { WorldIcon } from "./TopicIcons";
import { assetUrl } from "../lib/assetUrl";
import {
  IconBook,
  IconCard,
  IconMusic,
  IconPalette,
  IconPerson,
  IconPhone,
  IconShield,
  IconStar,
  IconTarget,
} from "./MenuIcons";
import MoreTrainingSection from "./MoreTrainingSection";
import { FEATURE_DISABLED_MESSAGE, featureDisabledClassName } from "../lib/featureFlags";
import { LEARNING_MODULES } from "../data/learningModules";
import { TOPIC_WORLDS } from "../data/topicCatalog";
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

/** Moduly 1.20.0 nesou starší id světů; Domov je mapuje na katalog. */
const MODULE_WORLD_TO_CATALOG: Record<string, string> = {
  "bezpecnost-a-pomoc": "bezpecnost-a-pomoc",
  "emoce-a-vztahy": "emoce-vztahy-a-hranice",
  "matematika-a-logika": "poznani",
  priroda: "venku-doprava-a-priroda",
  "zivotni-dovednosti": "domov-a-samostatnost",
};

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
    onSongs,
    onColoring,
    onAccount,
    onMore,
    onProfiles,
    onAddress,
    onSpotDanger,
    onDecisionStories,
    onSocialStories,
    onWhichNumber,
    onLinkaBezpeci,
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
        <SamMascot width={72} />
        <div>
          <h2>Ahoj! Já jsem Sam.</h2>
          <p>{heroText}</p>
        </div>
      </div>

      <img
        className="home-banner"
        src={assetUrl("images/domov-pruh.webp")}
        alt="Sam před hasičskou stanicí, nemocnicí a policejní stanicí"
        width="1200"
        height="800"
      />

      <h3 className="home-section-title">Pokračovat v učení</h3>
      {continueModule && (
        <button
          type="button"
          className="path-card home-continue-card"
          onClick={() => onLearning(continueModule.id)}
        >
          <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
            <IconBook size={30} />
          </span>
          <span className="path-text">
            <span data-no-translate>{localized(continueModule.title, language)}</span>
            <small className="path-sub">
              <span data-no-translate>{localized(continueModule.subtitle, language)}</span>
              {" · "}
              {profileName ? `Profil ${profileName} · ` : ""}
              {localized(modeConfig.label, language)}
              {modeConfig.withAdult ? " · společně s dospělým, bez AI a bez skutečného volání" : ""}
            </small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}

      <h3 className="home-section-title">Bezpečí a pomoc</h3>
      <div className="path-cards home-learning-cards home-kid-cards">
        <button type="button" className="path-card" onClick={onTrain}>
          <span className="path-ico" style={{ background: "var(--sky-soft)" }} aria-hidden="true">
            <IconShield size={30} />
          </span>
          <span className="path-text">
            Situace k tréninku
            <small className="path-sub">Vyber, co se stalo, a trénuj krok za krokem</small>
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
            <IconPhone size={30} />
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

      <h3 className="home-section-title">Naučné moduly a světy</h3>
      <button type="button" className="menu-row" onClick={() => onLearning()}>
        <span className="menu-ico" aria-hidden="true"><IconBook size={24} /></span>
        <span className="menu-text">
          Všechny naučné moduly
          <small className="menu-sub">
            První věta, bezpečný domov, emoce, počítání, příroda a čas — bez horní věkové hranice, čeká na odbornou revizi
          </small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <div className="home-worlds" aria-label="Vzdělávací světy">
        {TOPIC_WORLDS.map((world) => {
          const worldModules = modules.filter(
            (module) => module.world && MODULE_WORLD_TO_CATALOG[module.world] === world.id,
          );
          const first = worldModules[0];
          return (
            <button
              key={world.id}
              type="button"
              className="home-world-card"
              disabled={!first}
              aria-disabled={!first || undefined}
              onClick={first ? () => onLearning(first.id) : undefined}
            >
              <span className="home-world-icon" aria-hidden="true"><WorldIcon id={world.id} size={32} /></span>
              <span className="home-world-title" data-no-translate>
                {localized(world.title, language)}
              </span>
              <small>
                {first
                  ? `${worldModules.length} ${worldModules.length === 1 ? "modul" : "moduly"}`
                  : "Připravujeme"}
              </small>
            </button>
          );
        })}
      </div>

      <h3 className="home-section-title">Moje věci</h3>
      <div className="path-cards home-learning-cards home-kid-cards">
        <button type="button" className="path-card" onClick={onCrisisCard}>
          <span className="path-ico" style={{ background: "var(--sun-soft)" }} aria-hidden="true">
            <IconCard size={30} />
          </span>
          <span className="path-text">
            Můj tahák
            <small className="path-sub">Moje adresa a důležitá čísla</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onBadges}>
          <span className="path-ico" style={{ background: "var(--sky-soft)" }} aria-hidden="true">
            <IconStar size={30} />
          </span>
          <span className="path-text">
            Pokrok a hvězdičky
            <small className="path-sub">Co už umím a co si můžu klidně zopakovat</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onSongs}>
          <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
            <IconMusic size={30} />
          </span>
          <span className="path-text">
            Písničky se Samem
            <small className="path-sub">Písničky o důležitých číslech</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onColoring}>
          <span className="path-ico" style={{ background: "var(--lilac-soft)" }} aria-hidden="true">
            <IconPalette size={30} />
          </span>
          <span className="path-text">
            Omalovánky
            <small className="path-sub">Vybarvi Sama a záchranáře</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      </div>

      <MoreTrainingSection
        aiReady={aiReady}
        freeCallEnabled={freeCallEnabled}
        aiHint={aiHint}
        onFreeCall={onFreeCall}
        onAiSettings={onAiSettings}
        onAddress={onAddress}
        onSpotDanger={onSpotDanger}
        onDecisionStories={onDecisionStories}
        onSocialStories={onSocialStories}
        onWhichNumber={onWhichNumber}
        onLinkaBezpeci={onLinkaBezpeci}
      />

      <h3 className="home-section-title">Režim a podpora</h3>
      <div className="path-cards home-parent-cards">
        <button type="button" className="path-card" onClick={onProfiles}>
          <span className="path-ico" style={{ background: "var(--sky-soft)" }} aria-hidden="true">
            <IconPerson size={26} />
          </span>
          <span className="path-text">
            Režim podle potřeb
            <small className="path-sub">
              <span data-no-translate>{localized(modeConfig.label, language)}</span>
              {" — "}
              <span data-no-translate>{localized(modeConfig.description, language)}</span>
              {" Změna je v úpravě profilu za PINem rodiče."}
            </small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card account-card" onClick={onAccount}>
          <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
            <IconPerson size={26} />
          </span>
          <span className="path-text">
            Účet rodiče — přihlášení a registrace
            <small className="path-sub">E-mail, passkey nebo Google — učení jde i bez účtu</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onMore}>
          <span className="path-ico" style={{ background: "var(--sun-soft)" }} aria-hidden="true">
            <IconTarget size={26} />
          </span>
          <span className="path-text">
            Více pro rodiče
            <small className="path-sub">Nastavení a nápověda — za PINem</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      </div>
      <p className="home-note">Tohle je jen cvičení. Skutečná pomoc se volá na 112.</p>
    </div>
  );
}
