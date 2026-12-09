import { APP_VERSION } from "../data/changelog";

interface Props {
  onBack: () => void;
  onChangelog: () => void;
}

export default function HelpScreen({ onBack, onChangelog }: Props) {
  return (
    <div className="card help">
      <h2>❓ Nápověda</h2>
      <p className="sub">Jak Malý záchranář funguje — pro děti i rodiče.</p>

      <h3>Co je Malý záchranář</h3>
      <p>
        Malý záchranář učí děti, jak zavolat pomoc, když se něco stane. Dítě si
        vybere situaci, vytočí číslo a popovídá si s cvičným dispečerem.
      </p>
      <p>
        <b>Důležité: tohle je JEN trénink a hra.</b> Z aplikace se nikdy
        doopravdy nikam nevolá. Když se něco stane doopravdy, volej{" "}
        <b>112</b>.
      </p>

      <h3>Jak hrát</h3>
      <ol>
        <li>Vyber, co se stalo.</li>
        <li>Vytoč číslo — 112 funguje vždy.</li>
        <li>Dispečerovi řekni, co se stalo a kde jsi.</li>
        <li>Poslouchej dispečera a odpovídej na jeho otázky.</li>
        <li>Na konci uvidíš hodnocení hvězdičkami.</li>
      </ol>
      <p>
        Za 3 hvězdičky musí být všechno bez chyby. Jedna chyba znamená 2
        hvězdičky, víc chyb 1 hvězdičku. Hvězdičky a počet pokusů se ukládají —
        můžeš se k situaci vrátit a zkusit ji lépe.
      </p>

      <h3>Tísňová čísla</h3>
      <ul>
        <li>
          <b>112</b> — tísňová linka, funguje vždy a na všechno
        </li>
        <li>
          <b>150</b> — hasiči
        </li>
        <li>
          <b>155</b> — záchranka
        </li>
        <li>
          <b>158</b> — policie
        </li>
      </ul>

      <h3>Situace</h3>
      <p>Na výběr je 6 situací:</p>
      <ul>
        <li>Požár — 150 hasiči</li>
        <li>Úraz kamaráda — 155 záchranka</li>
        <li>Někdo nereaguje — 155 záchranka</li>
        <li>Ztratil jsem se — 158 policie</li>
        <li>Dopravní nehoda — 155 záchranka</li>
        <li>Cizí člověk — 158 policie</li>
      </ul>
      <p>
        Tlačítko „Náhodná situace" vybere situaci za tebe.
      </p>
      <p>
        V části „Vlastní situace" si rodič může vytvořit vlastní situaci —
        s názvem, popisem, číslem a vlastními otázkami. Vlastní situaci jde
        upravit i smazat.
      </p>

      <h3>Kvíz „Nauč se svou adresu"</h3>
      <p>
        Adresa je to nejdůležitější, co musí dítě při volání znát. Dispečer
        se vždy zeptá, kde se to stalo. V kvízu si dítě procvičí ulici, číslo
        domu a město. Adresu vyplní rodič v nastavení.
      </p>

      <h3>Nastavení pro rodiče</h3>
      <p>
        V nastavení vyplníte jméno a adresu dítěte. Nastavíte tu i předčítání
        (dispečer mluví nahlas) a klidný režim.
      </p>
      <p>
        <b>Klidný režim je výchozí zapnutý.</b> Vypne všechny animace a
        automatické předčítání — u bublin dispečera je pak jen tlačítko
        „Přečíst". Dítě si přečtení vyžádá samo, když chce. Když klidný režim
        vypnete, vrátí se automatické předčítání a jemné přechody.
      </p>

      <h3>Ukončit test</h3>
      <p>
        Během testu je vpravo nahoře červené tlačítko „✕ Ukončit test". Jeden
        klik test ukončí a vrátí vás domů — bez uložení pokroku a bez
        hodnocení. Není tu žádné potvrzovací okno.
      </p>

      <h3>Instalace jako aplikace</h3>
      <p>
        Aplikaci si můžete v prohlížeči na telefonu nainstalovat: v menu
        prohlížeče zvolte „Přidat na plochu" nebo „Instalovat aplikaci".
        Nainstalovaná aplikace funguje i offline a otevře se jako běžná
        aplikace bez adresního řádku.
      </p>

      <h3>Soukromí</h3>
      <p>
        Nic neopouští zařízení. Žádná data se nikam neposílají, nejsou tu
        reklamy a nic se nesynchronizuje. Pokrok a nastavení zůstávají jen
        v tomto prohlížeči na tomto zařízení.
      </p>

      <h3>AI dispečer — připravuje se</h3>
      <p>
        Později půjde připojit vlastní AI rodiče, aby dispečer mluvil volněji
        a reagoval na to, co dítě opravdu řekne. Bez připojené AI jede pořád
        předpřipravený dispečer podle scénáře.
      </p>
      <h3>Jak získat Gemini API klíč zdarma</h3>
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
        adresu ani nic osobního o dítěti. Když klíč unikne, smaž ho v AI
        Studio a vytvoř nový.
      </p>

      <p className="help-version">
        Malý záchranář • verze {APP_VERSION} •{" "}
        <button type="button" className="footer-link" onClick={onChangelog}>
          Co je nového
        </button>
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
