import SamMascot from "./SamMascot";
import { IconCard, IconMusic, IconPerson, IconPhone, IconStar } from "./MenuIcons";

/**
 * Domovská obrazovka podle schváleného návrhu 1.18.0 (postaveno
 * v 1.18.1) — hero se Samem a tři karty cest DOVNITŘ aplikace.
 * Žádná volba platforem (web/PWA/APK) ani tlačítko „Začít
 * trénovat" tu nejsou — ty patří jen na veřejnou vstupní stránku
 * pro nové návštěvníky (LandingScreen, bez uložené volby vstupu).
 * Ikony jsou SVG z MenuIcons, ne emoji z mockupu; podklad chips
 * je přes proměnné motivu (--blue-soft / --sun-soft / --sky-soft),
 * ne pevné světlé hex — v tmavém režimu ikona splývala s podkladem
 * (1.18.20, kontrast byl ~1:1).
 *
 * Od 1.18.6 je hlavní kartou volný hovor s AI dispečerem
 * („Zavolat dispečerovi") — dítě volá, AI se ptá a reaguje podle
 * toho, co dítě říká, jako skutečný dispečer. Scénáře jsou pod ním
 * jako „Trénovat podle scénáře". Bez zapnuté AI volný hovor nejde —
 * domov nabídne zapnutí v nastavení AI, scénáře fungují offline dál.
 */

interface Props {
  /** Karta „Trénovat podle scénáře" → seznam situací. */
  onTrain: () => void;
  /** Karta „Můj tahák" → krizová karta. */
  onCrisisCard: () => void;
  /** Karta „Moje hvězdičky" → odznaky za odvahu (1.18.6: dřív omylem profily). */
  onBadges: () => void;
  /** Volný hovor s AI dispečerem je zapnutý a jde spustit. */
  aiReady: boolean;
  /** Přesný důvod, proč volný hovor nejde (vypnuto / chybí klíč / souhlas). */
  aiHint: string;
  /** Hlavní karta „Zavolat dispečerovi" → volný hovor. */
  onFreeCall: () => void;
  /** Bez AI: nabídka zapnout AI dispečera v nastavení. */
  onAiSettings: () => void;
  /** Karta „Písničky se Samem" → poslech písniček (1.18.8). */
  onSongs: () => void;
  /** Karta „Účet rodiče" → registrace/přihlášení (1.18.13, přes PIN). */
  onAccount: () => void;
}

export default function HomeScreen({ onTrain, onCrisisCard, onBadges, aiReady, aiHint, onFreeCall, onAiSettings, onSongs, onAccount }: Props) {
  return (
    <div>
      <div className="home-top">
        <span className="home-logo">
          <SamMascot width={26} />
          Bezpečně se Samem
        </span>
        <span className="train-badge">TRÉNINK</span>
      </div>
      <div className="hero-sam">
        <SamMascot width={120} />
        <h2>Ahoj! Já jsem Sam.</h2>
        <p>
          Naučím tě, jak zavolat pomoc.
          <br />V klidu a krok za krokem.
        </p>
      </div>
      <div className="path-cards">
        {aiReady ? (
          <button type="button" className="path-card" onClick={onFreeCall}>
            <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
              <IconPhone size={28} />
            </span>
            <span className="path-text">
              Zavolat dispečerovi
              <small className="path-sub">Volný hovor s AI dispečerem</small>
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
        ) : (
          <button type="button" className="path-card" onClick={onAiSettings}>
            <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
              <IconPhone size={28} />
            </span>
            <span className="path-text">
              Zavolat dispečerovi
              <small className="path-sub">{aiHint}</small>
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
        )}
        <button type="button" className="path-card" onClick={onTrain}>
          <span className="path-ico" style={{ background: "var(--sky-soft)" }} aria-hidden="true">
            <IconPhone size={28} />
          </span>
          <span className="path-text">
            Trénovat podle scénáře
            <small className="path-sub">Vyber situaci a trénuj krok za krokem</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onCrisisCard}>
          <span className="path-ico" style={{ background: "var(--sun-soft)" }} aria-hidden="true">
            <IconCard size={28} />
          </span>
          <span className="path-text">
            Můj tahák
            <small className="path-sub">Moje adresa a důležitá čísla</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onBadges}>
          <span className="path-ico" style={{ background: "var(--sky-soft)" }} aria-hidden="true">
            <IconStar size={28} />
          </span>
          <span className="path-text">
            Moje hvězdičky
            <small className="path-sub">Co už umím</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onSongs}>
          <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
            <IconMusic size={28} />
          </span>
          <span className="path-text">
            Písničky se Samem
            <small className="path-sub">Poslechni si písničky o důležitých číslech</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card account-card" onClick={onAccount}>
          <span className="path-ico" style={{ background: "var(--blue-soft)" }} aria-hidden="true">
            <IconPerson size={28} />
          </span>
          <span className="path-text">
            Účet rodiče — přihlášení a registrace
            <small className="path-sub">Pro rodiče: e-mail, passkey nebo Google. Trénink funguje i bez účtu.</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      </div>
      <p className="home-note">Tohle je jen cvičení. Skutečná pomoc se volá na 112.</p>
    </div>
  );
}
