import { useEffect } from "react";
import { APP_VERSION_LABEL } from "../data/changelog";
import { scrollToId } from "../lib/scrollTo";

interface Props {
  onBack: () => void;
  onChangelog: () => void;
  onDownloadApk: () => void;
  onSupport: () => void;
  /** Otevře Nastavení rovnou na sekci AI dispečera (1.15.1). */
  onAiSettings: () => void;
  /** Podmínky užití (1.15.4) — obrazovka jen ke čtení. */
  onTerms: () => void;
  /**
   * Přímý vstup do sekce (1.15.1): "gemini-key" posune nápovědu
   * rovnou na návod, jak získat Gemini klíč zdarma.
   */
  initialSection?: "gemini-key";
}

export default function HelpScreen({ onBack, onChangelog, onDownloadApk, onSupport, onAiSettings, onTerms, initialSection }: Props) {
  /* Přímý vstup do návodu na klíč (1.15.1): z Nastavení se nápověda
     otevře rovnou na sekci „Jak získat Gemini API klíč zdarma". */
  useEffect(() => {
    if (initialSection === "gemini-key") scrollToId("gemini-key-guide");
  }, [initialSection]);

  return (
    <div className="card help">
      <h2>❓ Nápověda</h2>
      <p className="sub">Jak Malý záchranář funguje — pro děti i rodiče.</p>

      {/* AI dispečer hned nahoře (1.15.1) — dřív byl návod na klíč
          skoro na konci dlouhé nápovědy a rodiče ho nenašli. */}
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

      <h3>Tipy, statistiky a podněty (nové ve verzi 1.15.0 beta)</h3>
      <p>
        Po dokončení hovoru se na hodnocení ukážou tipy k dané situaci —
        třeba co udělat nejdřív a na co nezapomenout. Tipy vycházejí jen
        z toho, co už je ve scénářích, a nevymýšlejí žádné nové postupy.
      </p>
      <p>
        <b>Upozornění: zdravotnický obsah zatím nebyl odborně revidován
        a čeká na odborné schválení.</b> Týká se to tipů u situací plyn,
        bezvědomí, krvácení, popálenina a úraz — u každého takového tipu
        je to napsané („Čeká na odborné schválení"). Dokud revize
        neproběhne, berte tyto tipy jako připomenutí nácviku, ne jako
        lékařskou radu. V opravdové situaci vždy volejte 112 a řiďte se
        pokyny dispečera.
      </p>
      <p>
        V menu Více jsou Statistiky: kolik se trénuje, anonymně a bez
        jmen a adres. Když je dostupný souhrn ze všech zařízení, ukáže
        se ten; když ne, jen počítadla z tohoto zařízení. A Podnět pro
        nás: rodiče nám můžou napsat nápad na zlepšení. Podnět se odešle
        jen se souhlasem se zveřejněním a veřejně se ukáže až po
        schválení.
      </p>

      <h3>Menu dole</h3>
      <p>
        Dole na obrazovce je pořád stejné menu se čtyřmi záložkami:
      </p>
      <ul>
        <li>
          <b>Trénink</b> — výběr situace a náhodná situace
        </li>
        <li>
          <b>Můj tahák</b> — krizová karta s adresou a čísly
        </li>
        <li>
          <b>Profily</b> — profily dětí a přehled pokroku pro rodiče
        </li>
        <li>
          <b>Více</b> — nastavení, vlastní situace, kvíz na adresu, odznaky,
          statistiky, podnět pro nás, stažení aplikace, podpora a nápověda
        </li>
      </ul>
      <p>
        Během číselníku a hovoru menu zmizí, aby nic neodvádělo pozornost —
        z hovoru se odchází přes „Ukončit test". Zpět z podstránky vede
        vždy na Trénink.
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
      <p>Na výběr je 10 situací:</p>
      <ul>
        <li>Požár — 150 hasiči</li>
        <li>Úraz kamaráda — 155 záchranka</li>
        <li>Někdo nereaguje — 155 záchranka</li>
        <li>Ztratil jsem se — 158 policie</li>
        <li>Dopravní nehoda — 155 záchranka</li>
        <li>Cizí člověk — 158 policie</li>
        <li>Popálenina — 155 záchranka</li>
        <li>Silné krvácení — 155 záchranka</li>
        <li>Zápach plynu — 150 hasiči</li>
        <li>Rodič není doma — 112</li>
      </ul>
      <p>
        Tlačítko „Náhodná situace" vybere situaci za tebe.
      </p>
      <p>
        V části „Vlastní situace" si rodič může vytvořit vlastní situaci —
        s názvem, popisem, číslem a vlastními otázkami. Vlastní situaci jde
        upravit i smazat.
      </p>

      <h3>Krizová karta „Tahák"</h3>
      <p>
        Na domovské obrazovce je tlačítko „Můj tahák" — jedna obrazovka s tím,
        co dispečer vždycky chce vědět: adresa, jméno a věk dítěte, jak se
        dostat dovnitř a zdravotní poznámky (jen když je rodič povolí).
        Tahák funguje i offline a jde otevřít i během hovoru, aniž by se
        hovor přerušil. Údaje vyplní rodič v nastavení.
      </p>

      <h3>Odznaky za odvahu</h3>
      <p>
        Za trénink se odemykají odznaky — ne za výkon, ale za odvahu
        trénovat: první trénink, tři tréninky, všechny situace, hovor bez
        chyby, klidná hlava (když v hovoru použiješ záchrannou brzdu a hovor
        dokončíš) a znalost adresy (kvíz bez chyby). Odznaky jsou pro každé
        dítě zvlášť a prohlédneš je na domově v „Moje odznaky". Žádné
        odpočty, žádné tresty za chyby.
      </p>

      <h3>Tisk karty „Tahák"</h3>
      <p>
        Na obrazovce Tahák je tlačítko „Vytisknout tahák" — vytiskne se jen
        karta, na jednu stránku A4, třeba na ledničku. Tiskne se jen to, co
        rodič vyplnil; zdravotní poznámky jen když je rodič povolí.
      </p>

      <h3>Záchranná brzda „Nevím, co říct"</h3>
      <p>
        Když dítě v hovoru zamrzne a neví, co odpovědět, je v hovoru tlačítko
        „😟 Nevím, co říct". Ukáže klidnou kartu s jednoduchou větou, kterou
        může dispečerovi říct, a krátkým uklidněním s nádechem. Použití
        záchranné brzdy se nepočítá jako chyba a neubírá hvězdičku.
      </p>

      <h3>Bezpečnostní kroky</h3>
      <p>
        Před voláním se u některých situací ukáže krok „Nejdřív bezpečí" —
        třeba jít ven a zavřít dveře, když hoří, nebo nic nezapínat, když je
        cítit plyn. Po hovoru dispečer řekne, co dál: nechat telefon zapnutý,
        protože může volat zpátky, a když je to bezpečné, odemknout dveře.
        Dítě nikdy nemá dělat nic, co by ho ohrozilo.
      </p>
      <p>
        V hovoru platí pravidlo: „Nezavěšuj první — čekej, až dispečer řekne,
        že můžeš."
      </p>

      <h3>Pro rodiče — přehled pokroku</h3>
      <p>
        Tlačítko „Pro rodiče" na domově ukáže, co dítě zvládá jistě a na čem
        příště jemně zapracovat — třeba říct celou adresu, popsat situaci
        nebo nepoložit telefon jako první. Je to pro společné povídání po
        tréninku, ne pro známkování. Aplikace není náhrada nácviku
        s dospělým — trénujte společně.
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

      <h3>Vzhled — tmavý režim a vlastní barvy</h3>
      <p>
        V nastavení pro rodiče jde zvolit motiv: světlý, tmavý, nebo podle
        systému (podle nastavení telefonu). Tmavý režim má úplně černé
        pozadí — šetří oči i baterii.
      </p>
      <p>
        Rodič si může zvolit i vlastní barvy: hlavní barvu, akcent, pozadí,
        barvu karet a barvu textu. Barvy se ukládají pro každé dítě zvlášť —
        každé dítě může mít svůj vzhled. Když je text na zvoleném pozadí
        hůře čitelný, aplikace klidně upozorní a nabídne opravu — nikdy nic
        nevnucuje. Tlačítko „Obnovit výchozí barvy" vrátí vestavěné barvy.
      </p>
      <p>
        Jde nastavit i větší text — platí v celé aplikaci. Rozložení a
        chování aplikace zůstává v obou režimech stejné, aby se dítě
        nemuselo nic učit znovu.
      </p>

      <h3>Profily dětí</h3>
      <p>
        Každé dítě může mít svůj profil — jméno, avatara, adresu a svůj
        vlastní pokrok. Na domově vidíte, kdo zrovna hraje, a v „Profilech
        dětí" profil přepnete, přidáte nebo upravíte. Dosavadní nastavení
        se při aktualizaci převede na první profil, nic se neztratí.
      </p>

      <h3>Varianty — pro kluky, holky a dospělé</h3>
      <p>
        U každého profilu se volí, pro koho je: <b>Kluk</b>, <b>Holka</b>,
        nebo <b>Dospělý</b>. Oslovení v hodnocení a uvítání se přizpůsobí —
        „Zvládl jsi to" / „Zvládla jsi to". Dospělý režim je klidný a věcný:
        bez zdrobnělin, bez hvězdiček a bez maskota, místo hvězdiček je jen
        souhrn dovedností. Obsah tréninku — situace, číselník, tahák
        i bezpečnostní kroky — je pro všechny stejný. Když typ není zvolený,
        oslovení zůstane neutrální („Zvládl/a jsi to").
      </p>

      <h3>Hlasové odpovídání</h3>
      <p>
        V nastavení jde zapnout hlasové odpovídání: v hovoru přibude
        tlačítko mikrofonu a dítě může odpověď říct nahlas místo klikání.
        Co řekne, se ukáže jako text k potvrzení — teprve potvrzená
        odpověď se odešle, a když se přepis nepovedl, jde ho zkusit znovu
        nebo odpovědět kliknutím. Když prohlížeč hlasový vstup neumí
        (funguje v Chrome a Edge), tlačítko se vůbec neukáže. Žádná
        nahrávka se neukládá a mikrofon se zapíná jen na stisknutí tlačítka.
      </p>
      <p>
        <b>Kdo hlas rozpoznává:</b> hlasový vstup používá Web Speech API
        prohlížeče — v Chromu a Edge posílá zvuk ke zpracování Googlu,
        v jiných prohlížečích podle jejich poskytovatele. Aplikace sama
        zvuk nikam neukládá ani neposílá. <b>Nerozpoznanou větu dispečer
        nikdy nebere jako odpověď dítěte:</b> když přepis neodpovídá žádné
        nabízené odpovědi, dispečer klidně požádá o zopakování nebo o
        kliknutí — není to chyba a neubírá hvězdičku.
      </p>

      <h3>Piktogramy u odpovědí</h3>
      <p>
        U odpovědí ano / ne / nevím se vedle textu ukáže jednoduchý
        obrázek — dítě, které čte pomalu, se chytne obrázku. Text je
        vidět vždycky. Piktogramy jdou v nastavení vypnout.
      </p>

      <h3>Ukončit test</h3>
      <p>
        Během testu je vpravo nahoře červené tlačítko „✕ Ukončit test". Jeden
        klik test ukončí a vrátí vás domů — bez uložení pokroku a bez
        hodnocení. Není tu žádné potvrzovací okno.
      </p>

      <h3>Tři cesty, jak trénovat</h3>
      <p>
        Když web poprvé otevřete, ukáže se úvodní stránka: co je Malý
        záchranář, pro koho je a jak trénink funguje. Na ní si vyberete
        jednu ze tří cest:
      </p>
      <ul>
        <li>
          <b>Učit se přímo na webu</b> — trénink hned teď, nic se
          neinstaluje
        </li>
        <li>
          <b>Nainstalovat jako aplikaci (PWA)</b> — ikona na ploše,
          aplikace funguje i offline
        </li>
        <li>
          <b>Stáhnout APK pro Android</b> — aplikace do telefonu, mimo
          Google Play
        </li>
      </ul>
      <p>
        Volba se zapamatuje: když jste si vybrali učení na webu, při
        další návštěvě se trénink otevře rovnou. Z menu Více jde kdykoliv
        „Zpět na úvod".
      </p>

      <h3>Instalace jako aplikace</h3>
      <p>
        Aplikaci si můžete v prohlížeči na telefonu nainstalovat: v menu
        prohlížeče zvolte „Přidat na plochu" nebo „Instalovat aplikaci".
        Nainstalovaná aplikace funguje i offline a otevře se jako běžná
        aplikace bez adresního řádku. Když to prohlížeč nabídne, je na
        stránce instalace i tlačítko „Nainstalovat aplikaci".
      </p>

      <h3>Aplikace pro Android (APK)</h3>
      <p>
        Malý záchranář jde stáhnout i jako aplikace do telefonu. V menu
        Více je tlačítko „Stáhnout aplikaci (APK)" — otevře stránku s odkazem
        ke stažení, návodem na instalaci a vysvětlením, proč je aplikace
        bezpečná, i když není z Google Play.
      </p>
      <p>
        <button type="button" className="footer-link" onClick={onDownloadApk}>
          Stáhnout aplikaci pro Android
        </button>
      </p>

      <h3>Podpora vývoje</h3>
      <p>
        Malý záchranář je zdarma, bez reklam a bez sběru osobních údajů. Když vám
        pomáhá, můžete podpořit jeho další vývoj — nebo vznik dalších
        aplikací pro děti. Podpora je dobrovolná, aplikace zůstane
        zdarma pro všechny.
      </p>
      <p>
        <button type="button" className="footer-link" onClick={onSupport}>
          Podpořit vývoj
        </button>
      </p>

      <h3>Soukromí</h3>
      <p>
        Pokrok, nastavení, profily a krizová karta zůstávají jen v tomto
        prohlížeči na tomto zařízení. Nejsou tu reklamy a nic se
        nesynchronizuje.
      </p>
      <p>Jsou čtyři výjimky, o kterých máte vědět:</p>
      <ul>
        <li>
          <b>Anonymní statistiky:</b> aplikace počítá, kolikrát se
          trénovalo, a když je dostupný server, pošle mu jen anonymní
          souhrn (typ události, situace, verze aplikace) — žádná jména,
          adresy ani údaje o dětech. Odesílání jde vypnout v nastavení
          (Anonymní statistiky); události se na serveru uchovávají
          nejvýš 2 roky.
        </li>
        <li>
          <b>Podněty:</b> když nám rodič napíše podnět a souhlasí se
          zveřejněním, odešle se jeho text a případný kontakt — jen proto,
          abychom mohli odpovědět. Veřejně se ukáže jen text, až po
          schválení. Schválený podnět se na serveru uchovává nejvýš 1 rok,
          zamítnutý se maže do 30 dnů a kontakt se po vyřízení smaže.
        </li>
        <li>
          <b>AI dispečer:</b> když ho rodič zapne, posílá se zredigovaná
          historie hovoru na Google Gemini — bez jména, telefonu
          a e-mailu. Adresa z krizové karty se Gemini předat může, ale
          jen když je AI zapnuté, aby dispečer vedl trénink věrněji.
          Když AI vypnete, adresa se nikam neodesílá.
        </li>
        <li>
          <b>Hlasový vstup:</b> používá Web Speech API prohlížeče, které
          může posílat audio externímu poskytovateli podle prohlížeče.
        </li>
      </ul>
      <p>
        Gemini klíč je uložený jen v tomto zařízení, ale není před jeho
        uživatelem tajný — kdokoli, kdo má telefon v ruce, ho může
        v nastavení přečíst.
      </p>

      <h3>Cvičné osobnosti</h3>
      <p>
        Dispečer v hovoru není pokaždé stejný — hraje roli podle toho, co
        se právě nacvičuje. Každá osobnost má své jméno, uvítání a otázky,
        na které se ptá, stejně jako skutečný dispečer na dané lince:
      </p>
      <ul>
        <li>
          <b>Hasič Tom</b> (150) — „Hasičský záchranný sbor, co se stalo?"
          Ptá se, kde hoří, jestli je někdo uvnitř a jestli jste v bezpečí
          venku.
        </li>
        <li>
          <b>Zdravotnice Lucka</b> (155) — „Zdravotnická záchranná služba,
          co se stalo?" Ptá se, co se stalo, jestli člověk dýchá a je při
          vědomí, jestli krvácí, a kde jste.
        </li>
        <li>
          <b>Policistka Ema</b> (158) — „Policie, co se stalo?" Ptá se, kde
          jste, co se děje a jestli je někdo v nebezpečí.
        </li>
        <li>
          <b>Operátor Sam</b> (112) — „Tísňová linka 112, co se stalo?"
          Univerzální operátor pro situace, kdy si dítě není jisté linkou.
        </li>
      </ul>
      <p>
        Osobnost se volí podle čísla linky scénáře — i u vlastních situací
        od rodičů. Funguje i bez zapnuté AI: předpřipravený dispečer mluví
        ve stejném tónu a ptá se na stejné věci. Když je AI zapnutá, hraje
        roli i živý AI dispečer.
      </p>

      <h3 id="ai-dispecer-help">AI dispečer (Gemini)</h3>
      <p>
        V nastavení pro rodiče jde zapnout živý AI dispečer — odpovídá dítěti
        volněji a reaguje na to, co opravdu řekne. Používá váš vlastní klíč
        Google Gemini (free tier), který zůstává jen v tomto zařízení. Bez
        zapnuté AI jede pořád předpřipravený dispečer podle scénáře, a když
        AI neodpoví, hovor se k němu tiše vrátí.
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
        adresu ani nic osobního o dítěti. Když klíč unikne, smaž ho v AI
        Studio a vytvoř nový.
      </p>

      <h3>O aplikaci</h3>
      <p>
        Malý záchranář je práce studia Synthesis, součást projektu Táta má právo. Web, aplikace pro Android i tato webová verze mají stejný
        obsah a funkce — liší se jen rozložení podle zařízení: telefon,
        tablet nebo počítač, na výšku nebo na šířku.
      </p>
      <p>
        Vývoj probíhá s pomocí umělé inteligence — Muse (Sofie), ChatGPT a Google Gemini. AI pomáhá s programováním, texty a testováním;
        Jiří každou verzi sám kontroluje, zkouší a rozhoduje, co se vydá.
      </p>
      <p>
        Aplikace pro iOS nebude — na iPhonu a iPadu se používá webová verze v Safari (případně přes „Sdílet → Přidat na plochu" jako
        zástupce na ploše).
      </p>

      <p className="help-version">
        Malý záchranář • verze {APP_VERSION_LABEL} •{" "}
        <button type="button" className="footer-link" onClick={onChangelog}>
          Co je nového
        </button>{" "}
        •{" "}
        <button type="button" className="footer-link" onClick={onTerms}>
          Podmínky užití
        </button>
      </p>
      <p className="help-version">
        Práce studia Synthesis, součást projektu Táta má právo.
      </p>
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
    </div>
  );
}
