import SamMascot from "./SamMascot";
import { IconCard, IconPhone, IconStar } from "./MenuIcons";

/**
 * Domovská obrazovka podle schváleného návrhu 1.18.0 (postaveno
 * v 1.18.1) — hero se Samem a tři karty cest DOVNITŘ aplikace.
 * Žádná volba platforem (web/PWA/APK) ani tlačítko „Začít
 * trénovat" tu nejsou — ty patří jen na veřejnou vstupní stránku
 * pro nové návštěvníky (LandingScreen, bez uložené volby vstupu).
 * Ikony jsou SVG z MenuIcons, ne emoji z mockupu; barvy chips
 * jsou z návrhu (#dff2ec / #fef3d3 / #e1eef9).
 */

interface Props {
  /** Karta „Trénovat volání" → seznam situací. */
  onTrain: () => void;
  /** Karta „Můj tahák" → krizová karta. */
  onCrisisCard: () => void;
  /** Karta „Moje hvězdičky" → profily. */
  onProfiles: () => void;
}

export default function HomeScreen({ onTrain, onCrisisCard, onProfiles }: Props) {
  return (
    <div>
      <div className="home-top">
        <span className="home-logo">
          <SamMascot width={26} />
          Malý záchranář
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
        <button type="button" className="path-card" onClick={onTrain}>
          <span className="path-ico" style={{ background: "#dff2ec" }} aria-hidden="true">
            <IconPhone size={28} />
          </span>
          <span className="path-text">
            Trénovat volání
            <small className="path-sub">Zkus si hovor nanečisto</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onCrisisCard}>
          <span className="path-ico" style={{ background: "#fef3d3" }} aria-hidden="true">
            <IconCard size={28} />
          </span>
          <span className="path-text">
            Můj tahák
            <small className="path-sub">Moje adresa a důležitá čísla</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
        <button type="button" className="path-card" onClick={onProfiles}>
          <span className="path-ico" style={{ background: "#e1eef9" }} aria-hidden="true">
            <IconStar size={28} />
          </span>
          <span className="path-text">
            Moje hvězdičky
            <small className="path-sub">Co už umím</small>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      </div>
      <p className="home-note">Tohle je jen cvičení. Skutečná pomoc se volá na 112.</p>
    </div>
  );
}
