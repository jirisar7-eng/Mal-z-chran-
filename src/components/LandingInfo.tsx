/**
 * Krátké detailní stránky landingu (1.15.5): místo dlouhých karet
 * na úvodní stránce je tu jen upoutávka s odkazem — plný text je
 * až na vlastní krátké stránce. Každá právě jedno téma.
 */

interface DetailProps {
  onBack: () => void;
}

export function LandingAbout({ onBack }: DetailProps) {
  return (
    <div className="card">
      <h2>Co je Bezpečně se Samem</h2>
      <p>
        Bezpečně se Samem učí děti, jak zavolat pomoc, když se něco stane.
        Dítě si vybere situaci, vytočí číslo a popovídá si s cvičným
        dispečerem, který ho celým hovorem provede.
      </p>
      <p>
        <b>Důležité: tohle je JEN trénink.</b> Z aplikace se nikdy
        doopravdy nikam nevolá. Když se něco stane doopravdy, volej{" "}
        <b>112</b>.
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na úvod
      </button>
    </div>
  );
}

export function LandingWho({ onBack }: DetailProps) {
  return (
    <div className="card">
      <h2>Pro koho je</h2>
      <p>
        Pro každý věk bez horní hranice — předškolní děti s dospělým, školáci, dospělí i senioři, především s ohledem na PAS a ADHD,
        kterým vyhovuje klidné tempo, jedna otázka najednou a žádné časové
        limity. Trénink zvládnou i dospělí, kteří si chtějí postup
        připomenout.
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na úvod
      </button>
    </div>
  );
}

export function LandingHow({ onBack }: DetailProps) {
  return (
    <div className="card">
      <h2>Jak trénink funguje</h2>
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
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na úvod
      </button>
    </div>
  );
}

interface ParentsProps extends DetailProps {
  /** Otevře aplikaci na Nastavení → sekce AI dispečera (1.15.1). */
  onAiSettings: () => void;
  /** Otevře přehled pokroku pro rodiče. */
  onParents: () => void;
  onSupport: () => void;
}

export function LandingParents({ onBack, onAiSettings, onParents, onSupport }: ParentsProps) {
  return (
    <div className="card">
      <h2>Pro rodiče</h2>
      <p>
        V aplikaci je nastavení pro rodiče, přehled pokroku dítěte a
        možnost vytvořit vlastní situace na míru. Aplikace není náhrada
        nácviku s dospělým — trénujte společně.
      </p>
      <p>
        <b>AI dispečer — živé odpovědi dispečera (Groq a Cloudflare zdarma).</b>{" "}
        Dispečer reaguje na to, co dítě opravdu řekne, místo
        předpřipravených textů. Výchozí Groq a Cloudflare jsou zdarma a netrénují.{" "}
        <button type="button" className="footer-link" onClick={onAiSettings}>
          Jak získat klíč →
        </button>
      </p>
      <p>
        Bezpečně se Samem je zdarma a bez reklam. Když vám pomáhá, můžete
        podpořit jeho další vývoj.
      </p>
      <p>
        <button type="button" className="footer-link" onClick={onParents}>
          Přehled pokroku dítěte →
        </button>
      </p>
      <button type="button" className="btn blue small" onClick={onSupport}>
        Podpořit vývoj
      </button>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na úvod
      </button>
    </div>
  );
}
