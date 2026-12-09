import type { Scenario } from "../types";

/**
 * Scénáře tréninku. V textech se používá zástupný text `{ADDR}`,
 * který se při zobrazení nahradí domácí adresou z nastavení
 * (nebo ukázkovou adresou, když adresa není vyplněná).
 */
export const SCENARIOS: Scenario[] = [
  {
    id: "pozar",
    icon: "🔥",
    title: "Požár",
    description: "V kuchyni začalo hořet.",
    number: "150",
    numberName: "hasiči",
    steps: [
      {
        question: "Dobrý den, tísňová linka 150, hasiči. Co se stalo?",
        options: [
          { text: "Hoří nám v kuchyni.", ok: true, reply: "Dobře, rozumím. Hasiči už jedou." },
          { text: "Nevím, co se děje.", ok: false, reply: "To nevadí. Zkus mi říct, co vidíš. Hoří někde oheň?", tip: "Zkus říct, co přesně vidíš — třeba: „Hoří nám v kuchyni." },
          { text: "Chci si jen hrát.", ok: false, reply: "Na tísňovou linku voláme jen když se něco doopravdy stalo.", tip: "Na tísňovou linku voláme jen doopravdy. Při tréninku si ale můžeš všechno v klidu vyzkoušet." },
        ],
      },
      {
        question: "Kde to hoří? Řekni mi adresu.",
        options: [
          { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
          { text: "Nevím, kde bydlím.", ok: false, reply: "To nevadí, zkus si vzpomenout. Jak se jmenuje tvoje ulice?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
          { text: "U babičky.", ok: false, reply: "Dobře. A víš, jak se ta ulice jmenuje?", tip: "I u babičky je potřeba celá adresa — ulice, číslo a město." },
        ],
      },
      {
        question: "Je v domě ještě někdo?",
        options: [
          { text: "Ne, všichni jsou venku.", ok: true, reply: "Výborně, to je správně." },
          { text: "Ano, bráška je uvnitř.", ok: true, reply: "Dobře, že jsi to řekl. Hasiči ho najdou. Ty už dovnitř nechoď." },
          { text: "Nevím.", ok: false, reply: "Zkus se podívat, jestli je někdo venku s tebou.", tip: "Zkus zjistit, jestli je někdo ještě uvnitř — hasiči to potřebují vědět." },
        ],
      },
      {
        question: "Jsi v bezpečí? Jdi ven a zůstaň venku. Zvládneš to?",
        options: [
          { text: "Ano, jsem venku.", ok: true, reply: "Skvěle. Zůstaň venku a nechoď dovnitř." },
          { text: "Bojím se.", ok: true, reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Zůstaň venku, hasiči už jedou." },
        ],
      },
    ],
    closing:
      "Hasiči už jedou. Zůstaň venku, nechoď dovnitř a nech telefon zapnutý. Zavolal/a jsi moc dobře.",
  },
  {
    id: "uraz",
    icon: "🤕",
    title: "Úraz kamaráda",
    description: "Kamarád spadl z kola a krvácí.",
    number: "155",
    numberName: "záchranka",
    steps: [
      {
        question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
        options: [
          { text: "Kamarád spadl z kola a teče mu krev z kolena.", ok: true, reply: "Dobře, rozumím. Sanitka už jede." },
          { text: "Kamarád spadl.", ok: false, reply: "Dobře. A co se mu stalo? Krvácí? Bolí ho něco?", tip: "Řekni rovnou i co se stalo: „Spadl z kola a teče mu krev." },
          { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se na kamaráda a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — kde je kamarád a co ho bolí." },
        ],
      },
      {
        question: "Kde jste? Řekni mi adresu nebo místo.",
        options: [
          { text: "V parku u hřiště.", ok: true, reply: "Děkuji, místo mám zapsané." },
          { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
          { text: "Nevím, kde jsme.", ok: false, reply: "Rozhlédni se. Vidíš nějakou ulici, obchod nebo hřiště?", tip: "Když neznáš adresu, popiš místo kolem sebe — hřiště, obchod, ulici." },
        ],
      },
      {
        question: "Krvácí hodně?",
        options: [
          { text: "Jen trochu.", ok: true, reply: "Dobře. Přitlač mu na koleno kapesník a drž ho tam." },
          { text: "Hodně.", ok: true, reply: "Dobře, že jsi to řekl. Přitlač mu na ránu kapesník a nepouštěj. Sanitka už jede." },
          { text: "Nevím.", ok: false, reply: "Podívej se na koleno. Teče krev pomalu, nebo hodně?", tip: "Zkus se podívat, jak moc krev teče — dispečer podle toho pozná, jak moc to spěchá." },
        ],
      },
      {
        question: "Je kamarád při vědomí? Mluví s tebou?",
        options: [
          { text: "Ano, mluví.", ok: true, reply: "Výborně. Zůstaň u něj a mluv na něj, ať neusne." },
          { text: "Ne, nereaguje.", ok: true, reply: "Dobře, že jsi to řekl. Zůstaň u něj a poslouchej, co ti budu říkat." },
        ],
      },
    ],
    closing:
      "Sanitka už jede. Zůstaň u kamaráda, mluv na něj a nech telefon zapnutý. Pomohl/a jsi mu moc dobře.",
  },
  {
    id: "bezvedomi",
    icon: "😴",
    title: "Někdo nereaguje",
    description: "Babička leží na zemi a nereaguje.",
    number: "155",
    numberName: "záchranka",
    steps: [
      {
        question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
        options: [
          { text: "Babička leží na zemi a nereaguje.", ok: true, reply: "Dobře, rozumím. Sanitka už jede." },
          { text: "Babička je nemocná.", ok: false, reply: "Dobře. A co se s ní děje? Leží? Mluví?", tip: "Řekni rovnou, co vidíš: „Babička leží na zemi a nereaguje." },
          { text: "Nevím.", ok: false, reply: "To nevadí. Jdi k babičce a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — kde babička je a jestli se hýbe." },
        ],
      },
      {
        question: "Kde jste? Řekni mi adresu.",
        options: [
          { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
          { text: "Doma.", ok: false, reply: "Dobře. A jak se jmenuje tvoje ulice?", tip: "„Doma“ nestačí — dispečer potřebuje celou adresu: ulici, číslo a město." },
          { text: "Nevím, kde bydlím.", ok: false, reply: "Zkus si vzpomenout. Jak se jmenuje ulice, kde bydlíš?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
        ],
      },
      {
        question: "Dýchá babička? Polož ucho k jejím ústům a poslouchej.",
        options: [
          { text: "Ano, dýchá.", ok: true, reply: "Dobře. Polož ji na bok a zůstaň u ní." },
          { text: "Nevím, jak to poznám.", ok: false, reply: "Polož ucho k jejím ústům. Cítíš vzduch? Hýbe se jí hrudník?", tip: "Dýchání poznáš tak, že ucho dáš k ústům a sleduješ, jestli se hýbe hrudník." },
          { text: "Ne, nedýchá.", ok: true, reply: "Dobře, že jsi to řekl. Teď poslouchej přesně, co ti budu říkat." },
        ],
      },
      {
        question: "Jsi u ní sám/sama?",
        options: [
          { text: "Ano, jsem tu sám/sama.", ok: true, reply: "Jsi statečný/á. Zůstaň u ní a nech telefon zapnutý." },
          { text: "Ne, je tu mamka.", ok: true, reply: "Výborně. Dej telefon mamce, nebo jí řekni, co ti říkám." },
        ],
      },
    ],
    closing:
      "Sanitka už jede. Zůstaň u babičky, mluv na ni a nech telefon zapnutý. Zavolal/a jsi moc dobře.",
  },
  {
    id: "ztraceny",
    icon: "🧭",
    title: "Ztratil jsem se",
    description: "Ztratil jsem se a nemůžu najít mamku.",
    number: "158",
    numberName: "policie",
    steps: [
      {
        question: "Dobrý den, tísňová linka 158, policie. Co se stalo?",
        options: [
          { text: "Ztratil jsem se a nemůžu najít mamku.", ok: true, reply: "Dobře, rozumím. Pomůžeme ti ji najít." },
          { text: "Nemůžu najít mamku.", ok: false, reply: "Dobře. A kde jsi? Co vidíš kolem sebe?", tip: "Řekni rovnou i to, že ses ztratil/a — dispečer hned ví, co se děje." },
          { text: "Nevím.", ok: false, reply: "To nevadí. Rozhlédni se a řekni mi, co vidíš kolem sebe.", tip: "Zkus popsat, co vidíš kolem sebe — hřiště, obchod, ulici." },
        ],
      },
      {
        question: "Kde jsi? Co vidíš kolem sebe?",
        options: [
          { text: "U velkého hřiště v parku.", ok: true, reply: "Děkuji, místo mám zapsané." },
          { text: "V lese u cesty.", ok: true, reply: "Děkuji. Zůstaň u cesty, ať tě policisté najdou." },
          { text: "Nevím, kde jsem.", ok: false, reply: "Rozhlédni se. Vidíš domy, stromy, nebo nějaký obchod?", tip: "Popiš, co vidíš — stromy, domy, hřiště, obchod. Cokoli pomůže." },
        ],
      },
      {
        question: "Máš u sebe telefon?",
        options: [
          { text: "Ano.", ok: true, reply: "Výborně. Nech ho zapnutý, ať ti můžeme zavolat." },
          { text: "Ne.", ok: false, reply: "To nevadí. Zůstaň na místě a počkej. Policisté tě hledají.", tip: "Když nemáš telefon, zůstaň na místě a počkej na pomoc." },
        ],
      },
      {
        question: "Zůstaň na místě, nikam nechoď. Rozumíš?",
        options: [
          { text: "Ano, zůstanu.", ok: true, reply: "Výborně. Přesně tak." },
          { text: "Bojím se.", ok: true, reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Zůstaň, kde jsi." },
        ],
      },
    ],
    closing:
      "Policisté tě hledají. Zůstaň, kde jsi, a když někoho uvidíš, zamávej. Zavolal/a jsi moc dobře.",
  },
  {
    id: "nehoda",
    icon: "🚗",
    title: "Dopravní nehoda",
    description: "Srazilo se auto s kolem a cyklista leží na silnici.",
    number: "155",
    numberName: "záchranka",
    steps: [
      {
        question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
        options: [
          { text: "Srazilo se auto s kolem, cyklista leží na silnici.", ok: true, reply: "Dobře, rozumím. Sanitka i policie už jedou." },
          { text: "Stala se nehoda.", ok: false, reply: "Dobře. A co se stalo přesně? Je někdo zraněný?", tip: "Řekni rovnou, co se stalo a jestli je někdo zraněný." },
          { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se kolem sebe a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — co se srazilo a jestli někdo leží." },
        ],
      },
      {
        question: "Kde se to stalo? Řekni mi ulici nebo místo.",
        options: [
          { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
          { text: "Na křižovatce u školy.", ok: true, reply: "Děkuji, místo mám zapsané." },
          { text: "Nevím, kde jsme.", ok: false, reply: "Rozhlédni se. Vidíš název ulice nebo nějaký obchod?", tip: "Popiš místo kolem sebe — křižovatku, školu, obchod." },
        ],
      },
      {
        question: "Je cyklista při vědomí? Mluví?",
        options: [
          { text: "Ano, mluví, ale bolí ho noha.", ok: true, reply: "Dobře. Řekni mu, ať se nehýbe, a zůstaň u něj." },
          { text: "Ne, nereaguje.", ok: true, reply: "Dobře, že jsi to řekl. Zůstaň u něj a poslouchej, co ti budu říkat." },
          { text: "Nevím.", ok: false, reply: "Zkus na něj promluvit. Odpovídá ti?", tip: "Zkus na něj promluvit a zjistit, jestli odpovídá." },
        ],
      },
      {
        question: "Jsi v bezpečí? Nestůj na silnici, jdi na chodník.",
        options: [
          { text: "Ano, jsem na chodníku.", ok: true, reply: "Výborně. Zůstaň tam a dávej na sebe pozor." },
          { text: "Bojím se.", ok: true, reply: "To je v pořádku. Jsi statečný/á, že jsi zavolal/a. Jdi na chodník a zůstaň tam." },
        ],
      },
    ],
    closing:
      "Sanitka už jede. Zůstaň na chodníku, dávej na sebe pozor a nech telefon zapnutý. Zavolal/a jsi moc dobře.",
  },
  {
    id: "cizinec",
    icon: "🚪",
    title: "Cizí člověk",
    description: "Někdo cizí zvoní u dveří a já jsem doma sám/sama.",
    number: "158",
    numberName: "policie",
    steps: [
      {
        question: "Dobrý den, tísňová linka 158, policie. Co se stalo?",
        options: [
          { text: "Někdo cizí zvoní u dveří a jsem doma sám/sama.", ok: true, reply: "Dobře, rozumím. Neotvírej a zůstaň v bytě." },
          { text: "Někdo zvoní.", ok: false, reply: "Dobře. A znáš toho člověka? Jsi doma sám/sama?", tip: "Řekni rovnou, že je to cizí člověk a že jsi doma sám/sama." },
          { text: "Nevím.", ok: false, reply: "To nevadí. Jsi doma sám/sama? Zvoní někdo u dveří?", tip: "Zkus říct, co se děje — kdo zvoní a jestli jsi doma sám/sama." },
        ],
      },
      {
        question: "Kde bydlíš? Řekni mi adresu.",
        options: [
          { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
          { text: "Nevím, kde bydlím.", ok: false, reply: "Zkus si vzpomenout. Jak se jmenuje tvoje ulice?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
          { text: "Doma.", ok: false, reply: "Dobře. A jak se jmenuje tvoje ulice?", tip: "„Doma“ nestačí — policie potřebuje celou adresu." },
        ],
      },
      {
        question: "Zamkl/a jsi dveře?",
        options: [
          { text: "Ano, dveře jsou zamčené.", ok: true, reply: "Výborně. Neotvírej nikomu, koho neznáš." },
          { text: "Ne.", ok: true, reply: "Jdi je teď zamknout a pak se vrať k telefonu." },
          { text: "Nevím.", ok: false, reply: "Jdi se podívat, jestli jsou zamčené. A neotvírej.", tip: "Zkontroluj, jestli jsou dveře zamčené — a cizím lidem neotvírej." },
        ],
      },
      {
        question: "Je u tebe ještě někdo doma?",
        options: [
          { text: "Ne, jsem tu sám/sama.", ok: true, reply: "Dobře. Zůstaň v bytě, neotvírej a nech telefon zapnutý." },
          { text: "Ano, je tu bráška.", ok: true, reply: "Dobře. Zůstaňte spolu v bytě a neotvírejte." },
        ],
      },
    ],
    closing:
      "Policisté už jedou. Neotvírej nikomu, koho neznáš, a nech telefon zapnutý. Zavolal/a jsi moc dobře.",
  },
];
