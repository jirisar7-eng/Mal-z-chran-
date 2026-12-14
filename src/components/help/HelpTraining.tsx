import { IconTarget } from "../MenuIcons";
/**
 * Nápověda — Trénink (1.15.5, dřív část jedné dlouhé nápovědy).
 * Situace, tahák, odznaky, záchranná brzda, bezpečnostní kroky,
 * kvíz na adresu, ukončení tréninku a cvičné osobnosti.
 * Od 1.18.22 (audit UX 13. 12. 2026) jsou témata rozbalovací sekce.
 * Od 1.18.6 je hlavním režimem volný hovor s AI dispečerem.
 * Od 1.18.24 se scénáře větví podle odpovědí dítěte.
 *
 * `hasCustomScenarios` rozlišuje PWA (vlastní situace ano) a plain
 * web (vlastní situace nejsou, jsou jen v PWA verzi).
 */
export default function HelpTraining({ hasCustomScenarios }: { hasCustomScenarios: boolean }) {
  return (
    <div className="card help">
      <h2><IconTarget size={24} /> Trénink</h2>
      <p className="sub">Situace, tahák, odznaky a jak hovor probíhá.</p>

            <details className="song-lyrics" open style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Volný hovor s AI dispečerem</summary>

      <p><strong>Volný hovor je v této verzi dočasně vypnutý pro všechny; scénáře a trénink dál fungují. Safety Core je posílené, ale odborná revize a živý retest stále čekají.</strong></p>
      <p>
        Volný hovor je režim, ve kterém si dítě povídá volně — velká karta „Zavolat
        dispečerovi" na domově. Dítě si povídá s AI dispečerem volně,
        bez scénáře: píše nebo mluví a dispečer se ptá a reaguje podle
        toho, co dítě řekne, jako skutečný dispečer (co se stalo, kde
        jsi, kdo je zraněný, zůstaň na lince). Hovor se nehodnotí
        hvězdičkami — na konci je jen souhrn, co se dítěti povedlo
        říct. Pořád je to jen trénink — nikomu se doopravdy nevolá.
      </p>
      <p>
        Když bude znovu povolený, půjde jen když je zapnutý AI dispečer a vložený klíč
        (nebo běží serverová cesta s účtem a souhlasem) — bez AI se
        na domově nabídne zapnutí v nastavení. Scénáře níže fungují
        i bez AI, offline.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Situace</summary>

      <p>Na výběr je 23 situací. Hovor se větví podle odpovědí dítěte: co se stalo, vlastní bezpečí, kde, stav podle toho, co dítě vidí (vždycky jde říct i „Nevím"), pokyn dispečera podle situace a uklidnění. Špatná volba není prohra — dispečer dítě jemně vrátí na bezpečnou cestu. Pět nejčastějších situací je nahoře, zbytek je za tlačítkem „Více témat scénářů (18)". Například:</p>
      <ul>
        <li>Požár — 150 hasiči</li>
        <li>Někdo se zranil — 155 záchranka</li>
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
      {hasCustomScenarios ? (
        <p>
          V části „Vlastní situace" si rodič může vytvořit vlastní situaci —
          s názvem, popisem, číslem a vlastními otázkami. Vlastní situaci jde
          upravit i smazat.
        </p>
      ) : (
        <p>
          Vlastní situace od rodičů jsou jen v PWA verzi na{" "}
          zachranar.tatovacesta.cz — v této webové verzi nejsou.
        </p>
      )}

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Najdi nebezpečí, Rozhodovací příběhy a Sociální příběhy</summary>

      <p>
        V Tréninku jsou tři druhy výuky — každá má 30 témat, ale
        ukazuje se jen 12 nejčastějších. Další témata zapne rodič
        v nastavení „Témata výuky".
      </p>
      <ul>
        <li>
          <b>Najdi nebezpečí</b> — dítě si prohlédne obrázek a najde
          4 nebezpečná místa. U každého se dozví, proč je nebezpečné
          a co má udělat.
        </li>
        <li>
          <b>Rozhodovací příběhy</b> — dítě rozhoduje, co udělá. Každá
          volba ukáže, co by se stalo, a co si z toho vzít. Příběh jde
          ve třech krocích a větví se podle voleb dítěte; riziková volba ukáže následek a jemně vrátí na bezpečnou cestu, na konci je výuková karta Pamatuj si.
        </li>
        <li>
          <b>Sociální příběhy</b> — klidné příběhy krok za krokem, jeden
          krok na jedné obrazovce. Dítě předem ví, co se stane. Žádný
          test, žádné hodnocení, kdykoli jde přestat.
        </li>
      </ul>
      <p>
        Témata, která čekají na odborné schválení, jsou označená
        v rodičovském nastavení „Témata výuky" — dítěti se štítek
        v aplikaci nezobrazuje.
        Odznak mají i některé nové kroky ve scénářích (doptávací otázky
        dispečera z 1.18.6) — v seznamu situací i přímo v hovoru u
        otázky.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Linka bezpečí 116 111</summary>

      <p>
        Linka bezpečí 116 111: bezplatná linka pro děti a studenty do 26
        let, zdarma, nonstop, anonymní. Není to tísňové číslo a nevysílá
        záchranné složky — v číselníku aplikace proto není. V Tréninku je
        modul „Jak mluvit s Linkou bezpečí", kde si dítě rozhovor
        s konzultantem nacvičí. Pro dospělé je Rodičovská linka
        606 021 021 (linkabezpeci.cz). Když dítěti někdo ubližuje právě
        teď a je v nebezpečí, volá se 158.
      </p>
            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Kdy volat které číslo</summary>

      <p>
        V Tréninku je obrazovka „Kdy volat které číslo" — obrázky situací
        podle linek 150, 155, 158 a 112. Ťuknutí na obrázek situaci přečte
        nahlas, tlačítko pod ním otevře odpovídající scénář.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Krizová karta „Tahák"</summary>

      <p>
        Na domovské obrazovce je tlačítko „Můj tahák" — jedna obrazovka s tím,
        co dispečer vždycky chce vědět: adresa, jméno a věk dítěte, jak se
        dostat dovnitř a zdravotní poznámky (jen když je rodič povolí).
        Tahák funguje i offline a jde otevřít i během hovoru, aniž by se
        hovor přerušil. Údaje vyplní rodič v nastavení.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Odznaky za odvahu</summary>

      <p>
        Za trénink se odemykají odznaky — ne za výkon, ale za odvahu
        trénovat: první trénink, tři tréninky, všechny situace, hovor bez
        chyby, klidná hlava (když v hovoru použiješ záchrannou brzdu a hovor
        dokončíš) a znalost adresy (kvíz bez chyby). Odznaky jsou pro každé
        dítě zvlášť a prohlédneš je v Tréninku v „Moje odznaky". Žádné
        odpočty, žádné tresty za chyby.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Tisk karty „Tahák"</summary>

      <p>
        Na obrazovce Tahák je tlačítko „Vytisknout tahák" — vytiskne se jen
        karta, na jednu stránku A4, třeba na ledničku. Tiskne se jen to, co
        rodič vyplnil; zdravotní poznámky jen když je rodič povolí.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Záchranné brzdy v hovoru</summary>

      <p>
        Když dítě v hovoru zamrzne a neví, co odpovědět, je v hovoru
        tlačítko „Nevím, co říct“. Ukáže klidnou kartu s jednoduchou
        větou, kterou může dispečerovi říct, a krátkým uklidněním
        s nádechem. Vedle je druhé tlačítko „Bojím se" — klidná karta
        s větou „Bojím se. Můžete mi prosím pomalu říct, co mám
        dělat?" a odpovědí dispečera, že je v pořádku se bát. Použití
        záchranné brzdy se nepočítá jako chyba a neubírá hvězdičku.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Hlas dispečera</summary>

      <p>
        Dispečer mluví nahlas automaticky — předčítání je výchozí
        zapnuté. Přímo v hovoru je přepínač hlasu (ikona reproduktoru),
        kterým hlas jde vypnout i zapnout bez chození do nastavení.
        Klidný režim vypíná animace a hudbu na pozadí, na hlas nemá vliv. U bubliny
        dispečera je navíc tlačítko „Přečíst", kterým si dítě může
        nechat aktuální otázku přečíst znovu.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Kdy jít do bezpečí</summary>

      <p>
        Před číselníkem je u každé situace výuková karta „Kdy jít do
        bezpečí": při požáru a zápachu plynu jít ven a volat až zvenku,
        při bouřce zůstat uvnitř a při povodni jít nahoru a pryč od vody.
        Když někdo potřebuje pomoc, dítě u něj zůstává a volá 155.
        Karta nic nepotvrzuje — číselník je hned pod ní. Po hovoru
        dispečer řekne, co dál: nechat telefon zapnutý, protože může
        volat zpátky. Dítě nikdy nemá dělat nic, co by ho ohrozilo.
      </p>
      <p>
        V hovoru platí pravidlo: „Nezavěšuj první — čekej, až dispečer řekne,
        že můžeš."
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Kvíz „Nauč se svou adresu"</summary>

      <p>
        Adresa je to nejdůležitější, co musí dítě při volání znát. Dispečer
        se vždy zeptá, kde se to stalo. V kvízu si dítě procvičí ulici, číslo
        domu a město. Adresu vyplní rodič v nastavení.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Ukončit trénink</summary>

      <p>
        Během tréninku je vpravo nahoře červené tlačítko „✕ Ukončit trénink". Jeden
        klik trénink ukončí a vrátí vás domů — bez uložení pokroku a bez
        hodnocení. Není tu žádné potvrzovací okno.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Cvičné osobnosti</summary>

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
      </details>
    </div>
  );
}
