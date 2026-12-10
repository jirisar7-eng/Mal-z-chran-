import { APP_VERSION_LABEL } from "../data/changelog";

/**
 * Úvodní (landing) obrazovka (1.13.0) — informační část webu.
 * Co je Malý záchranář, pro koho je, jak trénink funguje, že je to
 * jen trénink a nikdy se nikam doopravdy nevolá, soukromí ve zkratce
 * a volba tří cest: web, PWA, APK. Klidný tón, bez strašení.
 * Spodní menu se tu nezobrazuje — je to vstup, ne trénink.
 */

interface Props {
  onWeb: () => void;
  onPwa: () => void;
  onApk: () => void;
  onSupport: () => void;
  /** Otevře aplikaci na Nastavení → sekce AI dispečera (1.15.1). */
  onAiSettings: () => void;
}

export default function LandingScreen({ onWeb, onPwa, onApk, onSupport, onAiSettings }: Props) {
  return (
    <div>
      <h2>Malý záchranář</h2>
      <p className="sub">
        Trénink volání tísňových linek pro děti — klidně, bez spěchu a bez
        známek.
      </p>
      <p className="sub">
        Malý záchranář je práce studia Synthesis, součást projektu Táta má právo.
      </p>

      <div className="landing-cards">
      <div className="card">
        <h3>Co je Malý záchranář</h3>
        <p>
          Malý záchranář učí děti, jak zavolat pomoc, když se něco stane.
          Dítě si vybere situaci, vytočí číslo a popovídá si s cvičným
          dispečerem, který ho celým hovorem provede.
        </p>
        <p>
          <b>Důležité: tohle je JEN trénink.</b> Z aplikace se nikdy
          doopravdy nikam nevolá. Když se něco stane doopravdy, volej{" "}
          <b>112</b>.
        </p>
      </div>

      <div className="card">
        <h3>Pro koho je</h3>
        <p>
          Pro děti zhruba od 6 do 12 let — především pro děti s PAS a ADHD,
          kterým vyhovuje klidné tempo, jedna otázka najednou a žádné časové
          limity. Trénink zvládnou i dospělí, kteří si chtějí postup
          připomenout.
        </p>
      </div>

      <div className="card">
        <h3>Jak trénink funguje</h3>
        <ol>
          <li>Dítě si vybere situaci — třeba požár, úraz nebo ztrátu.</li>
          <li>Vytočí číslo — 112 funguje vždy.</li>
          <li>
            Cvičný dispečer se ptá, co se stalo a kde dítě je, a dítě
            odpovídá.
          </li>
          <li>
            Na konci je hodnocení hvězdičkami — za odvahu trénovat, ne za
            výkon.
          </li>
        </ol>
        <p>
          Nejdůležitější je, aby dítě znalo svou adresu — v aplikaci je i
          kvíz „Nauč se svou adresu" a krizová karta „Tahák" s tím, co
          dispečer vždycky chce vědět.
        </p>
      </div>
      </div>

      <h3>Jak chceš trénovat?</h3>
      <p className="sub">Vyber si jednu cestu — kdykoliv ji můžeš změnit.</p>

      <div className="landing-choices">
      <button type="button" className="menu-row" onClick={onWeb}>
        <span className="menu-ico" aria-hidden="true">🌐</span>
        <span className="menu-text">
          Učit se přímo na webu
          <small className="menu-sub">Hned teď, nic se neinstaluje</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onPwa}>
        <span className="menu-ico" aria-hidden="true">📲</span>
        <span className="menu-text">
          Nainstalovat jako aplikaci (PWA)
          <small className="menu-sub">Ikona na ploše, funguje i offline</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={onApk}>
        <span className="menu-ico" aria-hidden="true">📱</span>
        <span className="menu-text">
          Stáhnout APK pro Android
          <small className="menu-sub">Aplikace do telefonu, mimo Google Play</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      </div>

      <p className="hint-text" style={{ marginTop: 12 }}>
        Aplikace pro iOS nebude — na iPhonu a iPadu se používá webová verze: otevřete tuto stránku v Safari a trénujte přímo na webu,
        nebo si ji přes „Sdílet → Přidat na plochu" dejte na plochu jako
        zástupce.
      </p>

      <div className="card">
        <h3>Soukromí ve zkratce</h3>
        <p>
          Pokrok, nastavení, profily i krizová karta zůstávají jen v tomto
          prohlížeči na tomto zařízení. Nejsou tu reklamy a nic se
          nesynchronizuje.
        </p>
        <p>
          Jsou tři výjimky, o kterých mají rodiče vědět: když rodič zapne
          AI dispečera, posílá se zredigovaná historie hovoru — bez jména,
          telefonu a e-mailu — na Google Gemini; adresa z krizové karty se
          Gemini předat může, ale jen když je AI zapnuté. Hlasový vstup
          používá Web Speech API prohlížeče, které může posílat audio
          externímu poskytovateli podle prohlížeče. A aplikace anonymně
          počítá, kolikrát se trénovalo — žádná jména ani adresy, jen
          souhrnná čísla. Podrobnosti jsou v nápovědě a v podmínkách užití.
        </p>
      </div>

      <div className="card parents">
        <h3>Pro rodiče</h3>
        <p>
          V aplikaci je nastavení pro rodiče, přehled pokroku dítěte a
          možnost vytvořit vlastní situace na míru. Aplikace není náhrada
          nácviku s dospělým — trénujte společně.
        </p>
        <p style={{ marginTop: 8 }}>
          <b>🤖 AI dispečer — živé odpovědi dispečera (Gemini zdarma).</b>{" "}
          Dispečer reaguje na to, co dítě opravdu řekne, místo
          předpřipravených textů. Stačí klíč zdarma z Google AI Studia.{" "}
          <button type="button" className="footer-link" onClick={onAiSettings}>
            Jak získat klíč →
          </button>
        </p>
        <p style={{ marginTop: 8 }}>
          Malý záchranář je zdarma, bez reklam a bez sběru osobních údajů. Když vám
          pomáhá, můžete podpořit jeho další vývoj.
        </p>
        <button type="button" className="btn blue small" onClick={onSupport}>
          Podpořit vývoj
        </button>
      </div>

      <p className="menu-version">Malý záchranář • verze {APP_VERSION_LABEL}</p>
    </div>
  );
}
