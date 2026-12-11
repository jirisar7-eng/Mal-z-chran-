/**
 * Podmínky užití (1.18.0, upraveno z 1.17.0) — jen ke čtení.
 *
 * Textově podle prezentačního webu (podminky.html): poskytovatel
 * Jiří Šár, fyzická osoba, nepodnikatel, bez IČO; jen trénink,
 * nikdy skutečné volání; zdravotnický obsah bez odborné revize;
 * AI dispečer (8.3 — adresa smí k AI jen při zapnutém AI,
 * 8.6 — serverová cesta s účtem a souhlasem, 8.7 — tabulka
 * všech použitých modelů s trénováním), GDPR (9.2 —
 * registrace dobrovolná, reset hesla e-mailem zatím neběží,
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
    <h3>1. Úvodní ustanovení</h3>
      <p>
        1.1. Tyto podmínky užití (dále jen „Podmínky&quot;) upravují používání
        aplikace Bezpečně se Samem — webové verze, verze PWA i aplikace pro
        Android (dále společně jen „Aplikace&quot;) a webové prezentace na
        adrese zachranar.tatovacesta.cz (dále jen „Web&quot;).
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
    <h3>2. Identifikace poskytovatele</h3>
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
        jirisar7-eng/Mal-z-chran- na GitHubu.
      </p>
    <h3>12. Duševní vlastnictví</h3>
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
    <h3>13. Změny Podmínek</h3>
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
    <h3>15. Závěrečná ustanovení</h3>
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
    <h3>3. Povaha služby — jen trénink, nikdy skutečné volání</h3>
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
    <h3>5. Uživatelé a děti, dohled rodiče</h3>
      <p>
        5.1. Aplikace je určena dětem přibližně 6–12 let, především dětem
        s poruchou autistického spektra a ADHD, a jejich rodičům. Používat
        ji mohou i dospělí (režim pro dospělé v nastavení profilu).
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
        zástupce. Aplikace přitom nevyžaduje registraci ani účet a bez
        souhlasu zákonného zástupce neukládá osobní údaje dětí na server
        (viz oddíl 9).
      </p>
    <h3>6. Práva a povinnosti uživatele</h3>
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
    <h3>10. Podněty od uživatelů a jejich moderování</h3>
      <p>
        10.1. Jen když uživatel při odeslání podnětu udělí souhlas se
        zveřejněním, uděluje poskytovateli bezúplatnou nevýhradní
        licenci podnět zveřejnit na Webu a v Aplikaci, a to až po jeho
        schválení poskytovatelem. Bez souhlasu se podnět nikdy
        nezveřejňuje a zůstává soukromý.
      </p>
      <p>
        10.2. Poskytovatel podněty před zveřejněním schvaluje. Neschválené
        podněty se nezveřejňují. Poskytovatel může podnět upravit (například
        odstranit osobní údaje) nebo odmítnout bez udání důvodu.
      </p>
      <p>
        10.3. Moderování obsahu od uživatelů se řídí nařízením Evropského
        parlamentu a Rady (EU) 2022/2065 (akt o digitálních službách, DSA).
        Proti rozhodnutí o nezveřejnění nebo odstranění obsahu se lze
        odvolat kontaktem podle oddílu 2.
      </p>
    <h3>11. Dostupnost, změny a ukončení služby</h3>
      <p>
        11.1. Poskytovatel usiluje o to, aby Aplikace a Web byly dostupné,
        ale <strong>nezaručuje nepřetržitou ani bezchybnou dostupnost</strong>.
        Může provádět údržbu, aktualizace a změny funkcí, a to i bez
        předchozího upozornění.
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
    <h3>9. Ochrana osobních údajů (GDPR)</h3>
      <p>
        9.1. Správcem osobních údajů je poskytovatel podle oddílu 2.
        Zpracování osobních údajů se řídí nařízením Evropského parlamentu
        a Rady (EU) 2016/679 (obecné nařízení o ochraně osobních údajů,
        GDPR) a zákonem č. 110/2019 Sb., o zpracování osobních údajů.
      </p>
      <p>
        9.2. Aplikace <strong>nevyžaduje registraci ani účet</strong> —
        registrace je dobrovolná. Pokrok,
        nastavení, profily dětí, krizová karta a adresa zůstávají{" "}
        <strong>pouze v zařízení uživatele</strong> a na server poskytovatele
        se neodesílají — s výjimkami podle bodu 8.3 (adresa službě AI
        při zapnutém AI dispečerovi), bodu 8.6 (serverová cesta s účtem
        a souhlasem) a bodu 9.8 (ukládání na server
        se souhlasem uživatele). Účet zakládá jen rodič (dospělý),
        e-mail + heslo; děti zůstávají profily pod rodičovským účtem,
        žádný dětský login neexistuje. Heslo se ukládá jen jako otisk
        (hash), nikdy jako text. <strong>Reset hesla e-mailem zatím
        neběží</strong> — není nastavené odesílání e-mailů; požadavek
        na reset se jen uloží a odkaz přijde, až bude odesílání
        nastavené. Účet včetně všech dat lze kdykoli smazat ze serveru
        v nastavení AI dispečera.
      </p>
      <p>
        9.3. <strong>Anonymní statistiky:</strong> Aplikace může odesílat na
        server poskytovatele pouze anonymní souhrnné údaje (například počet
        spuštěných a dokončených tréninků podle situace a počet stažení
        APK). Tyto údaje neobsahují jména, adresy, telefonní čísla,
        e-mailové adresy ani jiné údaje, podle kterých by šlo uživatele
        nebo dítě identifikovat. Odesílání je výchozí vypnuté — zapnout
        ho může jen rodič v nastavení (Soukromí a data); po vypnutí se
        neodešle nic, ani dříve uložené události. Události se na serveru
        uchovávají nejvýš 2 roky. Právním základem je souhlas uživatele
        (čl. 6 odst. 1 písm. a) GDPR), který lze kdykoli odvolat
        vypnutím v nastavení. Bez dostupného serveru
        statistiky zůstávají jen v zařízení.
      </p>
      <p>
        9.4. <strong>Podněty od rodičů:</strong> text podnětu a nepovinný
        kontakt na rodiče se odesílají na server poskytovatele pouze tehdy,
        když je rodič sám odešle, a pouze za účelem vyřízení podnětu.
        Kontaktní údaj se nikdy nezveřejňuje. Podnět se veřejně zobrazí
        jen se souhlasem rodiče se zveřejněním a až po schválení
        poskytovatelem; bez souhlasu zůstává soukromý. Právním základem je souhlas uživatele
        (čl. 6 odst. 1 písm. a) GDPR), který lze kdykoli odvolat.
      </p>
      <p>
        9.5. Web ani Aplikace <strong>nepoužívají soubory cookies třetích
        stran ani sledovací nástroje</strong> (žádná reklama, žádná
        analytika třetích stran). Technické uložení nastavení v zařízení
        (localStorage, SharedPreferences) je nutné pro fungování Aplikace.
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
        9.7. Osobní údaje se uchovávají jen po dobu nezbytnou k účelu, ke
        kterému byly poskytnuty: podnět do jeho vyřízení a případného
        zveřejnění (schválený podnět nejvýš 1 rok, zamítnutý se maže do 30
        dnů, kontakt se po vyřízení smaže); anonymní statistiky nejvýš
        2 roky. Po uplynutí této doby jsou údaje vymazány.
      </p>
      <p>
        9.8. <strong>Ukládání na server se souhlasem:</strong> se souhlasem
        uživatele — u dítěte se souhlasem zákonného zástupce — se údaje
        Aplikace (profily dětí, pokrok, nastavení, krizová karta včetně
        adresy) mohou ukládat také do databáze poskytovatele na jeho
        serveru, aby Aplikace fungovala stejně na všech zařízeních
        uživatele jako jedna platforma. Bez souhlasu zůstávají údaje pouze
        v zařízení. Souhlas lze kdykoli odvolat; po odvolání poskytovatel
        údaje ze serveru vymaže. Právním základem je souhlas uživatele
        (čl. 6 odst. 1 písm. a) GDPR).
      </p>
      <p>
        9.9. <strong>Kontaktní formulář:</strong> přes obrazovku „Kontakt“
        v menu Více může rodič poslat poskytovateli soukromou zprávu —
        nahlášení chyby, dotaz nebo nápad na zlepšení. Ukládá se jméno
        (nepovinné), e-mailová adresa (povinná, jinak nejde odpovědět),
        kategorie a text zprávy, a to jen za účelem vyřízení zprávy
        a odpovědi na ni. Zpráva se nikde nezveřejňuje. E-mailová adresa
        se po vyřízení zprávy ze serveru smaže, text zprávy zůstává
        u poskytovatele pro evidenci. Právním základem je souhlas
        uživatele (čl. 6 odst. 1 písm. a) GDPR), který lze kdykoli
        odvolat.
      </p>
    </>
  );
}
function TermsAi() {
  return (
    <>
    <h3>8. AI dispečer (Groq, Cloudflare a další, serverová cesta)</h3>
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
        hvězdičkami. Volný hovor je dostupný jen když rodič AI dispečera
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
        to není ověřené) svým serverovým klíčem, nebo přes připojený
        ChatGPT účet rodiče (jen Plus/Pro, jen Responses API).
        Serverová cesta vyžaduje účet rodiče a souhlas zákonného
        zástupce; bez nich neběží. Server hovor znovu zrediguje
        a zkontroluje odpověď, než ji vrátí. Připojení ChatGPT účtu je
        hostovaná cesta v limited trial u OpenAI a může vyžadovat schválení
        OpenAI. Claude přes účet nejde — jen přes API klíč, který tato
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
    <h3>4. Zdravotnický obsah — zatím bez odborné revize</h3>
      <p>
        4.1. Zdravotnické scénáře a tipy v Aplikaci — zápach plynu,
        bezvědomí, krvácení, popáleniny a úrazy — zatím <strong>nebyly
        odborně revidovány</strong> a <strong>nejsou návodem k poskytování
        první pomoci</strong> ani zdravotnickým doporučením.
      </p>
      <p>
        4.2. Tyto scénáře a tipy slouží výhradně jako nácvik toho, jak
        zavolat pomoc. V Aplikaci jsou viditelně označené „Čeká na odborné
        schválení&quot;. Po odborné revizi bude označení aktualizováno.
      </p>
      <p>
        4.3. Postupujte vždy podle pokynů skutečného dispečera tísňové linky
        a podle platných zásad první pomoci. V případě pochybností volejte
        112.
      </p>
    <h3>7. Odpovědnost poskytovatele a její omezení</h3>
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
    <h3>14. Rozhodné právo, řešení sporů</h3>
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

function TermsCategory({ title, onBack, children }: {
  title: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <div className="card">
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na Podmínky užití
      </button>
      <h2>{title}</h2>
      {children}
      <button className="btn ghost" onClick={onBack}>
        ← Zpět na Podmínky užití
      </button>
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

  if (category === "about") return <TermsCategory title="O aplikaci" onBack={backToHub}><TermsAbout /></TermsCategory>;
  if (category === "usage") return <TermsCategory title="Používání" onBack={backToHub}><TermsUsage /></TermsCategory>;
  if (category === "privacy") return <TermsCategory title="Soukromí a data" onBack={backToHub}><TermsPrivacy /></TermsCategory>;
  if (category === "ai") return <TermsCategory title="AI dispečer" onBack={backToHub}><TermsAi /></TermsCategory>;
  if (category === "liability") return <TermsCategory title="Odpovědnost a právo" onBack={backToHub}><TermsLiability /></TermsCategory>;

  return (
    <div className="card">
      <button className="btn ghost" onClick={onBack}>
        ← Zpět
      </button>
      <h2>Podmínky užití — Bezpečně se Samem</h2>
      <p className="sub">
        Přečtěte si prosím celé podmínky, než aplikaci pustíte dítěti. Jsou
        napsané srozumitelně, ale podrobně, jak to vyžadují právní předpisy
        České republiky a Evropské unie. Používáním aplikace nebo webu
        s nimi souhlasíte.
      </p>
      <p>Poslední aktualizace: 11. prosince 2026. Verze aplikace: {APP_VERSION_LABEL}.</p>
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
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setCategory("about")}>
        <b>O aplikaci</b>
        <br />
        <span className="sub">Body 1, 2, 12, 13 a 15 — Co služba je, kdo ji poskytuje, autorská práva, změny a závěr</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setCategory("usage")}>
        <b>Používání</b>
        <br />
        <span className="sub">Body 3, 5, 6, 10 a 11 — Jen trénink, děti a dohled rodiče, práva a povinnosti, podněty, dostupnost</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setCategory("privacy")}>
        <b>Soukromí a data</b>
        <br />
        <span className="sub">Bod 9 — Jak se chrání osobní údaje, účet, statistiky, práva podle GDPR</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setCategory("ai")}>
        <b>AI dispečer</b>
        <br />
        <span className="sub">Bod 8 — Jak funguje AI dispečer, co se posílá, serverová cesta, tabulka modelů</span>
      </button>
      <button type="button" className="btn ghost" style={{ textAlign: "left" }} onClick={() => setCategory("liability")}>
        <b>Odpovědnost a právo</b>
        <br />
        <span className="sub">Body 4, 7 a 14 — Zdravotnický obsah bez revize, omezení odpovědnosti, právo a spory</span>
      </button>

    </div>
  );
}
