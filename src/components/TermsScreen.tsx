/**
 * Podmínky užití (1.18.17, upraveno z 1.18.16) — jen ke čtení.
 * Sjednoceno s webovými podmínkami CZ (podminky.html): účet jen
 * pro rodiče, ověření e-mailu před aktivací/admin rolí, passkey
 * a Google, smazání účtu, HMAC otisk unikátních připojení,
 * soukromý podnět bez souhlasu, e-mailové kopie ticketů/podnětů,
 * synchronizace jen se souhlasem rodiče (9.8), skutečný
 * rozsah zdravotnického obsahu čekajícího na revizi (4.1) a APK
 * 1.18.7 nedostupná ke stažení kvůli známým vadám (1.1).
 * Právní text čeká na odbornou revizi, není schválený.
 *
 * Textově podle prezentačního webu (podminky.html): poskytovatel
 * Jiří Šár, fyzická osoba, nepodnikatel, bez IČO; jen trénink,
 * nikdy skutečné volání; zdravotnický obsah bez odborné revize;
 * AI dispečer (8.3 — adresa smí k AI jen při zapnutém AI,
 * 8.6 — serverová cesta s účtem a souhlasem, 8.7 — tabulka
 * všech použitých modelů s trénováním), GDPR (9.2 —
 * registrace dobrovolná, reset hesla e-mailem jen při
 * nastaveném odesílání e-mailů na serveru,
 * 9.8 — ukládání na server jen se souhlasem).
 * Před zveřejněním finální verze zbývá doplnit korespondenční
 * adresu poskytovatele a nechat znění zkontrolovat advokátem —
 * text nenahrazuje právní poradenství.
 */

import { useState } from "react";
import type { ReactNode } from "react";
import AiProviderTable from "./AiProviderTable";
import { APP_VERSION_LABEL } from "../data/changelog";

interface Props {
  onBack: () => void;
  /** Jazyk aplikace (1.18.7) — ve slovenštině poznámka o právní kontrole. */
  language?: "cs" | "sk";
}

type TermsCategoryId = "about" | "usage" | "privacy" | "ai" | "liability";

function TermsAbout() {
  return (
    <>
    <h3 id="bod-1">1. Úvodní ustanovení</h3>
      <p>
        1.1. Tyto podmínky užití (dále jen „Podmínky&quot;) upravují
        používání aplikace Bezpečně se Samem — webové verze a verze PWA
        (dále společně jen „Aplikace&quot;) a webové prezentace na
        adrese zachranar.tatovacesta.cz (dále jen „Web&quot;). Android
        aplikace (APK) 1.20.2 je připravená jako beta/testovací verze
        a je to stejná aplikace jako web a PWA. Stará APK 1.18.7 má
        známé vážné vady, proto je stažená a nepoužívejte ji; pokud ji
        máte z dřívějška nainstalovanou, platí pro ni tyto Podmínky
        stejně a doporučujeme ji odinstalovat.
      </p>
      <p>
        1.2. Aplikace i Web jsou poskytovány <strong>zdarma</strong>. Mezi
        poskytovatelem a uživatelem nevzniká kupní smlouva ani jiná úplatná
        smlouva; služba je poskytována jako bezplatná služba informační
        společnosti ve smyslu zákona č. 480/2004 Sb., o některých službách
        informační společnosti.
      </p>
      <p>
        1.3. Používáním Aplikace nebo Webu uživatel potvrzuje, že se s těmito
        Podmínkami seznámil, rozumí jim a <strong>souhlasí se vším, co je
        v nich uvedeno</strong>. Pokud s Podmínkami nesouhlasíte, Aplikaci
        ani Web nepoužívejte.
      </p>
      <p>
        1.4. Pokud Aplikaci používá dítě, souhlas s Podmínkami za něj uděluje
        jeho zákonný zástupce (rodič), který zároveň odpovídá za dohled nad
        dítětem při používání Aplikace (viz oddíl 5).
      </p>
    <h3 id="bod-2">2. Identifikace poskytovatele</h3>
      <p>
        2.1. Poskytovatelem Aplikace a Webu je <strong>Jiří Šár, fyzická
        osoba, nepodnikatel</strong> — samouk a nadšenec, který Aplikaci
        tvoří ve volném čase v rámci studia Synthesis a projektu „Táta má
        právo&quot;. Poskytovatel <strong>nemá IČO</strong>, protože
        nepodniká; IČO se přiděluje jen podnikatelům a pro nepodnikající
        fyzickou osobu se nevyžaduje.
      </p>
      <p>
        2.2. Poskytovatel uvádí tyto údaje podle § 5 zákona č. 480/2004 Sb.,
        o některých službách informační společnosti. Kontaktní údaje:
        prostřednictvím Aplikace (menu Více → Kontakt nebo Podnět pro nás) a Webu.
        Korespondenční adresa poskytovatele bude na tomto místě doplněna
        před zveřejněním finální verze Podmínek.
      </p>
      <p>
        2.3. Zdrojový kód Aplikace je veřejně dostupný v repozitáři
        jirisar7-eng/bezpecne-se-samem na GitHubu.
      </p>
    <h3 id="bod-12">12. Duševní vlastnictví</h3>
      <p>
        12.1. Aplikace, Web, jejich texty, ilustrace, loga a další obsah jsou
        chráněny autorským právem podle zákona č. 121/2000 Sb., autorský
        zákon, a dalších předpisů. Práva vykonává poskytovatel,
        nestanoví-li licence zdrojového kódu jinak.
      </p>
      <p>
        12.2. Uživatel smí Aplikaci a Web používat pro osobní, nekomerční
        účely. Bez souhlasu poskytovatele nesmí obsah kopírovat, šířit ani
        používat ke komerčním účelům nad rámec toho, co dovoluje zákon nebo
        licence zdrojového kódu.
      </p>
      <p>
        12.3. <strong>Licence zdarma:</strong> Aplikaci a Web smí rodiče
        a veřejnost používat zdarma bez registrace v edici COMMUNITY
        (0 Kč, bez expirace). Školy, školky, kroužky, obce, neziskové
        organizace a sponzoři můžou od poskytovatele dostat bezplatnou
        partnerskou licenci GRANTED_PARTNER (0 Kč) pro použití ve výuce,
        případně pro uvedení loga a poděkování podle dohody; partnerská
        licence nedává žádné právo na data dětí ani vliv na obsah. Žádná
        edice se neplatí a žádný poplatek se nevybírá. Zdrojový kód
        Aplikace zůstává pod licencí MIT (viz bod 2.3); licence v tomto
        bodě jsou licence k používání služby a obsahu, ne náhrada MIT.
        Partnerská licence školní správu tříd a žáků jen připravuje a
        opravňuje — školní správa zatím neexistuje (režim učení
        „Školní“ v profilech tím není dotčený) a funkce se zapne, až
        bude hotová
        a globálně povolená přepínačem funkcí; globální přepínače funkcí
        jsou nadřazené licenci a skutečné volání navíc vždy vyžaduje
        povolení rodiče a zatím není aktivní. Při zneužití může
        poskytovatel partnerskou licenci zneplatnit; po jejím skončení
        nebo zneplatnění se používání vrací na edici COMMUNITY, data ani
        pokrok dětí se přitom nemažou. Bezpečnostní obsah, ukončení
        tréninku, přístupnost a informace o tísňových číslech licence
        nikdy neomezuje. Znění licencí čeká na právní revizi spolu
        s těmito Podmínkami.
      </p>
    <h3 id="bod-13">13. Změny Podmínek</h3>
      <p>
        13.1. Poskytovatel může Podmínky měnit. Aktuální znění je vždy
        zveřejněno na této stránce a v Aplikaci (nápověda). O podstatné
        změně informuje na Webu a v Aplikaci.
      </p>
      <p>
        13.2. Dalším používáním Aplikace nebo Webu po změně Podmínek uživatel
        se změnou souhlasí. Pokud se změnou nesouhlasí, má Aplikaci a Web
        přestat používat.
      </p>
    <h3 id="bod-15">15. Závěrečná ustanovení</h3>
      <p>
        15.1. Pokud se některé ustanovení těchto Podmínek ukáže neplatným
        nebo nevymahatelným, ostatní ustanovení zůstávají v platnosti.
        Neplatné ustanovení bude nahrazeno ustanovením, které se mu svým
        smyslem a účelem nejvíce blíží.
      </p>
      <p>
        15.2. Tyto Podmínky jsou vyhotoveny v českém jazyce. V případě
        rozporu mezi českým zněním a případným překladem je rozhodující
        české znění.
      </p>
      <p>
        15.3. Dotazy k těmto Podmínkám posílejte kontaktem podle oddílu 2.
      </p>
    </>
  );
}
function TermsUsage() {
  return (
    <>
    <h3 id="bod-3">3. Povaha služby — jen trénink, nikdy skutečné volání</h3>
      <p>
        3.1. Bezpečně se Samem je pouze <strong>tréninková pomůcka a simulace
        pro děti</strong>. Hovor v Aplikaci nikam doopravdy nevede, z Aplikace
        se nikdy nikam doopravdy nevolá a Aplikace sama neodesílá žádnou
        zprávu žádné záchranné složce.
      </p>
      <p>
        3.2. Aplikace <strong>nenahrazuje skutečné volání</strong> na
        tísňová čísla 112, 150, 155 a 158, <strong>nenahrazuje odbornou
        první pomoc</strong> ani nenahrazuje nácvik s dospělým. Když se něco
        stane doopravdy, volejte <strong>112</strong>.
      </p>
      <p>
        3.3. Aplikace učí děti postup volání pomoci: vytočit správné číslo,
        říct, co se stalo, říct, kde jsou, a poslouchat dispečera. Nenahrazuje
        výuku první pomoci ani zdravotnické vzdělávání.
      </p>
    <h3 id="bod-5">5. Uživatelé a děti, dohled rodiče</h3>
      <p>
        5.1. Aplikace nemá horní věkovou hranici. Jednoduché obrázkové
        aktivity zvládnou i předškolní děti s dospělým, další moduly jsou
        pro školáky, dospělé a seniory, především s ohledem na poruchu
        autistického spektra a ADHD. Obsah se vybírá podle potřeb a
        schopností, ne podle věkového stropu. Předškolní režim je jen
        s dospělým, bez volné AI a bez skutečného volání.
      </p>
      <p>
        5.2. Dítě smí Aplikaci používat jen <strong>se souhlasem a pod
        dohledem zákonného zástupce</strong>. Zákonný zástupce odpovídá za
        to, že dítě rozumí, že jde jen o trénink a hru, a že v reálné
        situaci musí zavolat pomoc doopravdy.
      </p>
      <p>
        5.3. Nabízení služeb informační společnosti dítěti a zpracování jeho
        osobních údajů se řídí čl. 8 nařízení (EU) 2016/679 (GDPR) a § 7
        zákona č. 110/2019 Sb., o zpracování osobních údajů. Souhlas se
        zpracováním osobních údajů dítěte mladšího 15 let uděluje zákonný
        zástupce. Aplikace přitom nevyžaduje registraci ani účet —
        registrace je dobrovolná a účet zakládá jen rodič (dospělý),
        děti jsou profily pod rodičovským účtem — a bez souhlasu
        zákonného zástupce neukládá osobní údaje dětí na server
        (viz oddíl 9).
      </p>
    <h3 id="bod-6">6. Práva a povinnosti uživatele</h3>
      <p>
        6.1. Uživatel se zavazuje používat Aplikaci a Web pouze k účelu, ke
        kterému slouží, a neporušovat právní předpisy České republiky
        a Evropské unie.
      </p>
      <p>
        6.2. Uživatel nesmí Aplikaci zneužívat k uvádění nepravdivých
        tísňových volání, k obtěžování, k rozesílání nevyžádaných sdělení ani
        k jinému jednání, které by mohlo ohrozit bezpečnost osob nebo provoz
        záchranných složek.
      </p>
      <p>
        6.3. Uživatel nesmí do Aplikace (například do podnětů pro rodiče nebo
        do vlastních situací) vkládat obsah, který je protiprávní, urážlivý,
        diskriminační nebo porušuje práva třetích osob. Takový obsah může
        poskytovatel bez náhrady odstranit (viz oddíl 10).
      </p>
      <p>
        6.4. Uživatel bere na vědomí, že Aplikace je poskytována zdarma a že
        poskytovatel může její funkce měnit, omezit nebo ukončit bez náhrady
        (viz oddíl 11).
      </p>
    <h3 id="bod-10">10. Podněty od uživatelů a jejich moderování</h3>
      <p>
        10.1. Jen když uživatel při odeslání podnětu udělí souhlas se
        zveřejněním, uděluje poskytovateli bezúplatnou nevýhradní
        licenci podnět zveřejnit na Webu a v Aplikaci, a to až po jeho
        schválení poskytovatelem. Bez souhlasu se podnět nikdy
        nezveřejňuje a zůstává soukromý.
      </p>
      <p>
        10.2. Poskytovatel podněty před zveřejněním schvaluje a veřejný
        výpis podnětů obsahuje jen podněty se souhlasem se zveřejněním.
        Neschválené podněty ani podněty bez souhlasu se nezveřejňují.
        Poskytovatel může podnět upravit (například odstranit osobní
        údaje) nebo odmítnout bez udání důvodu.
      </p>
      <p>
        10.3. Moderování obsahu od uživatelů se řídí nařízením Evropského
        parlamentu a Rady (EU) 2022/2065 (akt o digitálních službách, DSA).
        Proti rozhodnutí o nezveřejnění nebo odstranění obsahu se lze
        odvolat kontaktem podle oddílu 2.
      </p>
    <h3 id="bod-11">11. Dostupnost, změny a ukončení služby</h3>
      <p>
        11.1. Poskytovatel usiluje o to, aby Aplikace a Web byly dostupné,
        ale <strong>nezaručuje nepřetržitou ani bezchybnou dostupnost</strong>.
        Může provádět údržbu, aktualizace a změny funkcí, a to i bez
        předchozího upozornění. Aplikace i Web se ve výchozím nastavení
        automaticky aktualizují na novou verzi; automatické aktualizace
        jde v nastavení Aplikace vypnout a aktualizace se nikdy
        nespouští uprostřed hovoru ani rozepsaného formuláře.
      </p>
      <p>
        11.2. Poskytovatel může Aplikaci nebo Web kdykoli změnit, omezit nebo
        ukončit, a to bez náhrady. O podstatných změnách informuje na Webu
        a v Aplikaci (sekce „Co je nového&quot;).
      </p>
      <p>
        11.3. Starší verze Aplikace mohou přestat fungovat se serverovými
        funkcemi (statistiky, podněty). Základní trénink funguje i bez
        serveru, pouze v zařízení.
      </p>
    </>
  );
}
function TermsPrivacy() {
  return (
    <>
    <h3 id="bod-9">9. Ochrana osobních údajů (GDPR)</h3>
      <p>
        9.1. Správcem osobních údajů je poskytovatel podle oddílu 2.
        Zpracování osobních údajů se řídí nařízením Evropského parlamentu
        a Rady (EU) 2016/679 (obecné nařízení o ochraně osobních údajů,
        GDPR) a zákonem č. 110/2019 Sb., o zpracování osobních údajů.
      </p>
      <p>
        9.2. <strong>Účet rodiče:</strong> Aplikace <strong>nevyžaduje
        registraci ani účet</strong> — registrace je dobrovolná a
        Aplikace funguje plně i bez účtu. Účet zakládá <strong>jen rodič
        (dospělý)</strong>, e-mail + heslo; děti zůstávají profily pod
        rodičovským účtem, žádný dětský login neexistuje. Heslo se na
        serveru ukládá jen jako jednosměrný otisk (hash), nikdy jako
        text. <strong>Ověření e-mailu:</strong> registrace se aktivuje
        až po ověření e-mailové adresy odkazem, který přijde na uvedený
        e-mail; do ověření je účet omezený — přihlásit se s ním lze,
        ale nelze jím získat administrátorskou roli ani přidat
        passkey; administrátorskou roli může mít jen účet
        s ověřeným e-mailem. Po ověření se z bezpečnostních důvodů
        zruší dosavadní přihlášení a rodič se přihlásí znovu.
        <strong>Reset hesla e-mailem:</strong> funguje, jen když je na serveru poskytovatele
        nastavené odesílání e-mailů; na e-mail účtu pak přijde
        jednorázový odkaz pro nastavení nového hesla s platností 1
        hodinu. Bez nastaveného odesílání se požadavek na reset jen
        uloží a odkaz nepřijde; Aplikace po odeslání požadavku řekne,
        který případ nastal. <strong>Passkey:</strong> přihlášený rodič
        si k účtu může přidat passkey; na serveru se ukládá jen veřejný
        klíč a údaje potřebné k ověření, soukromý klíč zůstává v
        zařízení rodiče. Passkey lze v nastavení kdykoli smazat.
        <strong>Přihlášení přes Google:</strong> v současné verzi není
        zapnuté a čeká na dokončení nastavení u poskytovatele; až bude
        na serveru zapnuté, může se rodič přihlásit přes svůj Google účet; Google
        poskytovateli předá e-mailovou adresu a potvrzení, že je
        ověřená, a pro přihlášení platí také podmínky a zásady soukromí
        společnosti Google. Účet se s Google přihlášením propojí jen pro
        ověřený e-mail. <strong>Smazání účtu:</strong> účet včetně všech
        jeho dat lze kdykoli smazat ze serveru v nastavení Aplikace;
        smazání účtu nemění data uložená v zařízení, ale smaže i
        synchronizované dokumenty podle bodu 9.8. Pokrok, nastavení,
        profily dětí, krizová karta a adresa zůstávají <strong>pouze v
        zařízení uživatele</strong>, dokud rodič nezapne synchronizaci
        podle bodu 9.8 — s výjimkami podle bodu 8.3 (adresa službě AI
        při zapnutém AI dispečerovi) a bodu 8.6 (serverová cesta
        s účtem a souhlasem).
      </p>
      <p>
        9.3. <strong>Anonymní statistiky:</strong> Aplikace a Web
        odesílají na server poskytovatele pouze anonymní souhrnné údaje
        (počet návštěv, počet spuštěných a dokončených tréninků podle
        situace, počet stažení APK a u návštěvy anonymní zdroj — doménu
        odkazující stránky a UTM parametry odkazu, bez cesty a bez
        identifikace osoby; ve statistikách se ukazují jen souhrnné
        počty podle zdroje). Tyto souhrnné počty se počítají u všech
        návštěvníků bez souhlasu, bez cookies a bez ukládání IP adresy
        a neobsahují jména, adresy, telefonní čísla, e-mailové adresy
        ani jiné údaje, podle kterých by šlo uživatele nebo dítě
        identifikovat. Jen se souhlasem uživatele z cookies lišty nebo
        z nastavení Aplikace (Soukromí a data) server navíc při
        návštěvě z IP adresy spočítá jednosměrný otisk (HMAC) svázaný
        s datem pro denní počet unikátních připojení; samotná
        IP adresa se neukládá do databáze ani do logů. Otisk je
        pseudonymní údaj, drží se nejvýš 48 hodin a pak se smaže —
        dlouhodobě zůstane jen souhrnné číslo unikátních připojení za
        den. Stejná IP má každý den jiný otisk, takže dny nejdou mezi
        sebou propojit. Právním základem otisku IP je souhlas (čl. 6
        odst. 1 písm. a) GDPR), který lze kdykoli odvolat; odmítnutí
        nebo odvolání souhlasu zastaví jen otisk IP pro unikátní
        připojení, anonymní souhrnné počty běží dál. Události se na
        serveru uchovávají nejvýš 2 roky. Bez dostupného serveru se
        události dočasně uloží do fronty v zařízení a odešlou se při
        příští návštěvě. Právní revize tohoto zpracování stále čeká.
      </p>
      <p>
        9.4. <strong>Podněty od rodičů:</strong> text podnětu a
        nepovinný kontakt na rodiče se odesílají na server poskytovatele
        pouze tehdy, když je rodič sám odešle, a pouze za účelem
        vyřízení podnětu. Kontaktní údaj se nikdy nezveřejňuje. Podnět
        se veřejně zobrazí <strong>jen se souhlasem rodiče se
        zveřejněním a až po schválení poskytovatelem</strong>; bez
        souhlasu se zveřejněním zůstává podnět soukromý a lze ho odeslat
        i tak. O novém podnětu může poskytovateli přijít upozornění
        e-mailem s kopií textu podnětu (bez kontaktního údaje), viz bod
        9.10. Právním základem je souhlas uživatele (čl. 6 odst. 1 písm.
        a) GDPR), který lze kdykoli odvolat.
      </p>
      <p>
        9.5. <strong>Cookies:</strong> Web ani Aplikace nepoužívají
        cookies třetích stran ani sledovací nástroje třetích stran
        (žádná reklama, žádná analytika třetích stran). Nezbytná cookie
        mz_cookie_consent si pamatuje volbu souhlasu s unikátním
        připojením (12 měsíců) a technické uložení nastavení v zařízení
        (localStorage, SharedPreferences) je nutné pro fungování
        Aplikace; přihlášení rodiče si Aplikace pamatuje technickým
        uložením přihlašovacího tokenu v zařízení, ne sledovací cookie.
        Souhrnné anonymní statistiky včetně anonymního zdroje návštěvy
        běží bez cookies u všech; otisk IP pro denní počet unikátních
        připojení běží <strong>jen se souhlasem</strong> z cookies
        lišty nebo z nastavení Soukromí a data a souhlas lze kdykoli
        odvolat (na webu odkazem Nastavení cookies v patě stránky,
        v Aplikaci v nastavení). Odmítnutí anonymní součty nezastaví,
        zastaví jen otisk IP.
      </p>
      <p>
        9.6. <strong>Práva subjektu údajů:</strong> každý, jehož osobní údaje
        poskytovatel zpracovává, má právo na přístup k údajům, jejich
        opravu, výmaz, omezení zpracování, přenositelnost a právo vznést
        námitku proti zpracování, a to podle čl. 12–22 GDPR. Žádost lze
        podat kontaktem podle oddílu 2. Pokud se domníváte, že zpracování
        porušuje GDPR, máte právo podat stížnost u Úřadu pro ochranu
        osobních údajů (www.uoou.cz).
      </p>
      <p>
        9.7. Osobní údaje se uchovávají jen po dobu nezbytnou k účelu,
        ke kterému byly poskytnuty. Účet rodiče se uchovává do jeho
        smazání rodičem (viz bod 9.2). Schválený podnět se uchovává
        nejvýš 1 rok, zamítnutý se maže do 30 dnů a kontaktní údaj se po
        vyřízení podnětu smaže; soukromý podnět bez souhlasu se
        zveřejněním se nikdy nezveřejní a po vyřízení se maže stejně.
        Anonymní statistiky nejsou osobními údaji a nepodléhají výmazu,
        na serveru se však uchovávají nejvýš 2 roky. Otisk IP pro
        unikátní připojení se drží nejvýš 48 hodin, pak se maže a
        zůstane jen denní souhrn. E-mailové kopie podle bodu 9.10 se ve
        schránce poskytovatele uchovávají jen po dobu vyřízení a nejdéle
        po stejné doby jako záznam na serveru, pak se mažou. Po uplynutí
        těchto dob jsou údaje vymazány.
      </p>
      <p>
        9.8. <strong>Synchronizace mezi zařízeními:</strong> synchronizace
        je <strong>vypnutá</strong>, dokud ji přihlášený
        rodič se ověřeným e-mailem sám nezapne vlastním souhlasem
        zákonného zástupce v nastavení Rodič a účet. Po zapnutí se
        profily dětí včetně krizové karty a adresy, pokrok, odznaky,
        vlastní situace a nastavení bez citlivých klíčů ukládají na
        server poskytovatele pod účet rodiče a sladí se mezi jeho
        zařízeními. AI klíče, rodičovský PIN, přihlašovací token ani
        aktivní profil se nikdy nesynchronizují. Záznamy tréninkových
        hovorů (otázky dispečera a odpovědi dítěte) zůstávají jen
        v zařízení, rodič je najde za PINem v sekci Více, může je
        smazat a exportovat pro nahlášení chyby; nikam se samy
        neposílají, nesynchronizují se a drží se nejvýš 30 hovorů
        a nejdéle 90 dnů. Souhlas se
        synchronizací je oddělený od souhlasu se serverovou cestou AI
        podle bodu 8.6 a zaznamenává se čas a verze jeho znění.
        Odvolání souhlasu synchronizovaná data ze serveru okamžitě
        vymaže; data v zařízení zůstanou. Export synchronizovaných
        dat ve formátu JSON jde stáhnout v nastavení účtu. Právním
        základem je souhlas zákonného zástupce (čl. 6 odst. 1 písm. a)
        GDPR). Právní revize tohoto znění stále čeká.
      </p>
      <p>
        9.9. <strong>Kontaktní formulář:</strong> přes obrazovku
        „Kontakt&quot; v menu Více může rodič poslat poskytovateli
        soukromou zprávu — nahlášení chyby, dotaz nebo nápad na
        zlepšení. Ukládá se jméno (nepovinné), e-mailová adresa
        (povinná, jinak nejde odpovědět), kategorie a text zprávy, a to
        jen za účelem vyřízení zprávy a odpovědi na ni. Zpráva se
        nikde nezveřejňuje. Poskytovateli o ní může přijít
        upozornění e-mailem
        s kopií zprávy včetně jména a e-mailové adresy, aby na ni mohl
        odpovědět, viz bod 9.10. E-mailová adresa se
        po vyřízení zprávy ze serveru smaže, text zprávy zůstává
        u poskytovatele pro
        evidenci. Právním základem je souhlas uživatele (čl. 6 odst. 1
        písm. a) GDPR), který lze kdykoli odvolat.
      </p>
      <p>
        9.10. <strong>E-maily ze serveru (SMTP):</strong> pokud je na
        serveru poskytovatele nastavené odesílání e-mailů, Aplikace může
        posílat tyto e-maily: odkaz na ověření e-mailové adresy při
        registraci a odkaz na reset hesla (bod 9.2) na e-mail rodiče a
        upozornění administrátorovi na nový kontaktní ticket a na nový
        podnět rodiče. Upozornění na ticket obsahuje kopii zprávy včetně
        jména a e-mailové adresy odesílatele; upozornění na podnět
        obsahuje kopii textu podnětu, kontaktní údaj se do e-mailu
        nekopíruje. E-maily se odesílají přes poštovní server (SMTP)
        poskytovatele a jejich kopie zůstávají ve schránce poskytovatele
        jen po dobu vyřízení podle bodu 9.7. Žádné reklamní ani jiné
        nevyžádané e-maily Aplikace neposílá.
      </p>
      <p>
        9.11. <strong>Licenční klíč instalace (Synthesis Control):</strong> při
        prvním připojení Aplikace k serveru poskytovatele se pro
        každou instalaci automaticky a zdarma vytvoří licenční klíč
        edice COMMUNITY. Aplikace si v zařízení uloží náhodné
        pseudonymní ID instalace (není to jméno ani účet) a serveru
        při aktivaci a nejvýš jednou denně při kontrole spojení pošle
        jen toto ID, název produktu, verzi Aplikace, druh platformy
        (web/Android apod.) a zemi pouze tehdy, když ji rodič
        v nastavení výslovně zvolí. Neposílá se jméno, adresa, poloha,
        profily dětí, pokrok ani obsah tréninku a IP adresa se do
        databáze ani logů této služby neukládá. ID instalace je
        pseudonymní osobní údaj, protože opakovaně označuje totéž
        zařízení; slouží k vydání a správě bezplatné licence,
        zapínání a vypínání funkcí všem uživatelům, ochraně před
        zneužitím a přehledu aktivních instalací. Právním základem je
        oprávněný zájem poskytovatele na správě licencí a bezpečném
        provozu služby (čl. 6 odst. 1 písm. f) GDPR); rodič může
        v nastavení Licence klíč kdykoli vypnout a smazat — záznam se
        pak smaže i ze serveru a základní funkce Aplikace běží dál bez
        klíče. Záznam instalace se maže také po 180 dnech bez spojení.
        Zneplatnění klíče při zneužití neblokuje základní bezpečnostní
        obsah. Právní revize tohoto zpracování stále čeká.
      </p>
      <p>
        9.12. <strong>Odeslání záznamů hovorů k vylepšení odpovědí:</strong> záznamy tréninkových a volných hovorů zůstávají jen v zařízení a nikam se samy neposílají. Rodič je může za PINem v sekci Více → Záznamy hovorů po náhledu a s výslovným souhlasem pro jedno odeslání poslat na server poskytovatele, aby šly vylepšit odpovědi dispečera. Před odesláním se záznamy anonymizují: jméno ani ID profilu dítěte se neposílají, přesné časy se zkracují na den a v textech se skrývá jméno, telefon, e-mail a adresa; server anonymizaci zopakuje. Odeslané záznamy vidí jen administrátor, nepoužívají se k jinému účelu ani se nezveřejňují a mažou se nejpozději po 180 dnech. Právním základem je souhlas zákonného zástupce (čl. 6 odst. 1 písm. a) GDPR); bez souhlasu se nic neodešle a odeslání lze pro další záznamy kdykoli neudělit. Právní revize tohoto zpracování stále čeká.
      </p>
      <p>
        9.15. <strong>Oprávnění zařízení (Android aplikace):</strong>{" "}
        Aplikace žádá jen o oprávnění, která konkrétní funkce
        potřebuje (princip minimálních oprávnění), a vždy až po
        zapnutí rodičem/uživatelem v nastavení Oprávnění zařízení.
        Poloha je výchozí vypnutá a zjišťuje se jen jednorázově na
        výslovné vyžádání pro tahák a učení polohy; Aplikace polohu
        nikdy nesleduje průběžně ani na pozadí, souřadnice zůstávají
        jen v zařízení, na server se neposílají a nesynchronizují se.
        Notifikace slouží jen jako připomínky tréninku a oznámení
        o aktualizaci po souhlasu. Data jsou v aplikačním úložišti
        zařízení; export si uživatel ukládá do Stažených nebo si
        v systémovém dialogu volí místo a název souboru, import
        vybírá systémovým výběrem souboru — Aplikace nemá oprávnění
        číst ostatní soubory v zařízení. V Android aplikaci žádná
        funkce mikrofon ani kameru nepoužívá, proto k nim Aplikace
        oprávnění nemá. Instalace aktualizací probíhá jen z vlastního
        serveru poskytovatele po ověření otisku souboru a potvrzení
        v systémovém instalátoru. Oprávnění lze kdykoli odebrat
        v nastavení systému; Aplikace bez nich dál funguje. Právní
        revize tohoto znění stále čeká.
      </p>
    </>
  );
}
function TermsAi() {
  return (
    <>
    <h3 id="bod-8">8. AI dispečer (Groq, Cloudflare a další, serverová cesta)</h3>
      <p>
        8.1. Volitelná funkce AI dispečera využívá službu některého
        z poskytovatelů z tabulky v bodě 8.7 (free tier). Zapnutí AI
        dispečera je dobrovolné a ve výchozím stavu vypnuté. Výchozí
        poskytovatelé zdarma jsou jen Groq a Cloudflare — oba
        netrénují na datech z hovoru. Ostatní poskytovatele zapíná
        rodič sám, svým klíčem. Poskytovatele si vybírá rodič
        v nastavení.
      </p>
      <p>
        8.2. Klíč pro přístup ke službě (API klíč) získává a vkládá
        rodič sám, klíč zůstává pouze v jeho zařízení a poskytovateli se
        neodesílá. Rodič odpovídá za to, že klíč získal a používá v souladu
        s podmínkami daného poskytovatele. U Groq ani OpenRouter neexistuje
        přihlášení přes účet (OAuth) — jen API klíč. Cloudflare místo
        jednoho klíče potřebuje ID účtu a API token. U OVHcloud klíč
        není potřeba vůbec (anonymní přístup). Vlastní endpoint
        (libovolný OpenAI-kompatibilní) zadává rodič sám: adresu,
        klíč a model.
      </p>
      <p>
        8.3. Před odesláním do služby se z hovoru automaticky
        odstraňují osobní údaje dítěte (jméno, telefon, e-mail) a nahrazují
        se zástupnými značkami. Tísňová čísla se neodstraňují.{" "}
        <strong>
          Adresa dítěte z krizové karty může být službě předána
        </strong>
        , a to pouze pokud rodič AI dispečera zapne — aby dispečer mohl
        trénink vést věrněji a kvalitněji (například aby dokázal navést
        dítě, jak adresu správně říct). Rodič může AI dispečera kdykoli
        vypnout nebo adresu z krizové karty smazat; bez zapnutého AI
        dispečera se adresa nikam neodesílá. Část hovoru včetně případně
        předané adresy může být zpracována poskytovatelem AI služby podle
        jeho vlastních podmínek a zásad ochrany soukromí — poskytovatel za
        zpracování poskytovatelem AI služby neodpovídá.
      </p>
      <p>
        8.4. Výstupy AI dispečera jsou generované strojově, mohou být
        nepřesné nebo neúplné a <strong>nejsou odborným doporučením</strong>.
        Rozhodující je vždy protokol Aplikace a pokyny skutečného
        dispečera. Při selhání, chybě nebo limitu služby Aplikace
        tiše přepne na předpřipraveného dispečera.
      </p>
      <p>
        8.5. <strong>Volný hovor s AI dispečerem:</strong> vedle
        scénářového tréninku Aplikace nabízí i volný hovor, ve kterém si
        dítě s AI dispečerem povídá volně, bez scénáře a bez hodnocení
        hvězdičkami. Volný hovor je v této verzi dočasně vypnutý
        pro všechny. Když bude znovu povolený, bude dostupný jen když rodič AI dispečera
        zapne a vloží klíč (nebo zapne serverovou cestu s účtem a souhlasem).
        Platí pro něj totéž co pro AI dispečera
        podle bodů 8.1–8.4: jde jen o trénink, AI může chybovat, její
        výstupy nejsou odborným doporučením a nikdy netvrdí, že pomoc
        je na cestě.
      </p>
      <p>
        8.6. <strong>Serverová cesta:</strong> hovor může jít přes server
        poskytovatele místo přímo z telefonu. Server pak volá
        poskytovatele (primárně Groq nebo Cloudflare — netrénují;
        Gemini, NVIDIA nebo OpenRouter jen se souhlasem rodiče a
        s varováním, protože můžou trénovat na datech z hovoru, nebo
        to není ověřené) svým serverovým klíčem. Serverová cesta
        vyžaduje účet rodiče s ověřeným e-mailem a souhlas zákonného
        zástupce; bez nich neběží. Server hovor znovu zrediguje
        (včetně adresy z krizové karty, která se na serverové cestě AI
        nepředává) a zkontroluje odpověď, než ji vrátí. Připojení
        ChatGPT účtu zatím není dostupné — čeká na zpřístupnění od
        OpenAI, tlačítko v Aplikaci je zakázané a žádný ChatGPT účet
        se nepřipojuje. Claude přes účet nejde — jen přes API klíč, který tato
        verze nepřidává.
      </p>
      <p>
        8.7. <strong>Tabulka všech použitých modelů:</strong> Aplikace
        veřejně přiznává všechny poskytovatele a modely, které AI
        dispečer může použít, a u každého uvádí, zda trénuje na
        datech z hovoru, k čemu slouží a jaké má limity zdarma.
        Údaje platí k 10. prosinci 2026; poskytovatelé je můžou měnit.
        Stejná tabulka je i v nastavení AI a v nápovědě.
      </p>
      <AiProviderTable />
      <p>
        8.8. <strong>Některé modely můžou číst data z hovoru</strong> —
        tedy texty, které dítě při tréninku řekne nebo napíše
        (po redakci podle bodu 8.3), může poskytovatel použít
        ke zlepšování svých modelů. Jejich užití je na zvážení
        rodiče: výchozí Groq a Cloudflare netrénují, ostatní
        poskytovatele zapínejte jen když s jejich zacházením
        s daty souhlasíte. Tam, kde trénování není ověřené,
        berte to, jako by trénovat mohli. OpenAI, Claude, Grok,
        DeepSeek a Mistral nemají free tier — přes vlastní endpoint
        je můžete použít jen s vlastním placeným klíčem; Aplikace
        je nikdy neoznačuje za zdarma.
      </p>
    </>
  );
}
function TermsLiability() {
  return (
    <>
    <h3 id="bod-4">4. Zdravotnický obsah — zatím bez odborné revize</h3>
      <p>
        4.1. Zdravotnický obsah Aplikace je rozsáhlejší, než jen
        původních pět témat: Aplikace obsahuje 13 zdravotnických scénářů
        — zápach plynu, bezvědomí, krvácení, popáleniny, úrazy, dušení,
        topení, alergickou reakci, zlomeninu / pád z výšky, epileptický
        záchvat, otravu, kousnutí zvířetem a pořezání — dále 48
        zdravotnických tipů a další kroky a výukové materiály, které
        čekají na odborné schválení (včetně požárního obsahu, například
        požáru a zápachu plynu). Celý tento obsah zatím <strong>nebyl
        odborně revidován</strong> a <strong>není návodem k poskytování
        první pomoci</strong> ani zdravotnickým doporučením.
      </p>
      <p>
        4.2. Tyto scénáře, tipy a kroky slouží výhradně jako nácvik
        toho, jak zavolat pomoc. Informace o tom, že obsah čeká na
        odborné schválení, je určená rodičům — je v nápovědě a nastavení
        Aplikace a na Webu; dítěti se při tréninku žádný odznak revize
        nezobrazuje. Obsah se nesmí prezentovat jako odborně schválený.
        Po odborné revizi bude označení aktualizováno.
      </p>
      <p>
        4.3. Postupujte vždy podle pokynů skutečného dispečera tísňové linky
        a podle platných zásad první pomoci. V případě pochybností volejte
        112.
      </p>
    <h3 id="bod-7">7. Odpovědnost poskytovatele a její omezení</h3>
      <p>
        7.1. Aplikace a Web jsou poskytovány ve stavu „jak stojí&quot; (as
        is), bez záruky jakéhokoli druhu, výslovné ani konkludentní, včetně
        záruky vhodnosti pro konkrétní účel nebo neporušování práv třetích
        osob.
      </p>
      <p>
        7.2. Poskytovatel <strong>nenese odpovědnost za škody</strong>{" "}
        vzniklé používáním nebo nemožností používání Aplikace či Webu, za
        nesprávné použití informací v nich uvedených, za rozhodnutí učiněná
        na základě obsahu Aplikace, ani za to, že dítě v reálné situaci
        nezavolá pomoc správně, včas nebo vůbec. To platí v nejširším
        rozsahu, který připouští zákon.
      </p>
      <p>
        7.3. Omezení odpovědnosti podle bodu 7.2 se <strong>nevztahuje na
        škodu způsobenou úmyslně nebo hrubou nedbalostí</strong> a na
        případy, kdy vyloučení nebo omezení odpovědnosti zakazuje zákon —
        zejména § 2898 zákona č. 89/2012 Sb., občanský zákoník.
        Odpovědnost za škodu způsobenou vadou výrobku se řídí zákonem
        č. 59/1998 Sb., o odpovědnosti za škodu způsobenou vadou výrobku,
        a dalšími kogentními ustanoveními právních předpisů.
      </p>
      <p>
        7.4. Poskytovatel neodpovídá za obsah a dostupnost služeb třetích
        stran, na které Aplikace nebo Web odkazují nebo které Aplikace
        volitelně využívá (například Google Gemini, obchody s aplikacemi,
        hosting). Za jejich služby odpovídají jejich provozovatelé podle
        vlastních podmínek.
      </p>
      <p>
        7.5. Poskytovatel neodpovídá za škodu vzniklou tím, že uživatel zadal
        do Aplikace nesprávné údaje (například špatnou adresu do krizové
        karty) nebo že se spolehl na zastaralou verzi Aplikace.
      </p>
    <h3 id="bod-14">14. Rozhodné právo, řešení sporů</h3>
      <p>
        14.1. Tyto Podmínky a vztahy z nich vyplývající se řídí{" "}
        <strong>právem České republiky</strong>, zejména zákonem
        č. 89/2012 Sb., občanský zákoník, zákonem č. 634/1992 Sb.,
        o ochraně spotřebitele, a předpisy Evropské unie.
      </p>
      <p>
        14.2. Spory budou řešeny před soudy České republiky. Protože
        poskytovatel není podnikatel a služba je poskytována zdarma jako
        nekomerční projekt, <strong>nevzniká mezi poskytovatelem
        a uživatelem spotřebitelský vztah</strong> ve smyslu zákona
        č. 634/1992 Sb., o ochraně spotřebitele, a mimosoudní řešení
        spotřebitelských sporů u České obchodní inspekce ani platforma ODR
        Evropské komise se na tento vztah nevztahují. Pokud by poskytovatel
        v budoucnu začal jednat jako podnikatel, budou Podmínky upraveny
        a uživatel o tom bude informován podle oddílu 13.
      </p>
      <p>
        14.3. Tímto nejsou dotčena práva uživatele, která mu přiznávají
        kogentní ustanovení právních předpisů.
      </p>
    </>
  );
}

function TermsCategory({ title, points, onBack, children }: {
  title: string;
  /** Rozcestník bodů kategorie (UX 1.18.23) — skok na nadpis bodu. */
  points: { num: number; label: string }[];
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <div className="row" style={{ flexWrap: "wrap", marginTop: 0, marginBottom: 8 }}>
        {points.map((point) => (
          <button
            key={point.num}
            type="button"
            className="btn ghost small"
            style={{ marginTop: 0 }}
            onClick={() =>
              document
                .getElementById(`bod-${point.num}`)
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            {point.num}. {point.label}
          </button>
        ))}
      </div>
      {children}
      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--bottom-nav-clearance, 78px) + 8px)",
          zIndex: 20,
          marginTop: 16,
          padding: "8px 0",
          background: "var(--surface)",
        }}
      >
        <button className="btn ghost" style={{ marginTop: 0 }} onClick={onBack}>
          ← Zpět na Podmínky užití
        </button>
      </div>
    </div>
  );
}

/**
 * Podmínky užití — rozcestník s kategoriemi (1.18.6).
 * Jedna obrazovka = jedno téma: hub s menu (O aplikaci /
 * Používání / Soukromí a data / AI dispečer / Odpovědnost
 * a právo), každá kategorie otevře jen své číslované body.
 * Znění textů se nemění — jen členění a formátování; čísla
 * bodů zůstávají, takže křížové odkazy („viz oddíl 5") platí dál.
 */
export default function TermsScreen({ onBack, language }: Props) {
  const [category, setCategory] = useState<TermsCategoryId | null>(null);
  const backToHub = () => setCategory(null);

  if (category === "about") return <TermsCategory title="O aplikaci" points={[{ num: 1, label: "Úvod" }, { num: 2, label: "Poskytovatel" }, { num: 12, label: "Autorská práva" }, { num: 13, label: "Změny" }, { num: 15, label: "Závěr" }]} onBack={backToHub}><TermsAbout /></TermsCategory>;
  if (category === "usage") return <TermsCategory title="Používání" points={[{ num: 3, label: "Jen trénink" }, { num: 5, label: "Děti a dohled" }, { num: 6, label: "Práva a povinnosti" }, { num: 10, label: "Podněty" }, { num: 11, label: "Dostupnost" }]} onBack={backToHub}><TermsUsage /></TermsCategory>;
  if (category === "privacy") return <TermsCategory title="Soukromí a data" points={[{ num: 9, label: "Ochrana osobních údajů" }]} onBack={backToHub}><TermsPrivacy /></TermsCategory>;
  if (category === "ai") return <TermsCategory title="AI dispečer" points={[{ num: 8, label: "AI dispečer" }]} onBack={backToHub}><TermsAi /></TermsCategory>;
  if (category === "liability") return <TermsCategory title="Odpovědnost a právo" points={[{ num: 4, label: "Zdravotnický obsah" }, { num: 7, label: "Odpovědnost" }, { num: 14, label: "Právo a spory" }]} onBack={backToHub}><TermsLiability /></TermsCategory>;

  return (
    <div className="card">
      <h2>Podmínky užití — Bezpečně se Samem</h2>
      <p className="sub">
        Přečtěte si prosím celé podmínky, než aplikaci pustíte dítěti.
        Používáním aplikace nebo webu s nimi souhlasíte. Poslední
        aktualizace: 13. prosince 2026, verze {APP_VERSION_LABEL}.
      </p>
      <p className="hint-text">
        <strong>Stav tohoto textu:</strong> tyto Podmínky zatím
        <strong>neprošly odbornou právní revizí a nejsou právně
        schválené</strong> — čekají na kontrolu advokátem a na doplnění
        korespondenční adresy poskytovatele (viz bod 2.2). Text
        nenahrazuje právní poradenství.
      </p>
      {language === "sk" && (
        <p className="hint-text" data-no-translate>
          Slovenské znenie týchto podmienok čaká na právnu kontrolu.
          Do jej dokončenia je záväzné české znenie; slovenský preklad
          slúži len na uľahčenie porozumenia.
        </p>
      )}
      <p className="hint-text">
        Podmínky jsou rozdělené do pěti kategorií — otevřete jen tu,
        kterou potřebujete. Číslování bodů zůstává stejné jako dřív.
      </p>
      <button type="button" className="menu-row" onClick={() => setCategory("about")}>
        <span className="menu-text">
          O aplikaci
          <small className="menu-sub">Body 1, 2, 12, 13 a 15 — Co služba je, kdo ji poskytuje, autorská práva, změny a závěr</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setCategory("usage")}>
        <span className="menu-text">
          Používání
          <small className="menu-sub">Body 3, 5, 6, 10 a 11 — Jen trénink, děti a dohled rodiče, práva a povinnosti, podněty, dostupnost</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setCategory("privacy")}>
        <span className="menu-text">
          Soukromí a data
          <small className="menu-sub">Bod 9 — Jak se chrání osobní údaje, účet, statistiky, práva podle GDPR</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setCategory("ai")}>
        <span className="menu-text">
          AI dispečer
          <small className="menu-sub">Bod 8 — Jak funguje AI dispečer, co se posílá, serverová cesta, tabulka modelů</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <button type="button" className="menu-row" onClick={() => setCategory("liability")}>
        <span className="menu-text">
          Odpovědnost a právo
          <small className="menu-sub">Body 4, 7 a 14 — Zdravotnický obsah bez revize, omezení odpovědnosti, právo a spory</small>
        </span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
      <div
        style={{
          position: "sticky",
          bottom: "calc(var(--bottom-nav-clearance, 78px) + 8px)",
          zIndex: 20,
          marginTop: 16,
          padding: "8px 0",
          background: "var(--surface)",
        }}
      >
        <button className="btn ghost" style={{ marginTop: 0 }} onClick={onBack}>
          ← Zpět
        </button>
      </div>
    </div>
  );
}
