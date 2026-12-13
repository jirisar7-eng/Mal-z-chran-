import SamMascot from "./SamMascot";
import { assetUrl } from "../lib/assetUrl";
import { IconCard, IconMusic, IconPalette, IconPerson, IconPhone, IconStar, IconTarget } from "./MenuIcons";
import MoreTrainingSection from "./MoreTrainingSection";
import { FEATURE_DISABLED_MESSAGE, featureDisabledClassName } from "../lib/featureFlags";

/**
 * Domov (P2 1.18.21, přejmenováno podle Jiřího): úvodní stránka
 * není jen „Trénink" — jasné cesty pro dítě a pro rodiče.
 * Pro dítě velké karty (min. 72 px, text min. 17 px): volání
 * dispečerovi, situace, tahák, hvězdičky, písničky, omalovánky.
 * Pro rodiče kompaktní řádky: účet a sekce Více (za PINem).
 * Žádná volba platforem tu není — ta patří na veřejnou vstupní
 * stránku (LandingScreen).
 */
interface Props {
  /** Karta „Situace" → seznam situací k tréninku. */
  onTrain: () => void;
  onCrisisCard: () => void;
  onBadges: () => void;
  aiReady: boolean;
  aiHint: string;
  /** Přepínač správce pro volný hovor (1.19.3): vypnutý = karta
      zešedne s údržbovou hláškou; nenastavená AI rodičem dál
      vede do nastavení (aiReady/aiHint beze změny). */
  freeCallEnabled: boolean;
  onFreeCall: () => void;
  onAiSettings: () => void;
  onSongs: () => void;
  onColoring: () => void;
  /** Účet rodiče (přes PIN). */
  onAccount: () => void;
  /** Sekce Více pro rodiče (přes PIN). */
  onMore: () => void;
  /** Další trénink — vlastní sekce na Domově (1.19.2). */
  onAddress: () => void;
  onSpotDanger: () => void;
  onDecisionStories: () => void;
  onSocialStories: () => void;
  onWhichNumber: () => void;
  onLinkaBezpeci: () => void;
}

export default function HomeScreen({ onTrain, onCrisisCard, onBadges, aiReady, aiHint, freeCallEnabled, onFreeCall, onAiSettings, onSongs, onColoring, onAccount, onMore, onAddress, onSpotDanger, onDecisionStories, onSocialStories, onWhichNumber, onLinkaBezpeci }: Props) {
  return (
    <div>
      <div className="home-top">
        <span className="home-logo">
          <SamMascot width={26} />
          Bezpečně se Samem
        </span>
        <span className="train-badge">DOMOV</span>
      </div>
      {/* UX audit 13. 12. 2026 (P2-6): velký pruh posouval hlavní
          dětské karty pod ohyb. Hero je vodorovné a menší, pruh
          nižší — dvě hlavní karty (Zavolat dispečerovi, Situace
          k tréninku) jsou na mobilu vidět hned bez scrollu. */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "linear-gradient(180deg, var(--blue-soft), var(--surface-soft))",
          borderRadius: "var(--radius)",
          padding: "10px 14px",
          marginBottom: 8,
        }}
      >
        <SamMascot width={72} />
        <div>
          <h2 style={{ margin: "0 0 2px", fontSize: 22 }}>Ahoj! Já jsem Sam.</h2>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 17, lineHeight: 1.4 }}>
            Naučím tě, jak zavolat pomoc. V klidu a krok za krokem.
          </p>
        </div>
      </div>

      <img
        className="home-banner"
        src={assetUrl("images/domov-pruh.webp")}
        alt="Sam před hasičskou stanicí, nemocnicí a policejní stanicí"
        width="1200"
        height="800"
        style={{ height: 88, margin: "0 0 4px" }}
      />

      <h3 className="home-section-title" style={{ margin: "10px 0 8px" }}>Pro dítě</h3>
      <div className="path-cards home-kid-cards">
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
        <button type="button" className="path-card" onClick={onTrain}>
          <span className="path-ico" style={{ background: "var(--sky-soft)" }} aria-hidden="true">
            <IconTarget size={30} />
          </span>
          <span className="path-text">
            Situace k tréninku
            <small className="path-sub">Vyber, co se stalo, a trénuj krok za krokem</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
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
            Moje hvězdičky
            <small className="path-sub">Co už umím</small>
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

      <h3 className="home-section-title">Pro rodiče</h3>
      <div className="path-cards home-parent-cards">
        <button type="button" className="path-card account-card" onClick={onAccount}>
          <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
            <IconPerson size={26} />
          </span>
          <span className="path-text">
            Účet rodiče — přihlášení a registrace
            <small className="path-sub">E-mail, passkey nebo Google — trénink jde i bez účtu</small>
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
