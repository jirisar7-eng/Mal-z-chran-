/**
 * Nápověda — Pro rodiče (1.15.5, dřív část jedné dlouhé nápovědy).
 * Přehled pokroku, nastavení, vzhled, profily, varianty, hlasové
 * odpovídání, piktogramy, tipy, statistiky a podněty.
 */
export default function HelpParents() {
  return (
    <div className="card help">
      <h2>Pro rodiče</h2>
      <p className="sub">Přehled pokroku, nastavení a co aplikace umí pro rodiče.</p>

            <details className="song-lyrics" open style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Pro rodiče — přehled pokroku</summary>

      <p>
        Tlačítko „Pro rodiče" na domově ukáže, co dítě zvládá jistě a na čem
        příště jemně zapracovat — třeba říct celou adresu, popsat situaci
        nebo nepoložit telefon jako první. Je to pro společné povídání po
        tréninku, ne pro známkování. Aplikace není náhrada nácviku
        s dospělým — trénujte společně.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Nastavení pro rodiče</summary>

      <p>
        V nastavení vyplníte jméno a adresu dítěte. Nastavíte tu i předčítání
        (dispečer mluví nahlas) a klidný režim.
      </p>
      <p>
        <b>Klidný režim je výchozí zapnutý.</b> Vypne všechny animace,
        jemné přechody i hudbu na pozadí. Na hlas dispečera nemá vliv — ten se řídí
        přepínačem předčítání v nastavení, nebo přepínačem přímo
        v hovoru. U bubliny dispečera je tlačítko „Přečíst", kterým
        si dítě může nechat aktuální otázku přečíst znovu.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Vzhled — barevná provedení a vlastní barvy</summary>

      <p>
        V nastavení pro rodiče jde zvolit motiv (světlý, tmavý, nebo podle
        systému) a barevné provedení celé aplikace: sedm provedení ve
        světlé i tmavé variantě a tři černá OLED/AMOLED provedení
        s pravým černým pozadím pro šetření baterie a očí. Kontrast
        textu drží WCAG AA a posuvníkem Velikost prvků jde rodičovskou
        část zvětšit nebo zmenšit podle displeje.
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

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Profily dětí</summary>

      <p>
        Každé dítě může mít svůj profil — jméno, avatara, adresu a svůj
        vlastní pokrok. Na domově vidíte, kdo zrovna hraje, a v „Profilech
        dětí" profil přepnete, přidáte nebo upravíte. Dosavadní nastavení
        se při aktualizaci převede na první profil, nic se neztratí.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Rodičovský PIN na sekci „Více"</summary>

      <p>
        Sekce „Více" v dolním menu — nastavení, AI dispečer, adresa a
        tahák, profily, účet a data — je zamčená rodičovským PINem
        (4 číslice). PIN si nastaví rodič při prvním vstupu do „Více".
        Trénink ani tahák se nezamykají — dítě se ke cvičení i k taháku
        s adresou dostane vždy bez PINu, aby je v nouzi našlo hned.
        Seznam profilů je také čitelný bez PINu (dítě si profil přepne
        samo); přidávat, upravovat a mazat profily může jen rodič
        po odemčení PINem.
      </p>
      <p>
        PIN se ukládá jen v tomto zařízení jako hash se solí, nikdy jako
        čitelný text. Špatný PIN nevadí — po 5 špatných pokusech je
        jen krátká pauza 30 sekund a pak jde zkoušet znovu.
      </p>
      <p>
        <b>Zapomenutý PIN:</b> reset jde jen přes přihlášení
        k rodičovskému účtu (server ověří, že jste to vy) — na obrazovce
        PINu zvolte „Zapomenutý PIN" a přihlaste se. Když účet nemáte,
        jde PIN vymazat jen spolu se všemi daty aplikace — přímo
        v aplikaci tlačítkem „Smazat všechna data v tomto zařízení"
        na stejné obrazovce (dvojí potvrzení). PIN zmizí, ale smažou
        se i všechna lokální data (profily dětí, pokrok, nastavení
        i krizová karta) a nejde to vrátit.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Varianty — pro kluky, holky a dospělé</summary>

      <p>
        U každého profilu se volí, pro koho je: <b>Kluk</b>, <b>Holka</b>,
        nebo <b>Dospělý</b>. Oslovení v hodnocení a uvítání se přizpůsobí —
        „Zvládl jsi to" / „Zvládla jsi to". Dospělý režim je klidný a věcný:
        bez zdrobnělin, bez hvězdiček a bez maskota, místo hvězdiček je jen
        souhrn dovedností. Obsah tréninku — situace, číselník, tahák
        i bezpečnostní kroky — je pro všechny stejný. Když typ není zvolený,
        oslovení zůstane neutrální („Zvládl/a jsi to").
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Hlasové odpovídání</summary>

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

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Piktogramy u odpovědí</summary>

      <p>
        U odpovědí ano / ne / nevím se vedle textu ukáže jednoduchý
        obrázek — dítě, které čte pomalu, se chytne obrázku. Text je
        vidět vždycky. Piktogramy jdou v nastavení vypnout.
      </p>

            </details>
      <details className="song-lyrics" style={{ borderTop: "1px solid var(--border)" }}>
        <summary style={{ display: "list-item", padding: "14px 0" }}>Tipy, statistiky a podněty</summary>

      <p>
        Po dokončení hovoru se na hodnocení ukážou tipy k dané situaci —
        třeba co udělat nejdřív a na co nezapomenout. Tipy vycházejí jen
        z toho, co už je ve scénářích, a nevymýšlejí žádné nové postupy.
      </p>
      <p>
        <b>Upozornění: zdravotnický obsah zatím nebyl odborně revidován
        a čeká na odborné schválení.</b> Týká se to tipů u situací plyn,
        bezvědomí, krvácení, popálenina a úraz — u každého takového tipu
        je to napsané tady v nápovědě pro rodiče — dítěti se štítek
        v aplikaci nezobrazuje. Dokud revize
        neproběhne, berte tyto tipy jako připomenutí nácviku, ne jako
        lékařskou radu. V opravdové situaci vždy volejte 112 a řiďte se
        pokyny dispečera.
      </p>
      <p>
        V menu Více jsou Statistiky: kolik se trénuje, anonymně a bez
        jmen a adres. Anonymní souhrny návštěv a tréninků se počítají
        u všech bez souhlasu, bez cookies a bez ukládání IP adresy;
        denní počet unikátních připojení z otisku IP jen se souhlasem.
        A Podnět pro nás: rodiče nám můžou napsat nápad na zlepšení
        i soukromě bez souhlasu se zveřejněním; veřejně se ukáže jen
        se souhlasem a až po schválení.
      </p>
      </details>
    </div>
  );
}
