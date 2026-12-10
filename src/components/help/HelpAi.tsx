import { scrollToId } from "../../lib/scrollTo";

interface Props {
  /** Otevře Nastavení rovnou na sekci AI dispečera (1.15.1). */
  onAiSettings: () => void;
}

/**
 * Nápověda — AI dispečer (1.15.5, dřív část jedné dlouhé nápovědy).
 * Zapnutí, klíč Gemini zdarma a návod krok za krokem.
 */
export default function HelpAi({ onAiSettings }: Props) {
  return (
    <div className="card help">
      <h2>🤖 AI dispečer</h2>
      <p className="sub">Živé odpovědi dispečera a klíč Gemini zdarma.</p>

      <div className="card" style={{ background: "var(--blue-soft)", marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>🤖 AI dispečer (Gemini): zapnutí a klíč zdarma</h3>
        <p>
          V Nastavení pro rodiče jde zapnout živý AI dispečer — odpovídá
          dítěti volněji než předpřipravené texty. Potřebuje jen váš
          vlastní klíč Google Gemini zdarma, který zůstává jen v tomto
          zařízení. Návod na klíč je níže v kapitole „Jak získat Gemini
          API klíč zdarma".
        </p>
        <p>
          <button type="button" className="footer-link" onClick={() => scrollToId("gemini-key-guide")}>
            Jak získat Gemini API klíč zdarma ↓
          </button>
        </p>
        <p>
          <button type="button" className="footer-link" onClick={onAiSettings}>
            Otevřít Nastavení pro rodiče → AI dispečer
          </button>
        </p>
      </div>

      <h3 id="ai-dispecer-help">AI dispečer (Gemini)</h3>
      <p>
        V nastavení pro rodiče jde zapnout živý AI dispečer — odpovídá dítěti
        volněji a reaguje na to, co opravdu řekne. Používá váš vlastní klíč
        Google Gemini (free tier), který zůstává jen v tomto zařízení. Bez
        zapnuté AI jede pořád předpřipravený dispečer podle scénáře, a když
        AI neodpoví, hovor se k němu tiše vrátí.
      </p>
      <h3 id="volny-hovor">Volný hovor s AI dispečerem</h3>
      <p>
        Když je AI dispečer zapnutý a klíč vložený, dítě si může z domova
        pustit volný hovor — povídá si s dispečerem volně, bez scénáře,
        a dispečer se ptá podle toho, co dítě řekne. Hovor je jasně
        označený jako volný AI hovor, ne jako scénářový trénink, a
        nehodnotí se hvězdičkami. AI může chybovat: její odpovědi nejsou
        odborným doporučením, nikdy netvrdí, že pomoc je na cestě, nikdy
        nedává zdravotnické pokyny a neptá se na jméno, telefon ani
        e-mail. Jde pořád jen o trénink — nikomu se doopravdy nevolá.
        Bez zapnuté AI a vloženého klíče domov místo volného hovoru
        nabídne zapnutí v nastavení.
      </p>
      <h3 id="gemini-key-guide">Jak získat Gemini API klíč zdarma</h3>
      <p>
        Prvním podporovaným AI je Google Gemini. Klíč je zdarma a karta není
        potřeba:
      </p>
      <ol>
        <li>
          Otevři Google AI Studio na{" "}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            aistudio.google.com/apikey
          </a>{" "}
          a přihlas se účtem Google.
        </li>
        <li>Při první návštěvě odsouhlas podmínky — musí ti být 18+.</li>
        <li>Klikni na „Get API key" a pak „Create API key".</li>
        <li>Vyber projekt, nebo nech Google vytvořit nový.</li>
        <li>
          Klíč zkopíruj — chovej se k němu jako k heslu, nikomu ho neposílej
          a nedávej ho do screenshotu.
        </li>
        <li>
          V Malém záchranáři jdi do Nastavení pro rodiče → AI dispečer, vlož
          klíč a dej „Otestovat připojení".
        </li>
        <li>
          Když test projde, zapni AI dispečera. Když ne, jede dál
          předpřipravený dispečer.
        </li>
      </ol>
      <p>
        Free tier pro model Gemini Flash stačí na cvičné hovory — zhruba 15
        dotazů za minutu a 1 500 za den, limity se můžou měnit. Klíč kdykoliv
        smažeš nebo vytvoříš nový v AI Studio.
      </p>
      <p>
        Ve free tieru může Google použít odeslané texty ke zlepšování svých
        služeb — aplikace proto posílá jen text cvičného hovoru, nikdy jméno,
        telefon ani e-mail. Adresa z krizové karty se Gemini předat může,
        ale jen když je AI zapnuté. Když klíč unikne, smaž ho v AI
        Studio a vytvoř nový.
      </p>
    </div>
  );
}
