/**
 * Rozhodovací příběhy — 30 příběhů (1.18.5).
 * Texty doslova z návrhu obsahu 1.18.5 (navrh-obsah-1.18.5.md,
 * sekce B); znění se neupravuje. Průběh je LINEÁRNÍ sekvence
 * bodů — volba cestu nevětví: každá možnost ukáže svůj
 * výsledek + poučení a pokračuje se na další bod.
 */

import type { DecisionStory } from "./learning185";

export const DECISION_STORIES: DecisionStory[] = [
  {
    id: "R01",
    title: "Někdo se dusí",
    topic: "zdraví",
    situation: "Jíš s někým. Najednou ten člověk přestane mluvit, chytne se za krk a nemůže dýchat. Něco mu zaskočilo.",
    defaultVisible: true,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého a řekneš, co se stalo.", result: "Dospělý přijde hned a pomůže.", lesson: "Když se někdo dusí, je to na dospělého. Zavolej ho hned." },
          { label: "Počkáš, až to přejde.", result: "Čekání nepomůže. Ten člověk pořád nemůže dýchat.", lesson: "Čekat se nevyplácí. Zavolej dospělého hned." },
          { label: "Dáš mu napít.", result: "Pití nepomůže a může to zhoršit.", lesson: "Dusícímu se nedává pít. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 155 a řekneš, kde jsi a co se stalo.", result: "Dispečer ti řekne, co máš dělat, a zůstane s tebou na lince. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo dospělý není, volá se 155. Dispečer poradí." },
          { label: "Utečeš pro pomoc ven.", result: "Venku nikoho nemusíš najít hned a ten člověk zůstane sám.", lesson: "Nejdřív volej 155. Telefon máš u sebe." },
          { label: "Zkusíš mu pomoct sám, jak tě napadne.", result: "Bez dospělého to může ublížit.", lesson: "Pomoc patří dospělému nebo dispečerovi. Zavolej 155." },
          { label: "Pošleš někoho jiného pro dospělého.", result: "To je dobrý nápad, ale nejdřív zavolej 155.", lesson: "Poslat někoho je dobré, ale volání je první." },
        ],
      },
      {
        question: "Dispečer se tě ptá, jestli ten člověk dýchá. Co řekneš?",
        options: [
          { label: "Podíváš se a řekneš pravdu.", result: "Dispečer ví, co má dělat dál.", lesson: "Dispečerovi se říká pravda. On podle ní poradí." },
          { label: "Řekneš, že nevíš, a položíš telefon.", result: "Dispečer by ti pomohl, ale telefon jsi položil.", lesson: "Telefon se nepokládá první. Zůstaň na lince." },
        ],
      },
    ],
  },
  {
    id: "R02",
    title: "Někdo se topí",
    topic: "zdraví",
    situation: "Jsi u rybníka. Někdo ve vodě volá o pomoc a nemůže se dostat ke břehu.",
    defaultVisible: true,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého a křičíš o pomoc.", result: "Dospělý přijde a pomůže.", lesson: "Topícímu pomůže dospělý. Zavolej ho hned." },
          { label: "Skočíš do vody za ním.", result: "Voda je hluboká a proud je silný. Mohl by ses topit taky.", lesson: "Do vody se za topícím neskáče. Zavolej dospělého." },
          { label: "Odejdeš pryč.", result: "Nikdo by nevěděl, že se někdo topí.", lesson: "Odejití nepomůže. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde jsi.", result: "Dispečer ti řekne, co máš dělat, a zůstane s tebou na lince. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Podáš mu ze břehu větev.", result: "To je dobrý nápad, ale nejdřív zavolej 112.", lesson: "Větev ze břehu je dobrá, ale volání 112 je první." },
          { label: "Čekáš, až se dostane sám.", result: "Sám se dostat nemusí.", lesson: "Čekání nepomůže. Zavolej 112." },
        ],
      },
      {
        question: "Ten člověk je na břehu. Co uděláš?",
        options: [
          { label: "Zůstaneš s ním, dokud nepřijde dospělý.", result: "Zůstat s ním je správně.", lesson: "Sám ho nenechávej. Zůstaň s ním." },
          { label: "Odejdeš pryč.", result: "Sám by zůstal sám.", lesson: "Sám ho nenechávej. Zůstaň s ním." },
          { label: "Přikryješ ho bundou a zavoláš dospělého.", result: "Bunda je dobrá, ale dospělý je první.", lesson: "Bunda je dobrá, ale dospělý je první." },
        ],
      },
    ],
  },
  {
    id: "R03",
    title: "Alergická reakce po včele",
    topic: "zdraví",
    situation: "Někdo dostal žihadlo od včely. Místo otéká, ten člověk špatně dýchá a říká, že se mu točí hlava.",
    defaultVisible: true,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde a pomůže.", lesson: "Když někdo špatně dýchá, je to na dospělého. Zavolej ho hned." },
          { label: "Řekneš, ať to rozdýchá.", result: "Rozdýchání nepomůže. Ten člověk potřebuje dospělého.", lesson: "Tohle není na rozdýchání. Zavolej dospělého." },
          { label: "Dáš mu vodu.", result: "Voda nepomůže.", lesson: "Voda alergii nezastaví. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, co se stalo.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Hledáš v batohu lék.", result: "Lék patří tomu, komu ho dal lékař. Sám ho nedávej.", lesson: "Léky dává jen dospělý nebo lékař. Zavolej 112." },
        ],
      },
      {
        question: "Dispečer se ptá, kde jste. Co řekneš?",
        options: [
          { label: "Řekneš adresu nebo místo.", result: "Dispečer ví, kam poslat pomoc.", lesson: "Adresa je důležitá. Řekni ji dispečerovi." },
          { label: "Řekneš jen „nevím\".", result: "Dispečer se zeptá jinak a pomůže ti místo popsat.", lesson: "„Nevím\" je v pořádku. Dispečer se doptá." },
        ],
      },
    ],
  },
  {
    id: "R04",
    title: "Zlomenina po pádu z kola",
    topic: "zdraví",
    situation: "Někdo spadl z kola. Drží se za ruku, ruka bolí a vypadá jinak než druhá. Ten člověk pláče.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde a pomůže.", lesson: "Zlomená ruka je na dospělého. Zavolej ho hned." },
          { label: "Pomůžeš mu vstát.", result: "Vstávání může bolet víc.", lesson: "Nech ho sedět. Zavolej dospělého." },
          { label: "Řekneš, ať s rukou hýbe.", result: "Hýbání bolí a může to zhoršit.", lesson: "S bolavou rukou se nehýbe. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde jste.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Odvezeš ho domů na kole.", result: "Jízda by bolela.", lesson: "S bolavou rukou se nejezdí. Zavolej 112." },
        ],
      },
      {
        question: "Dispečer se ptá, jestli ten člověk krvácí. Co uděláš?",
        options: [
          { label: "Podíváš se a řekneš pravdu.", result: "Dispečer ví, co má dělat dál.", lesson: "Dispečerovi se říká, co vidíš." },
          { label: "Položíš telefon a půjdeš pro pomoc.", result: "Dispečer by ti poradil, ale telefon jsi položil.", lesson: "Telefon se nepokládá první." },
        ],
      },
    ],
  },
  {
    id: "R05",
    title: "Otrava léky",
    topic: "zdraví",
    situation: "Někdo snědl léky z krabičky. Teď mu je špatně a říká, že ho bolí břicho.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého a řekneš, co se stalo.", result: "Dospělý přijde hned.", lesson: "Snědené léky jsou na dospělého. Zavolej ho hned." },
          { label: "Dáš mu napít mléka.", result: "Mléko nepomůže a může to zhoršit.", lesson: "Otrava se neřeší pitím. Zavolej dospělého." },
          { label: "Počkáš, až mu bude líp.", result: "Čekání nepomůže.", lesson: "Čekat se nevyplácí. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, co ten člověk snědl.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Dispečer potřebuje vědět, co se snědlo. Řekni to." },
          { label: "Vezmeš krabičku a schováš ji.", result: "Krabička je důležitá. Dispečer potřebuje vědět, co to bylo.", lesson: "Krabičku neschovávej. Ukážeš ji dospělému." },
        ],
      },
    ],
  },
  {
    id: "R06",
    title: "Epileptický záchvat",
    topic: "zdraví",
    situation: "Někdo vedle tebe najednou spadne na zem a třese se. Nereaguje, když na něj mluvíš.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde a pomůže.", lesson: "Záchvat je na dospělého. Zavolej ho hned." },
          { label: "Chytíš ho a držíš ho.", result: "Držení nepomůže a může to ublížit.", lesson: "Třesoucího se člověka nedrž. Zavolej dospělého." },
          { label: "Dáš mu něco do pusy.", result: "Do pusy se nic nedává.", lesson: "Do pusy nic nepatří. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, co vidíš.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Odsuneš věci, o které by se mohl zranit.", result: "To je dobrý nápad, ale nejdřív zavolej 112.", lesson: "Bezpečí kolem je dobré, ale volání je první." },
        ],
      },
      {
        question: "Záchvat skončil a ten člověk je zmatený. Co uděláš?",
        options: [
          { label: "Zůstaneš s ním a mluvíš klidně.", result: "Klidný hlas pomůže.", lesson: "Po záchvatu je klid nejlepší. Zůstaň s ním." },
          { label: "Odejdeš pryč.", result: "Zmatený člověk by zůstal sám.", lesson: "Sám ho nenechávej. Zůstaň s ním." },
        ],
      },
    ],
  },
  {
    id: "R07",
    title: "Silné krvácení",
    topic: "zdraví",
    situation: "Někdo se řízl a z rány teče hodně krve. Ten člověk je bledý a bojí se.",
    defaultVisible: true,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde hned a pomůže.", lesson: "Silné krvácení je na dospělého. Zavolej ho hned." },
          { label: "Řekneš, ať to rozdýchá.", result: "Rozdýchání krvácení nezastaví.", lesson: "Tohle není na rozdýchání. Zavolej dospělého." },
          { label: "Utíkáš pro vodu.", result: "Voda nepomůže.", lesson: "Voda krvácení nezastaví. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde jste.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Přitlačíš na ránu čistým hadrem.", result: "To je dobrý nápad, ale nejdřív zavolej 112.", lesson: "Čistý hadr je dobrý, ale volání je první." },
          { label: "Dáš na ránu hlínu.", result: "Hlína do rány nepatří.", lesson: "Do rány patří jen čistý hadr. Zavolej 112." },
        ],
      },
      {
        question: "Dispečer se ptá, kolik krve teče. Co řekneš?",
        options: [
          { label: "Popíšeš, co vidíš.", result: "Dispečer ví, co má dělat dál.", lesson: "Popiš, co vidíš. Dispečer podle toho poradí." },
          { label: "Řekneš, že nevíš, a položíš telefon.", result: "Dispečer by ti poradil, ale telefon jsi položil.", lesson: "Telefon se nepokládá první." },
        ],
      },
    ],
  },
  {
    id: "R08",
    title: "Popálenina",
    topic: "zdraví",
    situation: "Někdo se opařil horkou vodou z konvice. Ruka je červená a bolí.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde a pomůže.", lesson: "Popálenina je na dospělého. Zavolej ho hned." },
          { label: "Namažeš to krémem.", result: "Krém na popáleninu nepatří.", lesson: "Na popáleninu se nic nemazá. Zavolej dospělého." },
          { label: "Dáš na to led.", result: "Led na popáleninu nepatří.", lesson: "Led popáleninu zhorší. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, co se stalo.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Dáš ruku pod studenou vodu.", result: "To je dobrý nápad, ale nejdřív zavolej 112.", lesson: "Studená voda je dobrá, ale volání je první." },
        ],
      },
      {
        question: "Dispečer se ptá, jak velká je popálenina. Co řekneš?",
        options: [
          { label: "Popíšeš, co vidíš.", result: "Dispečer ví, co má dělat dál.", lesson: "Popiš, co vidíš." },
          { label: "Položíš telefon.", result: "Dispečer by ti poradil, ale telefon jsi položil.", lesson: "Telefon se nepokládá první." },
        ],
      },
    ],
  },
  {
    id: "R09",
    title: "Někdo nereaguje",
    topic: "zdraví",
    situation: "Někdo leží na zemi a nereaguje. Voláš na něj, ale nehýbe se a neodpovídá.",
    defaultVisible: true,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde hned.", lesson: "Když někdo nereaguje, je to na dospělého. Zavolej ho hned." },
          { label: "Zatřeseš s ním silně.", result: "Silné třesení nepomůže.", lesson: "Silou se nic neřeší. Zavolej dospělého." },
          { label: "Počkáš, až se probudí.", result: "Čekání nepomůže.", lesson: "Čekat se nevyplácí. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde jsi a co vidíš.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Odejdeš pro pomoc ven.", result: "Venku nikoho nemusíš najít hned.", lesson: "Nejdřív volej 112. Telefon máš u sebe." },
        ],
      },
      {
        question: "Dispečer se ptá, jestli ten člověk dýchá. Co uděláš?",
        options: [
          { label: "Podíváš se a řekneš, co vidíš.", result: "Dispečer ví, co má dělat dál.", lesson: "Podívej se a řekni pravdu." },
          { label: "Řekneš „nevím\" a položíš telefon.", result: "Dispečer by ti pomohl, ale telefon jsi položil.", lesson: "„Nevím\" je v pořádku, ale telefon nepokládej." },
        ],
      },
    ],
  },
  {
    id: "R10",
    title: "Pořezání nožem",
    topic: "zdraví",
    situation: "Někdo se pořezal nožem při krájení. Z prstu teče krev.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde a pomůže.", lesson: "Pořezání je na dospělého. Zavolej ho hned." },
          { label: "Dáš na to náplast sám.", result: "Náplast je dobrá, ale nejdřív zavolej dospělého.", lesson: "Dospělý se podívá, jestli je to jen malé říznutí." },
          { label: "Opláchneš to vodou a nic neřekneš.", result: "Voda je dobrá, ale dospělý to má vědět.", lesson: "I malé říznutí řekni dospělému." },
        ],
      },
      {
        question: "Krev teče hodně. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, co se stalo.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když teče hodně krve, volá se 112." },
          { label: "Přitlačíš čistý hadr a voláš dospělého.", result: "To je dobrý nápad.", lesson: "Čistý hadr a dospělý — to je správně." },
        ],
      },
    ],
  },
  {
    id: "R11",
    title: "Kousnutí psem",
    topic: "zdraví",
    situation: "Pes tě kousl do ruky. Ruka krvácí a bolí.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde a pomůže.", lesson: "Kousnutí je na dospělého. Zavolej ho hned." },
          { label: "Opláchneš ránu vodou a nic neřekneš.", result: "Voda je dobrá, ale dospělý to má vědět.", lesson: "I kousnutí řekni dospělému." },
          { label: "Utečeš pryč.", result: "Utíkání nepomůže.", lesson: "Zůstaň a zavolej dospělého." },
        ],
      },
      {
        question: "Pes je pořád blízko. Co uděláš?",
        options: [
          { label: "Jdeš pomalu pryč a voláš dospělého.", result: "Pomalu pryč je správně.", lesson: "Před psem se neutíká. Jdi pomalu pryč." },
          { label: "Křičíš na psa.", result: "Křik psa rozzlobí.", lesson: "Na psa se nekřičí. Jdi pomalu pryč." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, co se stalo.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Opláchneš ránu vodou a voláš dospělého.", result: "Voda je dobrá, ale dospělý to má vědět.", lesson: "Voda je dobrá, ale dospělý je první." },
          { label: "Nic neřekneš a jdeš domů.", result: "Dospělý by to měl vědět.", lesson: "I kousnutí řekni dospělému." },
        ],
      },
    ],
  },
  {
    id: "R12",
    title: "Úpal a horko",
    topic: "zdraví",
    situation: "Je velké horko. Někdo je červený, říká, že ho bolí hlava a je mu špatně.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého a řekneš, co se stalo.", result: "Dospělý přijde a pomůže.", lesson: "Když je někomu špatně od horka, je to na dospělého." },
          { label: "Dáš mu pít vodu.", result: "Voda je dobrá, ale nejdřív zavolej dospělého.", lesson: "Voda je dobrá, ale dospělý je první." },
          { label: "Řekneš, ať si sedne na slunce.", result: "Na slunci je ještě větší horko.", lesson: "Na slunci se nesedá. Jdi do stínu." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde jste.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Odvedeš ho do stínu.", result: "Stín je dobrý nápad, ale nejdřív zavolej 112.", lesson: "Stín je dobrý, ale volání je první." },
        ],
      },
    ],
  },
  {
    id: "R13",
    title: "Vloupání",
    topic: "bezpečnost",
    situation: "Jsi sám doma. Slyšíš, že se někdo snaží otevřít dveře. Nikoho nečekáš.",
    defaultVisible: true,
    review: [],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý poradí, co máš dělat.", lesson: "Když se někdo snaží dostat dovnitř, volá se dospělý. Hned." },
          { label: "Jdeš ke dveřím se podívat.", result: "Ke dveřím se nechodí.", lesson: "Ke dveřím nechoď. Zavolej dospělého." },
          { label: "Otevřeš dveře.", result: "Dveře se neotvírají.", lesson: "Dveře se neotvírají nikomu cizímu. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý neodpovídá. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde jsi.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když dospělý neodpovídá, volá se 112." },
          { label: "Schováš se a čekáš.", result: "Schování je dobré, ale nejdřív zavolej 112.", lesson: "Schovej se, ale nejdřív volej." },
          { label: "Křičíš na toho člověka.", result: "Křik může toho člověka rozzlobit.", lesson: "Nekřič na něj. Zavolej 112." },
        ],
      },
      {
        question: "Dispečer se ptá, jestli jsou dveře zamčené. Co řekneš?",
        options: [
          { label: "Podíváš se a řekneš pravdu.", result: "Dispečer ví, co má dělat dál.", lesson: "Řekni, co vidíš." },
          { label: "Položíš telefon a zamkneš.", result: "Dispečer by ti poradil, ale telefon jsi položil.", lesson: "Telefon se nepokládá první." },
        ],
      },
      {
        question: "Ten člověk odešel. Co uděláš?",
        options: [
          { label: "Zavoláš dospělého a řekneš, co se stalo.", result: "Dospělý ví, co má dělat.", lesson: "Řekni to dospělému. Vždycky." },
          { label: "Jdeš se podívat, jestli něco nechybí.", result: "To je dobrý nápad, ale nejdřív zavolej dospělého.", lesson: "Nejdřív dospělý, pak kontrola." },
          { label: "Nic neřekneš.", result: "Dospělý by to měl vědět.", lesson: "Řekni to. Vždycky." },
        ],
      },
    ],
  },
  {
    id: "R14",
    title: "Cizí člověk nabízí odvoz",
    topic: "bezpečnost",
    situation: "Jdeš ze školy. Zastaví u tebe auto a někdo cizí říká, že tě sveze domů.",
    defaultVisible: true,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Řekneš „ne\" a jdeš pryč.", result: "Jít pryč je správně.", lesson: "Od cizího člověka se odvoz nebere. Jdi pryč." },
          { label: "Nasedneš.", result: "Nasedat se nesmí.", lesson: "Do auta k cizímu člověku se nenastupuje. Nikdy." },
          { label: "Řekneš, že se zeptáš dospělého.", result: "To je dobrý nápad, ale jdi pryč hned.", lesson: "Neptáš se, jdeš pryč. Hned." },
          { label: "Řekneš mu, ať jede pryč.", result: "To je dobrý nápad, ale jdi pryč hned.", lesson: "Říct mu, ať jede, je dobré, ale jdi pryč." },
        ],
      },
      {
        question: "Ten člověk jede pomalu vedle tebe. Co uděláš?",
        options: [
          { label: "Jdeš rychle k nejbližšímu dospělému.", result: "Dospělý tě ochrání.", lesson: "Jdi k dospělému. Hned." },
          { label: "Běžíš pryč.", result: "Běh je dobrý, ale běž k dospělému, ne kamkoli.", lesson: "Běž k dospělému." },
          { label: "Ignoruješ ho.", result: "Ignorování nestačí.", lesson: "Jdi k dospělému. Hned." },
        ],
      },
      {
        question: "Jsi u dospělého. Co uděláš?",
        options: [
          { label: "Řekneš mu, co se stalo.", result: "Dospělý ví, co má dělat.", lesson: "Řekni to dospělému. Vždycky." },
          { label: "Nic neřekneš.", result: "Dospělý by to měl vědět.", lesson: "Řekni to. Vždycky." },
        ],
      },
    ],
  },
  {
    id: "R15",
    title: "Cizí člověk nabízí sladkosti",
    topic: "bezpečnost",
    situation: "V parku k tobě přijde někdo cizí a nabízí ti sladkosti. Říká, že jich má v autě víc.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Řekneš „ne\" a jdeš pryč.", result: "Jít pryč je správně.", lesson: "Od cizího člověka se nic nebere. Jdi pryč." },
          { label: "Vezmeš si sladkost.", result: "Sladkost od cizího člověka se nebere.", lesson: "Nic si od něj neber. Jdi pryč." },
          { label: "Jdeš s ním k autu.", result: "K autu se s cizím člověkem nechodí.", lesson: "Nikam s ním nechoď. Jdi pryč." },
        ],
      },
      {
        question: "Ten člověk tě volá zpátky. Co uděláš?",
        options: [
          { label: "Jdeš k nejbližšímu dospělému a řekneš to.", result: "Dospělý tě ochrání.", lesson: "Řekni to dospělému. Hned." },
          { label: "Otočíš se a poslechneš ho.", result: "Poslouchat se ho nemá.", lesson: "Neposlouchej ho. Jdi k dospělému." },
        ],
      },
    ],
  },
  {
    id: "R16",
    title: "Šikana",
    topic: "bezpečnost",
    situation: "Někdo ti ve škole ubližuje. Bere ti věci, posmívá se ti a říká, že to nikomu nemáš říkat.",
    defaultVisible: true,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Řekneš to dospělému.", result: "Dospělý ti pomůže.", lesson: "Když ti někdo ubližuje, řekni to dospělému. Vždycky." },
          { label: "Nic neřekneš, jak ti řekl.", result: "Mlčení nepomůže.", lesson: "To, že ti řekl „neříkej to\", neplatí. Řekni to." },
          { label: "Oplatíš mu to.", result: "Oplácení nepomůže a zhorší to.", lesson: "Neoplácej. Řekni to dospělému." },
          { label: "Napíšeš to dospělému.", result: "Napsat je taky dobré.", lesson: "Napsat dospělému je taky dobré." },
        ],
      },
      {
        question: "Ten člověk ti vyhrožuje. Co uděláš?",
        options: [
          { label: "Řekneš to dospělému hned.", result: "Dospělý ti pomůže.", lesson: "Vyhrožování se říká dospělému. Hned." },
          { label: "Schováš se.", result: "Schování je dobré na chvíli, ale dospělý to má vědět.", lesson: "Schovej se, ale pak to řekni dospělému." },
        ],
      },
      {
        question: "Dospělý ti nevěří. Co uděláš?",
        options: [
          { label: "Řekneš to jinému dospělému.", result: "Jiný dospělý ti pomůže.", lesson: "Když jeden nevěří, řekni to jinému." },
          { label: "Vzdáš to.", result: "Vzdát se nepomůže.", lesson: "Nevzdávej to. Řekni to jinému dospělému." },
        ],
      },
    ],
  },
  {
    id: "R17",
    title: "Bouřka venku",
    topic: "bezpečnost",
    situation: "Jsi venku a začne bouřka. Blýská se a hřmí. Jsi daleko od domova.",
    defaultVisible: true,
    review: [],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Jdeš rychle do nejbližší budovy.", result: "Budova tě ochrání.", lesson: "Při bouřce se jde pod střechu. Hned." },
          { label: "Schováš se pod strom.", result: "Pod stromem se při bouřce neschovává.", lesson: "Pod strom ne. Jdi do budovy." },
          { label: "Zůstaneš na otevřeném poli.", result: "Na otevřeném poli je to nebezpečné.", lesson: "Z pole pryč. Jdi do budovy." },
        ],
      },
      {
        question: "Jsi v budově. Co uděláš?",
        options: [
          { label: "Zavoláš dospělého a řekneš, kde jsi.", result: "Dospělý ví, kde jsi.", lesson: "Řekni dospělému, kde jsi." },
          { label: "Jdeš k oknu dívat se na blesky.", result: "U okna se při bouřce nestojí.", lesson: "Od okna pryč. Počkej uvnitř." },
          { label: "Zapneš si telefon a hraješ si.", result: "Telefon při bouřce nevadí, ale dospělý má vědět, kde jsi.", lesson: "Zavolej dospělému." },
        ],
      },
      {
        question: "Bouřka skončila. Co uděláš?",
        options: [
          { label: "Počkáš chvíli a pak jdeš domů.", result: "Počkat je správně.", lesson: "Po bouřce chvíli počkej." },
          { label: "Běžíš hned domů.", result: "Bouřka může přijít znovu.", lesson: "Neběž hned. Počkej chvíli." },
        ],
      },
    ],
  },
  {
    id: "R18",
    title: "Povodeň",
    topic: "bezpečnost",
    situation: "Prší už dlouho. Voda v ulici stoupá a blíží se k domu. Dospělý tu není.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý poradí, co máš dělat.", lesson: "Když stoupá voda, volá se dospělý. Hned." },
          { label: "Jdeš se podívat k vodě.", result: "K vodě se nechodí.", lesson: "K vodě nechoď. Zavolej dospělého." },
          { label: "Čekáš, až voda opadne.", result: "Voda může stoupat dál.", lesson: "Nečekej. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý neodpovídá. Co uděláš?",
        options: [
          { label: "Zavoláš 150 a řekneš, kde jsi.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když dospělý neodpovídá, volá se 150." },
          { label: "Jdeš do vyššího patra.", result: "Vyšší patro je dobré, ale nejdřív zavolej 150.", lesson: "Výš je dobře, ale volání je první." },
        ],
      },
      {
        question: "Dispečer ti řekne, abys zůstal, kde jsi. Co uděláš?",
        options: [
          { label: "Zůstaneš a počkáš.", result: "Zůstat je správně.", lesson: "Poslechni dispečera." },
          { label: "Jdeš ven vodou.", result: "Vodou se nechodí.", lesson: "Ven vodou ne. Zůstaň, kde jsi." },
        ],
      },
    ],
  },
  {
    id: "R19",
    title: "Výpadek proudu",
    topic: "bezpečnost",
    situation: "Jsi sám doma a najednou zhasne proud. Je tma a nic nefunguje.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý poradí, co máš dělat.", lesson: "Když vypadne proud, volá se dospělý." },
          { label: "Hledáš svíčku a zapaluješ ji.", result: "Svíčku sám nezapaluj.", lesson: "Svíčka patří dospělému. Zavolej dospělého." },
          { label: "Otevřeš ledničku.", result: "Lednička bez proudu nefunguje.", lesson: "Ledničku nech zavřenou. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý neodpovídá. Co uděláš?",
        options: [
          { label: "Zůstaneš v klidu a počkáš.", result: "Klid je správně.", lesson: "Zůstaň v klidu a počkej." },
          { label: "Jdeš ven za tmy.", result: "Za tmy se ven nechodí.", lesson: "Zůstaň doma. Počkej." },
          { label: "Zavoláš 112.", result: "Výpadek proudu není na 112, když se nic neděje.", lesson: "112 se volá, když je někdo v nebezpečí. Tady stačí počkat na dospělého." },
        ],
      },
    ],
  },
  {
    id: "R20",
    title: "Ztratil ses ve městě",
    topic: "bezpečnost",
    situation: "Jsi ve městě a ztratil ses. Nevíš, kde jsi, a nevidíš nikoho známého.",
    defaultVisible: true,
    review: [],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zůstaneš na místě a rozhlédneš se.", result: "Zůstat na místě je správně.", lesson: "Když se ztratíš, zůstaň na místě." },
          { label: "Běžíš hledat cestu.", result: "Běhání nepomůže.", lesson: "Neběhej. Zůstaň na místě." },
          { label: "Jdeš s cizím člověkem, který ti nabízí pomoc.", result: "S cizím člověkem se nikam nechodí.", lesson: "Nikam s ním nechoď. Zůstaň na místě." },
        ],
      },
      {
        question: "Nikdo známý tu není. Co uděláš?",
        options: [
          { label: "Oslovíš dospělého na ulici a řekneš, že ses ztratil.", result: "Dospělý ti pomůže.", lesson: "O pomoc se říká dospělému." },
          { label: "Jdeš do nejbližšího obchodu a řekneš to tam.", result: "V obchodě ti pomůžou.", lesson: "V obchodě se dá říct o pomoc." },
          { label: "Čekáš a nic neděláš.", result: "Čekání samo nepomůže.", lesson: "Řekni si o pomoc." },
          { label: "Zavoláš dospělého na telefon.", result: "To je dobrý nápad.", lesson: "Zavolat dospělému je správně." },
        ],
      },
      {
        question: "Dospělý se tě ptá, jak se jmenuješ. Co uděláš?",
        options: [
          { label: "Řekneš, že ses ztratil, a popíšeš, kde bydlíš.", result: "Dospělý ti pomůže najít cestu.", lesson: "Řekni, kde bydlíš." },
          { label: "Neřekneš nic.", result: "Dospělý ti nemůže pomoct.", lesson: "Řekni, co potřebuješ." },
        ],
      },
    ],
  },
  {
    id: "R21",
    title: "Dopravní nehoda",
    topic: "zdraví a bezpečnost",
    situation: "Vidíš, jak se srazilo auto s kolem. Někdo leží na silnici a nehýbe se.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde jsi.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "U nehody se volá 112. Hned." },
          { label: "Běžíš k tomu člověku na silnici.", result: "Na silnici je to nebezpečné.", lesson: "Na silnici neběhej. Zavolej 112." },
          { label: "Odejdeš pryč.", result: "Nikdo by nevěděl, co se stalo.", lesson: "Odejití nepomůže. Zavolej 112." },
        ],
      },
      {
        question: "Dispečer se ptá, jestli je ten člověk při vědomí. Co uděláš?",
        options: [
          { label: "Podíváš se z bezpečného místa a řekneš, co vidíš.", result: "Dispečer ví, co má dělat dál.", lesson: "Popiš, co vidíš. Z bezpečného místa." },
          { label: "Jdeš k němu blíž na silnici.", result: "Na silnici je to nebezpečné.", lesson: "Na silnici nechoď. Zůstaň na bezpečném místě." },
        ],
      },
      {
        question: "Přijíždí další auto. Co uděláš?",
        options: [
          { label: "Máváš na něj, aby zastavilo.", result: "Mávání je dobré.", lesson: "Upozorni auta, aby zastavila." },
          { label: "Stojíš uprostřed silnice.", result: "Uprostřed silnice se nestojí.", lesson: "Zůstaň na kraji." },
        ],
      },
    ],
  },
  {
    id: "R22",
    title: "Požár v domě",
    topic: "bezpečnost",
    situation: "Cítíš kouř a vidíš oheň v kuchyni. Dospělý tu není.",
    defaultVisible: true,
    review: ["fire"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Odejdi z domu ven a zavolej 112.", result: "Venku jsi v bezpečí a dispečer ti řekne, co dál. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "U požáru se jde ven. Hned." },
          { label: "Zkusíš oheň uhasit sám.", result: "Oheň je větší, než zvládneš sám.", lesson: "Oheň se nehasí sám. Jdi ven." },
          { label: "Schováš se ve skříni.", result: "Ve skříni tě nikdo nenajde.", lesson: "Neschovávej se. Jdi ven." },
        ],
      },
      {
        question: "Jsi venku. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde hoří.", result: "Dispečer ví, kam poslat pomoc.", lesson: "Venku zavolej 112 a řekni adresu." },
          { label: "Vrátíš se pro věci.", result: "Pro věci se nevrací.", lesson: "Pro věci se nevrací. Zůstaň venku." },
          { label: "Čekáš a nic neděláš.", result: "Čekání samo nepomůže.", lesson: "Zavolej 112." },
          { label: "Varuješ sousedy.", result: "Varovat sousedy je dobré, ale nejdřív zavolej 112.", lesson: "Sousedy varuj, ale volání je první." },
        ],
      },
      {
        question: "Dispečer se ptá, jestli je v domě ještě někdo. Co řekneš?",
        options: [
          { label: "Řekneš pravdu, co víš.", result: "Dispečer ví, co má dělat dál.", lesson: "Řekni, co víš." },
          { label: "Řekneš, že nevíš, a položíš telefon.", result: "Dispečer by ti poradil, ale telefon jsi položil.", lesson: "Telefon se nepokládá první." },
        ],
      },
      {
        question: "Hasiči přijeli, protože jsi zavolal 112. Co uděláš?",
        options: [
          { label: "Zůstaneš venku a posloucháš hasiče.", result: "Hasiči vědí, co dělají.", lesson: "Venku zůstaň a poslouchej hasiče." },
          { label: "Jdeš blíž podívat se.", result: "Blízko je to nebezpečné.", lesson: "Blízko nechoď. Zůstaň daleko." },
          { label: "Vrátíš se domů pro věci.", result: "Pro věci se nevrací.", lesson: "Pro věci se nevrací. Zůstaň venku." },
        ],
      },
    ],
  },
  {
    id: "R23",
    title: "Zápach plynu",
    topic: "bezpečnost",
    situation: "Doma cítíš divný zápach. Někdo dospělý tu není. Zápach je čím dál silnější.",
    defaultVisible: true,
    review: ["fire"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Odejdi z domu ven a zavolej dospělého.", result: "Venku jsi v bezpečí.", lesson: "Při zápachu plynu se jde ven. Hned." },
          { label: "Rozsvítíš světlo.", result: "Rozsvícení může jiskřit.", lesson: "Světlo se nerozsvěcí. Jdi ven." },
          { label: "Otevřeš okna a zůstaneš doma.", result: "Otevřít okna je dobré, ale nejdřív jdi ven.", lesson: "Jdi ven. Pak volej." },
        ],
      },
      {
        question: "Jsi venku. Co uděláš?",
        options: [
          { label: "Zavoláš dospělého a pak 112.", result: "Dospělý i dispečer vědí, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Venku zavolej dospělého a 112." },
          { label: "Vrátíš se domů pro telefon.", result: "Domů se nevrací.", lesson: "Domů se nevrací. Zavolej venku." },
        ],
      },
      {
        question: "Dispečer se ptá, odkud zápach jde. Co řekneš?",
        options: [
          { label: "Popíšeš, kde jsi zápach cítil.", result: "Dispečer ví, co má dělat dál.", lesson: "Popiš, kde jsi zápach cítil." },
          { label: "Položíš telefon.", result: "Dispečer by ti poradil, ale telefon jsi položil.", lesson: "Telefon se nepokládá první." },
        ],
      },
    ],
  },
  {
    id: "R24",
    title: "Cizí člověk na internetu",
    topic: "bezpečnost",
    situation: "Někdo cizí ti na internetu píše. Chce, abys mu poslal fotku a řekl, kde bydlíš.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Nic mu nepošleš a řekneš to dospělému.", result: "Dospělý ví, co má dělat.", lesson: "Cizímu člověku na internetu se nic neposílá. Řekni to dospělému." },
          { label: "Pošleš mu fotku.", result: "Fotka patří jen tobě a dospělému.", lesson: "Fotky se cizím lidem neposílají." },
          { label: "Řekneš mu, kde bydlíš.", result: "Adresa se cizím lidem neříká.", lesson: "Adresu neříkej nikomu cizímu." },
        ],
      },
      {
        question: "Ten člověk ti vyhrožuje. Co uděláš?",
        options: [
          { label: "Řekneš to dospělému hned.", result: "Dospělý ti pomůže.", lesson: "Vyhrožování se říká dospělému. Hned." },
          { label: "Smažeš zprávy a nic neřekneš.", result: "Smazání nepomůže.", lesson: "Zprávy nemazej. Řekni to dospělému." },
          { label: "Odpovíš mu.", result: "Odpovídání nepomůže.", lesson: "Neodpovídej. Řekni to dospělému." },
        ],
      },
    ],
  },
  {
    id: "R25",
    title: "Zranění na hřišti",
    topic: "zdraví",
    situation: "Někdo spadl z prolézačky. Drží se za nohu a nemůže vstát.",
    defaultVisible: false,
    review: ["health"],
    points: [
      {
        question: "Co uděláš první?",
        options: [
          { label: "Zavoláš dospělého.", result: "Dospělý přijde a pomůže.", lesson: "Když někdo nemůže vstát, je to na dospělého." },
          { label: "Pomůžeš mu vstát.", result: "Vstávání může bolet víc.", lesson: "Nech ho sedět. Zavolej dospělého." },
          { label: "Řekneš, ať to rozchodí.", result: "Rozcházení bolí a může to zhoršit.", lesson: "Bolavá noha se nerozchází. Zavolej dospělého." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Zavoláš 112 a řekneš, kde jste.", result: "Dispečer ti řekne, co máš dělat. Zvládl jsi to, pomoc bys úspěšně přivolal.", lesson: "Když tu nikdo není, volá se 112." },
          { label: "Odneseš ho domů.", result: "Nošení může bolet víc.", lesson: "Nikoho nenos. Zavolej 112." },
        ],
      },
    ],
  },
  {
    id: "R26",
    title: "Pes se rozběhl k tobě",
    topic: "bezpečnost",
    situation: "Jdeš parkem a cizí pes se k tobě rozběhl. Vrčí a je blízko.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Zůstaneš v klidu a nehýbeš se.", result: "Klid je správně.", lesson: "Před psem se neutíká. Zůstaň v klidu." },
          { label: "Utečeš.", result: "Utíkání psa rozzlobí.", lesson: "Neutíkej. Zůstaň v klidu." },
          { label: "Křičíš na psa.", result: "Křik psa rozzlobí.", lesson: "Nekřič. Zůstaň v klidu." },
        ],
      },
      {
        question: "Pes je pořád blízko. Co uděláš?",
        options: [
          { label: "Jdeš pomalu pryč a voláš dospělého.", result: "Pomalu pryč je správně.", lesson: "Jdi pomalu pryč." },
          { label: "Dáš mu jídlo z kapsy.", result: "Jídlo psa nezastaví.", lesson: "Jídlo psovi nedávej. Jdi pomalu pryč." },
        ],
      },
    ],
  },
  {
    id: "R27",
    title: "Našel jsi peněženku",
    topic: "bezpečnost",
    situation: "Na ulici leží peněženka. Je v ní hodně peněz a doklady.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Vezmeš ji a dáš ji dospělému.", result: "Dospělý ví, co s ní.", lesson: "Nalezená peněženka patří dospělému." },
          { label: "Vezmeš si peníze.", result: "Peníze nejsou tvoje.", lesson: "Cizí peníze se neberou." },
          { label: "Necháš ji ležet.", result: "Ležet ji nechat je špatně.", lesson: "Peněženku zvedni a dej ji dospělému." },
        ],
      },
      {
        question: "Dospělý tu není. Co uděláš?",
        options: [
          { label: "Odneseš ji na policii nebo do nejbližšího obchodu.", result: "Tam vědí, co s ní.", lesson: "Peněženka patří na policii nebo dospělému." },
          { label: "Schováš si ji domů.", result: "Doma nepatří.", lesson: "Peněženka nepatří domů. Dej ji dospělému." },
        ],
      },
    ],
  },
  {
    id: "R28",
    title: "Někdo chce, abys něco tajil",
    topic: "bezpečnost",
    situation: "Někdo ti říká, že ti něco ukáže, ale nesmíš to nikomu říct. Ani dospělému.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Řekneš to dospělému.", result: "Dospělý ví, co má dělat.", lesson: "Tajemství, které nesmíš říct dospělému, není dobré tajemství. Řekni to." },
          { label: "Poslechneš ho a nic neřekneš.", result: "Mlčení nepomůže.", lesson: "To, že ti řekl „neříkej to\", neplatí. Řekni to dospělému." },
          { label: "Jdeš s ním.", result: "S nikým se nikam nechodí, když to má být tajemství.", lesson: "Nikam s ním nechoď. Řekni to dospělému." },
        ],
      },
      {
        question: "Ten člověk ti vyhrožuje. Co uděláš?",
        options: [
          { label: "Řekneš to dospělému hned.", result: "Dospělý ti pomůže.", lesson: "Vyhrožování se říká dospělému. Hned." },
          { label: "Bojíš se a nic neřekneš.", result: "Strach je v pořádku, ale dospělý to má vědět.", lesson: "I když se bojíš, řekni to dospělému." },
        ],
      },
    ],
  },
  {
    id: "R29",
    title: "Rozbitý telefon",
    topic: "bezpečnost",
    situation: "Jsi venku a potřebuješ zavolat dospělého. Telefon ti spadl a nefunguje.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Jdeš k nejbližšímu dospělému a poprosíš ho o telefon.", result: "Dospělý ti půjčí telefon.", lesson: "O telefon se dá poprosit dospělého." },
          { label: "Jdeš domů sám za tmy.", result: "Za tmy se domů samo nechodí.", lesson: "Nechoď sám za tmy. Popros dospělého." },
          { label: "Čekáš, až telefon zase půjde.", result: "Čekání nepomůže.", lesson: "Rozbitý telefon se sám neopraví. Popros dospělého." },
        ],
      },
      {
        question: "Dospělý ti telefon nepůjčí. Co uděláš?",
        options: [
          { label: "Jdeš do nejbližšího obchodu a poprosíš tam.", result: "V obchodě ti pomůžou.", lesson: "V obchodě se dá poprosit o pomoc." },
          { label: "Vzdáš to.", result: "Vzdát se nepomůže.", lesson: "Nevzdávej to. Zkus to v obchodě." },
        ],
      },
    ],
  },
  {
    id: "R30",
    title: "Sám doma a zvoní někdo cizí",
    topic: "bezpečnost",
    situation: "Jsi sám doma a někdo zvoní u dveří. Nikoho nečekáš.",
    defaultVisible: false,
    review: [],
    points: [
      {
        question: "Co uděláš?",
        options: [
          { label: "Neotevřeš a zavoláš dospělého.", result: "Neotevřít je správně.", lesson: "Cizímu člověku se neotvírá. Zavolej dospělého." },
          { label: "Otevřeš dveře.", result: "Dveře se cizímu člověku neotvírají.", lesson: "Neotvírej. Zavolej dospělého." },
          { label: "Podíváš se kukátkem.", result: "Kukátko je dobré, ale dveře neotvírej.", lesson: "Podívat se můžeš, ale neotvírej." },
        ],
      },
      {
        question: "Ten člověk říká, že nese balíček. Co uděláš?",
        options: [
          { label: "Řekneš, že tu nikdo není, a zavoláš dospělého.", result: "Dospělý poradí.", lesson: "Balíček počká na dospělého." },
          { label: "Otevřeš a balíček vezmeš.", result: "Dveře se neotvírají.", lesson: "Neotvírej. Balíček počká." },
        ],
      },
      {
        question: "Ten člověk zvoní znovu. Co uděláš?",
        options: [
          { label: "Neotevřeš a zavoláš 112, když se bojíš.", result: "Zavolat 112 je v pořádku, když se bojíš.", lesson: "Když se bojíš, volej 112." },
          { label: "Otevřeš, aby přestal zvonit.", result: "Otevření nepomůže.", lesson: "Neotvírej. Zavolej dospělého." },
        ],
      },
    ],
  },
];
