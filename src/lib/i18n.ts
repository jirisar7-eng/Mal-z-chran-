/**
 * Slovenština (1.18.7) — překladová vrstva cs → sk.
 *
 * Architektura: zdrojové texty aplikace zůstávají česky (jedna
 * platforma, jeden zdroj pravdy pro obsah scénářů, výuky, nápovědy
 * i podmínek). Při zvolené slovenštině se text překládá touto
 * vrstvou: nejdřív přesný slovník celých frází (PHRASES), pak
 * slovník slov (WORDS) a nakonec pravidelné hláskové rozdíly
 * češtiny a slovenštiny (ř→r, ě→e, ů→ú, ou→ú ve vybraných
 * koncovkách…). Překládají se zobrazené texty (DOM), texty pro
 * předčítání, systémový prompt AI dispečera i databáze otázek —
 * všude stejnou funkcí `translateSk`, takže parita cs/sk je
 * testovatelná nad daty (tests/i18n187.test.ts).
 *
 * Čísla 112/150/155/158 (i 116 111) se nikdy nemění.
 * Uživatelské vstupy (jméno, adresa, vlastní situace) se nepřekládají:
 * DOM vrstva přeskakuje prvky s `data-no-translate` a hodnoty polí.
 *
 * POZOR: překlad je strojový (slovník + pravidla) a čeká na kontrolu
 * rodilým mluvčím — v podmínkách je to slovensky výslovně uvedeno.
 */

import type { AppLanguage } from "../types";

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  cs: "Čeština",
  sk: "Slovenčina",
};

/** BCP-47 značka jazyka pro TTS/STT. */
export function speechLang(language: AppLanguage | undefined): string {
  return language === "sk" ? "sk-SK" : "cs-CZ";
}

/** Přesné fráze — klíčové texty UI a bezpečnosti (přednost před slovy). */
export const PHRASES_SK: Record<string, string> = {
  "Bezpečně se Samem": "Bezpečne so Samom",
  "Vyber, co se stalo:": "Vyber, čo sa stalo:",
  "Více témat scénářů": "Viac tém scenárov",
  "Méně témat": "Menej tém",
  "Náhodná situace": "Náhodná situácia",
  "Další trénink:": "Ďalší tréning:",
  "Nebo si povídej volně:": "Alebo sa rozprávaj voľne:",
  "Volný hovor s AI dispečerem": "Voľný hovor s AI dispečerom",
  "Zapnout AI dispečera": "Zapnúť AI dispečera",
  "✕ Ukončit trénink": "✕ Ukončiť tréning",
  "Ukončit trénink": "Ukončiť tréning",
  "TRÉNINK · NENÍ TO SKUTEČNÉ VOLÁNÍ": "TRÉNING · NIE JE TO SKUTOČNÉ VOLANIE",
  "Tohle je jen trénink a hra. Nikdy se odsud doopravdy nikam nedovoláš. Když se něco stane doopravdy, volej":
    "Toto je len tréning a hra. Nikdy sa odtiaľto naozaj nikam nedovoláš. Keď sa niečo stane naozaj, volaj",
  "tísňová linka": "tiesňová linka",
  "Tísňová linka": "Tiesňová linka",
  "záchranka": "záchranka",
  "hasiči": "hasiči",
  "policie": "polícia",
  "Kdy volat které číslo": "Kedy volať ktoré číslo",
  // Písničky se Samem (1.18.8) — strojový překlad jako zbytek slovníku.
  "Písničky se Samem": "Pesničky so Samom",
  "Vývoj APK je dočasně pozastavený, webová verze a PWA fungují a vyvíjejí se dál.":
    "Vývoj APK je dočasne pozastavený, webová verzia a PWA fungujú a vyvíjajú sa ďalej.",
  "Poslechni si písničky o důležitých číslech": "Vypočuj si pesničky o dôležitých číslach",
  "Poslechni si písničky o číslech, která pomáhají.": "Vypočuj si pesničky o číslach, ktoré pomáhajú.",
  "Hymna s čísly 150, 155, 158 a 112 a klidná písnička": "Hymna s číslami 150, 155, 158 a 112 a pokojná pesnička",
  "Hymna — Neboj, víš co dělat (verze 1)": "Hymna — Neboj sa, vieš, čo robiť (verzia 1)",
  "Hymna — Neboj, víš co dělat (verze 2)": "Hymna — Neboj sa, vieš, čo robiť (verzia 2)",
  "Hymna — Neboj, víš co dělat (verze 3)": "Hymna — Neboj sa, vieš, čo robiť (verzia 3)",
  "Hymna — Neboj, víš co dělat (verze 4)": "Hymna — Neboj sa, vieš, čo robiť (verzia 4)",
  "Jsme tu s tebou (verze 1)": "Sme tu s tebou (verzia 1)",
  "Jsme tu s tebou (verze 2)": "Sme tu s tebou (verzia 2)",
  "Znělka — Jsme připraveni": "Znelka — Sme pripravení",
  "Se zpěvem": "So spevom",
  "Bez zpěvu": "Bez spevu",
  "Pochod záchranářů (bez zpěvu, verze 1)": "Pochod záchranárov (bez spevu, verzia 1)",
  "Pochod záchranářů (bez zpěvu, verze 2)": "Pochod záchranárov (bez spevu, verzia 2)",
  "Klidné místo ke snění (bez zpěvu, verze 1)": "Pokojné miesto na snívanie (bez spevu, verzia 1)",
  "Klidné místo ke snění (bez zpěvu, verze 2)": "Pokojné miesto na snívanie (bez spevu, verzia 2)",
  "Klidné místo ke snění (bez zpěvu)": "Pokojné miesto na snívanie (bez spevu)",
  "Pochod záchranářů (bez zpěvu)": "Pochod záchranárov (bez spevu)",
  "Text písně": "Text pesničky",
  "Návrh textu — v jednotlivých verzích nahrávky se může mírně lišit.":
    "Návrh textu — v jednotlivých verziách nahrávky sa môže mierne líšiť.",
  "Instrumentální skladba bez zpěvu.": "Inštrumentálna skladba bez spevu.",
  "Hlavní písnička programu. Zpívá se v ní, kdy volat hasiče, záchranku, policii a kdy číslo 112.":
    "Hlavná pesnička programu. Spieva sa v nej, kedy volať hasičov, záchranku, políciu a kedy číslo 112.",
  "Druhá verze hymny s čísly 150, 155, 158 a 112.": "Druhá verzia hymny s číslami 150, 155, 158 a 112.",
  "Delší verze hymny — o odvaze zavolat pomoc a zůstat na lince.":
    "Dlhšia verzia hymny — o odvahe zavolať pomoc a zostať na linke.",
  "Nejdelší verze hymny pro společný poslech a zpívání.":
    "Najdlhšia verzia hymny na spoločné počúvanie a spievanie.",
  "Klidná písnička o tom, že dítě v těžké chvíli není samo a může si říct o pomoc.":
    "Pokojná pesnička o tom, že dieťa v ťažkej chvíli nie je samo a môže si vypýtať pomoc.",
  "Druhá verze klidné písničky, vhodná i jako tichý podkres.":
    "Druhá verzia pokojnej pesničky, vhodná aj ako tichý podkres.",
  "Krátká znělka programu — Samův hudební podpis.": "Krátka znelka programu — Samov hudobný podpis.",
  "Instrumentální pochod bez zpěvu — melodie vhodná jako podkres i k pochodování.":
    "Inštrumentálny pochod bez spevu — melódia vhodná ako podkres aj na pochodovanie.",
  "Druhá verze instrumentálního pochodu bez zpěvu.": "Druhá verzia inštrumentálneho pochodu bez spevu.",
  "Klidná instrumentální skladba bez zpěvu — doporučená jako hudba na pozadí, neruší soustředění.":
    "Pokojná inštrumentálna skladba bez spevu — odporúčaná ako hudba na pozadí, neruší sústredenie.",
  "Druhá verze klidné instrumentální skladby bez zpěvu.":
    "Druhá verzia pokojnej inštrumentálnej skladby bez spevu.",
  "■ Zastavit": "■ Zastaviť",
  // Mini přehrávač (1.18.8).
  "Právě hraje": "Práve hrá",
  "Hudba pozastavená": "Hudba pozastavená",
  "Pozastavit hudbu": "Pozastaviť hudbu",
  "Pokračovat v přehrávání": "Pokračovať v prehrávaní",
  "Zastavit hudbu": "Zastaviť hudbu",
  // Podpora — QR platba a kontrola robota (1.18.8).
  "Naskenuj v bankovní aplikaci a zvol částku.": "Naskenuj v bankovej aplikácii a zvol sumu.",
  "Zobrazit platební údaje": "Zobraziť platobné údaje",
  "Nejsem robot": "Nie som robot",
  "Kolik je": "Koľko je",
  "Potvrdit a zobrazit údaje": "Potvrdiť a zobraziť údaje",
  "Pro ty, kdo QR kód nemůžou naskenovat: textové údaje ukážeme po jednoduché kontrole, aby je nenašly automatické skenery.":
    "Pre tých, ktorí QR kód nemôžu naskenovať: textové údaje ukážeme po jednoduchej kontrole, aby ich nenašli automatické skenery.",
  "To nesedí — zkuste to prosím znovu. Zaškrtněte „Nejsem robot\" a spočítejte příklad.":
    "To nesedí — skúste to prosím znova. Zaškrtnite „Nie som robot\" a vypočítajte príklad.",
  "Stáhnout písničky do aplikace": "Stiahnuť pesničky do aplikácie",
  "✓ Písničky jsou uložené v aplikaci": "✓ Pesničky sú uložené v aplikácii",
  "Po stažení hrají písničky i bez internetu. Stahují se jen na tvoje ťuknutí, ne samy při instalaci.":
    "Po stiahnutí hrajú pesničky aj bez internetu. Sťahujú sa len na tvoje ťuknutie, nie samy pri inštalácii.",
  "uloženo v aplikaci": "uložené v aplikácii",
  "Hudba na pozadí": "Hudba na pozadí",
  "🎵 Hudba na pozadí": "🎵 Hudba na pozadí",
  "Písničky se Samem hrají tiše na běžných obrazovkách. Při hovoru, na číselníku a při předčítání hudba sama ztichne. Klidný režim hudbu vypíná. Výchozí je vypnutá.":
    "Pesničky so Samom hrajú ticho na bežných obrazovkách. Pri hovore, na číselníku a pri predčítaní hudba sama stíchne. Pokojný režim hudbu vypína. Predvolene je vypnutá.",
  "Klidová — Jsme tu s tebou": "Pokojná — Sme tu s tebou",
  "Hlasitost písniček": "Hlasitosť pesničiek",
  "Písničky začínají potichu a hlasitost nabíhá pozvolna. Když chceš hlasitěji, posuň posuvník — hlasitost zařízení funguje jako hlavní regulátor.":
    "Pesničky začínajú potichu a hlasitosť nabieha pozvoľna. Keď chceš hlasnejšie, posuň posuvník — hlasitosť zariadenia funguje ako hlavný regulátor.",
  "Hymna — Neboj, víš co dělat": "Hymna — Neboj sa, vieš, čo robiť",
  "Jak mluvit s Linkou bezpečí": "Ako hovoriť s Linkou bezpečnosti",
  "Linka bezpečí": "Linka bezpečnosti",
  "Rodičovská linka": "Rodičovská linka",
  "Nastavení pro rodiče": "Nastavenia pre rodičov",
  "Vyber téma — každé má vlastní krátkou stránku.": "Vyber tému — každá má vlastnú krátku stránku.",
  "Hlas předčítání": "Hlas predčítania",
  "Jazyk": "Jazyk",
  "Čeština": "Čeština",
  "Slovenština": "Slovenčina",
  "Zvuk a hovor": "Zvuk a hovor",
  "Přečíst": "Prečítať",
  "Odeslat": "Odoslať",
  "← Zpět": "← Späť",
  "Zpět": "Späť",
  "Uložit": "Uložiť",
  "Čeká na odborné schválení": "Čaká na odborné schválenie",
  "Zapomenutý PIN": "Zabudnutý PIN",
  "Poslední APK 1.18.7 ke stažení": "Posledné APK 1.18.7 na stiahnutie",
  "Souhlasím se zveřejněním podnětu (nepovinné)": "Súhlasím so zverejnením podnetu (nepovinné)",
  "Co je Bezpečně se Samem": "Čo je Bezpečne so Samom",
  "Klid a vzhled": "Pokoj a vzhľad",
  "Smazat všechna data v tomto zařízení": "Zmazať všetky dáta v tomto zariadení",
  "Ano, smazat všechna data": "Áno, zmazať všetky dáta",
  "2. Bez účtu: smazání všech dat v tomto zařízení": "2. Bez účtu: zmazanie všetkých dát v tomto zariadení",
  "Dobrý den": "Dobrý deň",
  "Co se stalo?": "Čo sa stalo?",
  "Nevím.": "Neviem.",
  "Nevím": "Neviem",
  "Ano": "Áno",
  "Ne": "Nie",
  "Bojím se": "Bojím sa",
  "Nevím, co říct": "Neviem, čo povedať",
  "Můj tahák": "Môj ťahák",
  "Moje odznaky": "Moje odznaky",
  "Nauč se svou adresu": "Nauč sa svoju adresu",
  "Najdi nebezpečí": "Nájdi nebezpečenstvo",
  "Rozhodovací příběhy": "Rozhodovacie príbehy",
  "Sociální příběhy": "Sociálne príbehy",
  "Podmínky užití": "Podmienky používania",
  "Nápověda": "Pomoc",
  "Verze aplikace": "Verzia aplikácie",
  "Krok": "Krok",
  "nikam nespěcháme": "nikam sa neponáhľame",
  "Odpověz, až budeš připravený. Čas neběží.": "Odpovedz, až budeš pripravený. Čas nebeží.",
  "Nezavěšuj první — čekej, až dispečer řekne, že můžeš.":
    "Nezavesuj prvý — čakaj, až dispečer povie, že môžeš.",
  "Ukončit hovor a zobrazit hodnocení": "Ukončiť hovor a zobraziť hodnotenie",
  "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a.":
    "Zvládol/zvládla si to, pomoc by si úspešne privolal/a.",
  "Tohle byl trénink.": "Toto bol tréning.",
  "Děkuji, adresu mám zapsanou.": "Ďakujem, adresu mám zapísanú.",
  "Kde jste? Řekni mi adresu.": "Kde ste? Povedz mi adresu.",
  "Je u tebe někdo dospělý?": "Je pri tebe niekto dospelý?",
  "Nech telefon zapnutý": "Nechaj telefón zapnutý",
  "dispečer může volat zpátky": "dispečer môže volať späť",
  // 1.18.8: výuková karta a telefonní podoba volného hovoru.
  "Kdy jít do bezpečí": "Kedy ísť do bezpečia",
  "Tréninkový hovor — nikomu se doopravdy nevolá.": "Tréningový hovor — nikomu sa naozaj nevolá.",
  "Tréninkový hovor — nikomu se doopravdy nevolalo.": "Tréningový hovor — nikomu sa naozaj nevolalo.",
  "Psát místo mluvení": "Písať namiesto hovorenia",
  "Stiskni a mluv": "Stlač a hovor",
  "Zavěsit": "Zavesiť",
  "Poslouchám… mluv nahlas.": "Počúvam… hovor nahlas.",
  "Konec hovoru": "Koniec hovoru",
  "Zpátky na trénink": "Späť na tréning",
};

/** Slovník slov cs → sk (malá písmena; velká se odvodí). */
export const WORDS_SK: Record<string, string> = {
  a: "a", aby: "aby", adresa: "adresa",
  adresu: "adresu", adresy: "adresy", ai: "AI",
  ale: "ale", alergická: "alergická", alergie: "alergia",
  ani: "ani", ano: "áno", aplikace: "aplikácia",
  aplikaci: "aplikáciu", aplikace_: "aplikácie", asi: "asi",
  až: "až", bez: "bez", bezpečí: "bezpečí",
  bezpečná: "bezpečná", bezpečné: "bezpečné", bezpečně: "bezpečne",
  bezpečnosti: "bezpečnosti", bezpečnost: "bezpečnosť", bezplatná: "bezplatná",
  bezvědomí: "bezvedomie", během: "počas", bolest: "bolesť",
  bolí: "bolí", bouřka: "búrka", bouřce: "búrke",
  bude: "bude", budeš: "budeš", budou: "budú",
  byl: "bol", byla: "bola", byli: "boli",
  bylo: "bolo", bytě: "byte", být: "byť",
  celý: "celý", celou: "celú", celé: "celé",
  číslo: "číslo", čísla: "čísla", čísle: "čísle",
  číselník: "číselník", cizí: "cudzí", cizího: "cudzieho",
  cizím: "cudzím", cizímu: "cudziemu", co: "čo",
  člověk: "človek", člověka: "človeka", člověku: "človeku",
  člověkem: "človekom", člověk_: "človek", další: "ďalší",
  další_: "ďalšie", dát: "dať", děti: "deti",
  dětem: "deťom", dítě: "dieťa", dítěte: "dieťaťa",
  dítěti: "dieťaťu", děti_: "deti", děkuji: "ďakujem",
  den: "deň", dne: "dňa", dnes: "dnes",
  do: "do", dobře: "dobre", dobrý: "dobrý",
  doma: "doma", domov: "domov", domů: "domov",
  doprava: "doprava", dopravní: "dopravná", dospělý: "dospelý",
  dospělého: "dospelého", dospělému: "dospelému", dospělým: "dospelým",
  dospělí: "dospelí", dveře: "dvere", dveří: "dverí",
  dvě: "dve", dva: "dva", dýchá: "dýcha",
  dýchání: "dýchanie", dusí: "dusí", důvodu: "dôvodu",
  důvod: "dôvod", elektřina: "elektrina", elektřiny: "elektriny",
  funguje: "funguje", hasiči: "hasiči", hasič: "hasič",
  hasičů: "hasičov", hlas: "hlas", hlasu: "hlasu",
  hlasem: "hlasom", hlasové: "hlasové", hlavní: "hlavný",
  hledat: "hľadať", hned: "hneď", hodně: "veľa",
  hovor: "hovor", hovoru: "hovoru", hoří: "horí",
  hra: "hra", hrudník: "hrudník", hvězdičky: "hviezdičky",
  hvězdička: "hviezdička", hvězdičku: "hviezdičku", i: "i",
  ihned: "ihneď", ilustrace: "ilustrácia", informace: "informácie",
  jak: "ako", jako: "ako", jaké: "aké",
  jakou: "akú", jaký: "aký", je: "je",
  jeden: "jeden", jedna: "jedna", jedno: "jedno",
  jeho: "jeho", její: "jej", jejich: "ich",
  jen: "len", ještě: "ešte", jestli: "či",
  jsi: "si", jsem: "som", jsme: "sme",
  jste: "ste", jsou: "sú", jít: "ísť",
  jdi: "choď", jde: "ide", jdu: "idem",
  jmenuje: "volá", jméno: "meno", jména: "mena",
  kam: "kam", kapesník: "vreckovka", každý: "každý",
  každá: "každá", každé: "každé", kde: "kde",
  když: "keď", klidně: "pokojne", klidný: "pokojný",
  klidném: "pokojnom", klidná: "pokojná", klidné: "pokojné",
  klíč: "kľúč", klíče: "kľúča", kolem: "okolo",
  kolik: "koľko", konzultant: "konzultant", konzultantem: "konzultantom",
  kousnutí: "uhryznutie", kousl: "uhryzol", krev: "krv",
  krve: "krvi", krvácí: "krváca", krvácení: "krvácanie",
  který: "ktorý", která: "ktorá", které: "ktoré",
  kterou: "ktorú", kvůli: "kvôli", lék: "liek",
  lékař: "lekár", lékaře: "lekára", lidé: "ľudia",
  lidem: "ľuďom", lidi: "ľudí", linka: "linka",
  linku: "linku", linky: "linky", linkou: "linkou",
  mám: "mám", máš: "máš", má: "má",
  máte: "máte", mají: "majú", město: "mesto",
  města: "mesta", městě: "meste", místo: "miesto",
  místa: "miesta", místě: "mieste", mluví: "hovorí",
  mluvit: "hovoriť", mluv: "hovor", může: "môže",
  můžeš: "môžeš", můžeme: "môžeme", můžete: "môžete",
  můžou: "môžu", může_: "môže", muž: "muž",
  muže: "muža", na: "na", nad: "nad",
  najdi: "nájdi", najít: "nájsť", například: "napríklad",
  nastavení: "nastavenia", nastavení_: "nastavení", nastavený: "nastavený",
  ne: "nie", nebo: "alebo", nech: "nechaj",
  necháš: "necháš", nechceš: "nechceš", nechci: "nechcem",
  něco: "niečo", něcoho: "niečoho", nedýchá: "nedýcha",
  nejdřív: "najprv", někde: "niekde", někdo: "niekto",
  někoho: "niekoho", někomu: "niekomu", někým: "niekým",
  někteří: "niektorí", není: "nie je", nejsou: "nie sú",
  nemůže: "nemôže", nemůžeš: "nemôžeš", nemám: "nemám",
  nemáš: "nemáš", nereaguje: "nereaguje", nesmí: "nesmie",
  nesmíš: "nesmieš", než: "než", nic: "nič",
  nikdo: "nikto", nikam: "nikam", nikdy: "nikdy",
  nízký: "nízky", noha: "noha", nohu: "nohu",
  nohy: "nohy", nové: "nové", nový: "nový",
  nová: "nová", nyní: "teraz", o: "o",
  občas: "občas", obrázek: "obrázok", obrázku: "obrázku",
  od: "od", odpověď: "odpoveď", odpovědi: "odpovede",
  odpovědět: "odpovedať", odpověz: "odpovedz", odkud: "odkiaľ",
  odvoz: "odvoz", odveze: "odvezie", okno: "okno",
  okna: "okna", okolo: "okolo", on: "on",
  ona: "ona", oni: "oni", ony: "ony",
  otrava: "otrava", otravy: "otravy", otevřít: "otvoriť",
  otevři: "otvor", pak: "potom", pamatuj: "pamätaj",
  paní: "pani", pán: "pán", pěkně: "pekne",
  píše: "píše", po: "po", pod: "pod",
  podle: "podľa", pokud: "ak", policie: "polícia",
  policista: "policajt", policistka: "policajtka", pomoci: "pomoci",
  pomoc: "pomoc", pomocí: "pomocou", pomůže: "pomôže",
  popálenina: "popálenina", popsat: "opísať", popiš: "opíš",
  poslechnout: "vypočuť", poslouchej: "počúvaj", poslouchat: "počúvať",
  potom: "potom", povodeň: "povodeň", požár: "požiar",
  požáru: "požiari", práce: "práca", praskla: "praskla",
  právě: "práve", pravidla: "pravidlá", pro: "pre",
  proč: "prečo", protože: "pretože", prosím: "prosím",
  první: "prvý", prvního: "prvého", před: "pred",
  předčítání: "predčítanie", přečíst: "prečítať", přečte: "prečíta",
  přes: "cez", přesně: "presne", při: "pri",
  příběh: "príbeh", příběhy: "príbehy", příště: "nabudúce",
  příklad: "príklad", přivolal: "privolal", přivolat: "privolať",
  půjdu: "pôjdem", pustit: "pustiť", rána: "rana",
  ránu: "ranu", rány: "rany", reakce: "reakcia",
  režim: "režim", režimu: "režime", rodič: "rodič",
  rodiče: "rodičia", rodičů: "rodičov", rodičům: "rodičom",
  rodičovská: "rodičovská", rodičovské: "rodičovskej", rok: "rok",
  roky: "roky", rozumím: "rozumiem", rozumíš: "rozumieš",
  ruka: "ruka", ruku: "ruku", ruky: "ruky",
  ruce: "ruke", rychle: "rýchlo", rychlost: "rýchlosť",
  sám: "sám", sama: "sama", sami: "sami",
  scénář: "scenár", scénáře: "scenáre", scénářů: "scenárov",
  scénářích: "scenároch", situace: "situácia", situaci: "situáciu",
  situací: "situácií", situace_: "situácie", sklo: "sklo",
  skoro: "skoro", skutečné: "skutočné", skutečně: "skutočne",
  slyšíš: "počuješ", slyšet: "počuť", smí: "smie",
  smíš: "smieš", snaž: "snaž", souhlas: "súhlas",
  souhlasu: "súhlasu", spadl: "spadol", spadla: "spadla",
  spadlo: "spadlo", správně: "správne", správná: "správna",
  správné: "správne", s: "s", se: "sa",
  si: "si", státní: "štátny", stát: "štát",
  státě: "štáte", stojí: "stojí", stojíš: "stojíš",
  strach: "strach", student: "študent", studenti: "študenti",
  studenty: "študentov", studenou: "studenou", super: "super",
  svoje: "svoje", svou: "svoju", svůj: "svoj",
  svoje_: "svoje", škola: "škola", školy: "školy",
  škole: "škole", šikana: "šikana", šikany: "šikany",
  ta: "tá", tahák: "ťahák", taháku: "ťaháku",
  tak: "tak", také: "tiež", taky: "tiež",
  tam: "tam", teď: "teraz", telefon: "telefón",
  telefonu: "telefónu", telefonem: "telefónom", ten: "ten",
  tento: "tento", této: "tejto", tísňová: "tiesňová",
  tísňové: "tiesňové", tísňovou: "tiesňovú", tísňových: "tiesňových",
  to: "to", toho: "toho", tohle: "toto",
  tohle_: "toto", tom: "tom", tomu: "tomu",
  topí: "topí", trochu: "trochu", trénink: "tréning",
  tréninku: "tréningu", trénink_: "tréning", trénovat: "trénovať",
  třese: "trasie", třást: "triasť", tu: "tu",
  tady: "tu", ty: "ty", tvá: "tvoja",
  tvé: "tvoje", tvůj: "tvoj", tvoje: "tvoje",
  tvoji: "tvoji", u: "pri", ubližuje: "ubližuje",
  ubližují: "ubližujú", ubližovat: "ubližovať", učitel: "učiteľ",
  učitele: "učiteľa", ulice: "ulica", ulici: "ulicu",
  ulice_: "ulice", umí: "vie", umíš: "vieš",
  umět: "vedieť", uprostřed: "uprostred", úraz: "úraz",
  úrazu: "úrazu", ústa: "ústa", ústům: "ústam",
  úst: "úst", uvnitř: "vnútri", už: "už",
  v: "v", vážný: "vážny", vážně: "vážne",
  ve: "vo", vedle: "vedľa", ven: "von",
  venku: "vonku", veselý: "veselý", veselé: "veselé",
  věc: "vec", věci: "veci", věcí: "vecí",
  vědomí: "vedomie", věk: "vek", věku: "veku",
  věta: "veta", větu: "vetu", věty: "vety",
  větší: "väčší", větší_: "väčšie", víc: "viac",
  více: "viac", vidíš: "vidíš", vidět: "vidieť",
  vlastní: "vlastný", vlastní_: "vlastné", vloupání: "vlámanie",
  voda: "voda", vody: "vody", vodě: "vode",
  vodou: "vodou", volat: "volať", volej: "volaj",
  volání: "volanie", volá: "volá", voláš: "voláš",
  volám: "volám", volají: "volajú", volně: "voľne",
  volný: "voľný", volného: "voľného", volném: "voľnom",
  volání_: "volania", vrátit: "vrátiť", vrátiš: "vrátiš",
  vrátí: "vráti", všechno: "všetko", všichni: "všetci",
  všechny: "všetky", všech: "všetkých", výběr: "výber",
  vybrat: "vybrať", vyber: "vyber", vybereš: "vyberieš",
  výborně: "výborne", výška: "výška", výšky: "výšky",
  výšce: "výške", vzít: "vziať", vždy: "vždy",
  vždycky: "vždy", z: "z", za: "za",
  začátek: "začiatok", začátku: "začiatku", začít: "začať",
  začíná: "začína", zadat: "zadať", zachránit: "zachrániť",
  záchranka: "záchranka", záchranky: "záchranky", záchranář: "záchranár",
  záchranáři: "záchranári", záchranné: "záchranné", záchranných: "záchranných",
  zajít: "zájsť", zamknout: "zamknúť", zamkni: "zamkni",
  zamčený: "zamknutý", zápach: "zápach", zápachu: "zápachu",
  zapnutý: "zapnutý", zapnuté: "zapnuté", zapnout: "zapnúť",
  zapni: "zapni", zatím: "zatiaľ", zavolat: "zavolať",
  zavolej: "zavolaj", zavolal: "zavolal", zavoláš: "zavoláš",
  zavolá: "zavolá", zdravý: "zdravý", zdraví: "zdravie",
  zdravotnice: "zdravotníčka", zranil: "zranil", zraněný: "zranený",
  zranění: "zranenie", zraněných: "zranených", zlomenina: "zlomenina",
  zlomeniny: "zlomeniny", zlomit: "zlomiť", zkus: "skús",
  zkusit: "skúsiť", zkusíš: "skúsiš", znám: "poznám",
  znáš: "poznáš", znát: "poznať", známý: "známy",
  znovu: "znovu", zpět: "späť", zpátky: "späť",
  zůstaň: "zostaň", zůstat: "zostať", zůstanu: "zostanem",
  zůstaneš: "zostaneš", zůstává: "zostáva", zůstávají: "zostávajú",
  záchvat: "záchvat", záchvatu: "záchvatu", zvířete: "zvierata",
  zvíře: "zviera", zvířetem: "zvieratom", zvířata: "zvieratá",
  život: "život", života: "života", žít: "žiť",
  žena: "žena", ženy: "ženy", ženu: "ženu",
  ženský: "ženský", mužský: "mužský", žebřík: "rebrík",
  žebříku: "rebríka", číslo_: "čísla", čísly: "číslami",
  číst: "čítať", čte: "číta", čteš: "čítaš",
  člověk__: "človek", červené: "červené", červená: "červená",
  červené_: "červené", černý: "čierny", čas: "čas",
  času: "času", často: "často", časté: "časté",
  část: "časť", části: "časti", čeká: "čaká",
  čekají: "čakajú", čekat: "čakať", čekej: "čakaj",
  čekám: "čakám", čekáš: "čakáš", česky: "česky",
  český: "český", česká: "česká", české: "české",
  čeština: "čeština", češtiny: "češtiny", češtině: "češtine",
  šla: "išla", šel: "išiel", šli: "išli",
  říct: "povedať", řekni: "povedz", řekneš: "povieš",
  řekne: "povie", řeknou: "povedia", říkám: "hovorím",
  říkáš: "hovoríš", říká: "hovorí", říkat: "hovoriť",
  řekl: "povedal", řekla: "povedala", bezpečím: "bezpečím",
  nechoď: "nechoď", nechoďte: "nechoďte", nesedej: "nesadaj",
  nesahaj: "nesiahaj", nesahej: "nesiahaj", sahat: "siahať",
  dotýkat: "dotýkať", nedotýkej: "nedotýkaj", otevřené: "otvorené",
  otevřený: "otvorený", zavřený: "zatvorený", zavři: "zatvor",
  zavřít: "zatvoriť", dveřmi: "dverami", dveřím: "dverám",
  okny: "oknami", místnosti: "miestnosti", místnost: "miestnosť",
  pokoji: "izbe", pokoj: "izba", pokoje: "izby",
  kuchyni: "kuchyni", kuchyně: "kuchyňa", zahradě: "záhrade",
  zahrada: "záhrada", parku: "parku", park: "park",
  obchodu: "obchodu", obchod: "obchod", hřiště: "ihrisko",
  hřišti: "ihrisku", rybníka: "rybníka", rybník: "rybník",
  břehu: "brehu", břeh: "breh", stromu: "stromu",
  strom: "strom", auta: "auta", auto: "auto",
  autu: "autu", autem: "autom", autě: "aute",
  chodníku: "chodníku", chodník: "chodník", silnici: "ceste",
  silnice: "cesta", silnicí: "cestou", nehoda: "nehoda",
  nehody: "nehody", nehodě: "nehode", cyklista: "cyklista",
  řidič: "vodič", řidiče: "vodiča", plyn: "plyn",
  plynu: "plynu", kouř: "dym", kouře: "dymu",
  oheň: "oheň", ohně: "ohňa", plameny: "plamene",
  hořet: "horieť", hořelo: "horelo", pálí: "páli",
  pálit: "páliť", horká: "horúca", horké: "horúce",
  horký: "horúci", studená: "studená", studené: "studené",
  chladit: "chladiť", chlaď: "chlaď", konvice: "kanvica",
  konvici: "kanvicu", sporák: "sporák", nůž: "nôž",
  nože: "noža", nožem: "nožom", střep: "črep",
  střepem: "črepom", střepy: "črepy", prst: "prst",
  prstu: "prsta", prsty: "prsty", skvrny: "škvrny",
  skvrna: "škvrna", tváři: "tvári", tvář: "tvár",
  oříšky: "oriešky", oříšek: "oriešok", jídlo: "jedlo",
  jídla: "jedla", jedl: "jedol", jedla: "jedla",
  snědl: "zjedol", snědla: "zjedla", vypil: "vypil",
  vypila: "vypila", napil: "napil", napila: "napila",
  láhev: "fľaša", láhve: "fľaše", čisticí: "čistiaci",
  čisticího: "čistiaceho", prostředek: "prostriedok", prostředku: "prostriedku",
  zvrací: "zvracia", zvracet: "vracať", kašle: "kašle",
  kašel: "kašeľ", kašlat: "kašľať", zaskočilo: "zaskočilo",
  zaskočila: "zaskočila", krk: "krk", krku: "krku",
  ústa_: "ústa", dech: "dych", dechu: "dychu",
  vzduch: "vzduch", vzduchu: "vzduchu", vědomím: "vedomím",
  vědomí_: "vedomia", reaguje: "reaguje", reagovat: "reagovať",
  hýbe: "hýbe", hýbat: "hýbať", nehýbe: "nehýbe",
  pohybuje: "pohybuje", leží: "leží", ležet: "ležať",
  sedí: "sedí", sedět: "sedieť", sedni: "sadni",
  stoupnout: "postaviť", vstaň: "vstaň", omdlel: "odpadol",
  omdlela: "odpadla", nemocný: "chorý", nemocná: "chorá",
  nemoc: "choroba", špatně: "zle", špatný: "zlý",
  špatná: "zlá", špatné: "zlé", dobře_: "dobre",
  lepší: "lepší", nejlepší: "najlepší", horší: "horší",
  malý: "malý", malá: "malá", malé: "malé",
  velký: "veľký", velká: "veľká", velké: "veľké",
  nový_: "nový", stará: "stará", starý: "starý",
  staré: "staré", mladý: "mladý", silný: "silný",
  silná: "silná", silné: "silné", slabý: "slabý",
  rychlý: "rýchly", rychlá: "rýchla", pomalý: "pomalý",
  pomalu: "pomaly", pomalá: "pomalá", normální: "normálny",
  normálně: "normálne", jiný: "iný", jiná: "iná",
  jiné: "iné", jiného: "iného", jiném: "inom",
  další__: "ďalšie", ostatní: "ostatní", ostatní_: "ostatné",
  první_: "prvé", druhý: "druhý", třetí: "tretí",
  čtvrtý: "štvrtý", pátý: "piaty", šestý: "šiesty",
  sedmý: "siedmy", osmý: "ôsmy", devátý: "deviaty",
  desátý: "desiaty",
};

function applyCase(source: string, translated: string): string {
  if (!source) return translated;
  if (source === source.toUpperCase() && source !== source.toLowerCase()) {
    return translated.toUpperCase();
  }
  if (source[0] === source[0].toUpperCase()) {
    return translated[0].toUpperCase() + translated.slice(1);
  }
  return translated;
}

/** Pravidelné hláskové rozdíly pro slova mimo slovník. */
function ruleTranslate(word: string): string {
  let w = word;
  w = w.replace(/ř/g, "r").replace(/Ř/g, "R");
  w = w.replace(/ě/g, "e").replace(/Ě/g, "E");
  w = w.replace(/ů/g, "ú").replace(/Ů/g, "Ú");
  // mě/mně → me, bě → be, pě → pe, vě → ve (po slovníku jen zbytky)
  w = w.replace(/mě/g, "me").replace(/Mě/g, "Me");
  w = w.replace(/bě/g, "be").replace(/Bě/g, "Be");
  w = w.replace(/pě/g, "pe").replace(/Pě/g, "Pe");
  w = w.replace(/vě/g, "ve").replace(/Vě/g, "Ve");
  // koncovky -ou → -ú (jsou→sú řeší slovník; tady např. „celou" řeší slovník)
  if (/ou$/.test(w) && w.length > 3) w = w.slice(0, -2) + "ú";
  if (/Ou$/.test(w) && w.length > 3) w = w.slice(0, -2) + "Ú";
  return w;
}

const PHRASE_KEYS = Object.keys(PHRASES_SK).sort((a, b) => b.length - a.length);

/**
 * Cache překladů (1.18.8): DOM vrstva překládá při každé mutaci,
 * stejné texty se opakují (nadpisy, tlačítka, titulky). Slovník
 * frází je předpočítaný jednou (PHRASE_KEYS) a fráze se nahrazují
 * jen když jsou v textu obsažené (includes před split/join) —
 * žádné regexe se nekompilují znovu. Cache je omezená, výstup
 * je totožný s nekešovaným překladem.
 */
const TRANSLATE_CACHE = new Map<string, string>();
const TRANSLATE_CACHE_LIMIT = 2000;

/** Přeloží český text do slovenštiny. Čísla a {ADDR} nemění. */
export function translateSk(text: string): string {
  if (!text) return text;
  const cached = TRANSLATE_CACHE.get(text);
  if (cached !== undefined) return cached;
  let out = text;
  for (const key of PHRASE_KEYS) {
    if (out.includes(key)) out = out.split(key).join(PHRASES_SK[key]);
  }
  out = out.replace(/[\p{L}][\p{L}'’-]*/gu, (word) => {
    const lower = word.toLowerCase();
    const hit = WORDS_SK[lower];
    if (hit) return applyCase(word, hit);
    return ruleTranslate(word);
  });
  if (TRANSLATE_CACHE.size >= TRANSLATE_CACHE_LIMIT) TRANSLATE_CACHE.clear();
  TRANSLATE_CACHE.set(text, out);
  return out;
}

/** Přeloží podle zvoleného jazyka (cs = beze změny). */
export function localize(text: string, language: AppLanguage | undefined): string {
  return language === "sk" ? translateSk(text) : text;
}

/**
 * DOM vrstva: přeloží viditelné texty a přístupnostní atributy.
 * Přeskakuje vstupy, textarea, script/style a [data-no-translate].
 * Vrací funkci pro odpojení pozorovatele. V češtině se nevolá.
 */
export function applySlovakToDom(root: ParentNode = document.body): () => void {
  const ATTRS = ["aria-label", "title", "placeholder", "alt"];
  const translateNode = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = node.parentElement;
      if (!parent || parent.closest("[data-no-translate], script, style, textarea")) return;
      const original = node.nodeValue ?? "";
      if (!/[\p{L}]/u.test(original)) return;
      const translated = translateSk(original);
      if (translated !== original) node.nodeValue = translated;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as Element;
    if (el.closest("[data-no-translate]")) return;
    for (const attr of ATTRS) {
      const value = el.getAttribute(attr);
      if (value && /[\p{L}]/u.test(value)) {
        const translated = translateSk(value);
        if (translated !== value) el.setAttribute(attr, translated);
      }
    }
    node.childNodes.forEach(translateNode);
  };
  translateNode(root as unknown as Node);
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "characterData") translateNode(m.target);
      m.addedNodes.forEach(translateNode);
    }
  });
  observer.observe(root as unknown as Node, { childList: true, subtree: true, characterData: true });
  return () => observer.disconnect();
}
