/**
 * Rozhodovací příběhy — 30 příběhů, větvený model (1.18.24).
 * Jiří 13. 12. 2026: „Ty rozhodovací příběhy chce taky kompletně
 * přepracovat." Každý příběh je graf uzlů: 3 hlavní kroky,
 * bezpečná volba vede dál, riziková volba na odbočku s následkem
 * a jemným návratem na bezpečnou cestu. Žádná volba není prohra.
 * Obsah podle návrhu 50 scénářů a českých statistik
 * (navrh-50-scenaru-2026-12-13.md), obecné osoby, klid bez strachu.
 * Obsah čeká na odbornou revizi (zdraví / požární bezpečnost).
 */

import type { DecisionStory } from "./learning185";

export const DECISION_STORIES: DecisionStory[] = [
  {
    "id": "R01",
    "title": "Někdo se dusí",
    "topic": "zdraví",
    "icon": "health",
    "situation": "Jíš s někým. Ten člověk najednou nemůže mluvit, drží se za krk a těžce dýchá.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Něco mu zaskočilo. Potřebuje pomoc dospělého.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Někdo dospělý může pomoct a dispečer ti řekne, co dál. Zůstaň u telefonu.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Dáš mu napít vody",
            "result": "Pití zaskočené jídlo neuvolní a může vadit. Nic do pusy nepatří.",
            "next": "d1a"
          },
          {
            "label": "Počkáš, až to přejde",
            "result": "Čekání nepomůže. Ten člověk pořád těžce dýchá.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ten člověk pořád nemůže mluvit.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Plácneš ho silně do zad",
            "result": "Naslepo se neplácá. Může to uškodit a dispečer o tom neví.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Ten člověk se pořád drží za krk.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Tak je to bezpečné. Dispečer tě povede krok za krokem.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Nic se nezměnilo. Ten člověk těžce dýchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Odejdeš hledat pomoc ven",
            "result": "Venku nemusíš nikoho hned najít a ten člověk zůstane sám.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Venku nikoho nevidíš. Ten člověk je pořád uvnitř.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a zavoláš 155",
            "result": "Dobře. Telefon máš u sebe a dispečer ti poradí.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dispečer se ptá na stav toho člověka.",
        "question": "Co vidíš? Kašle ten člověk?",
        "options": [
          {
            "label": "Nekašle a nemůže mluvit",
            "result": "Dobře, že to říkáš přesně. Dispečer podle toho řekne dospělému, co dělat.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Kašle a může trochu mluvit",
            "result": "Kašel je dobrá zpráva. Řekni to dispečerovi, poradí ti dál.",
            "next": "d2a"
          },
          {
            "label": "Nevím, nepoznám to",
            "result": "Nevím je v pořádku. Dispečer ti pomůže se podívat.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Ten člověk kašle. Kašel může zaskočené jídlo uvolnit.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Povzbudíš ho ke kašli",
            "result": "Přesně tak ti poradí i dispečer. Sleduj, jestli se dýchání zlepšuje.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Dáš mu napít vody",
            "result": "Při kašli se pít nedává. Kašel potřebuje klid a čas.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Ten člověk pořád kašle.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Povzbudíš ho ke kašli a sleduješ",
            "result": "Dobře. Změny říkej dispečerovi.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Dispečer se ptá jednodušeji: slyšíš kašel?",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Posloucháš a řekneš, co slyšíš",
            "result": "Výborně. I tohle dispečerovi pomůže rozhodnout, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Položíš telefon",
            "result": "Když telefon položíš, dispečer ti nemůže poradit.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Ten člověk pořád těžce dýchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš číslo 155",
            "result": "Dobře. Dispečer se bude ptát pomalu, krok za krokem.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se ptá, kde přesně jste.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řekneš adresu a zůstaneš na lince",
            "result": "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Dispečer zůstane s tebou, dokud ti neřekne jinak.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Položíš telefon a odejdeš",
            "result": "Dispečer pak neví, kde jste ani jak se stav mění.",
            "next": "d3a"
          },
          {
            "label": "Zkusíš pomoct bez dispečera",
            "result": "Bez dispečera a dospělého může pomoc uškodit.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Ten člověk pořád potřebuje pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš a řekneš adresu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Počkáš potichu bez telefonu",
            "result": "Čekání bez volání nikomu nepomůže.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Nic se nemění. Telefon máš v ruce.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš adresu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Dispečer je pořád na lince a čeká.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Saháš mu do pusy",
            "result": "Do pusy se nesahá. Může to uškodit.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Ten člověk pořád těžce dýchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Nic do pusy, ani pití.",
      "Kašle? Povzbuď kašel a řekni to dispečerovi.",
      "Zavolej dospělého a 155, zůstaň na lince."
    ],
    "defaultVisible": true,
    "review": [
      "health"
    ]
  },
  {
    "id": "R02",
    "title": "Někdo se topí",
    "topic": "zdraví",
    "icon": "leaf",
    "situation": "Jsi u rybníka. Někdo ve vodě volá o pomoc a nemůže se dostat ke břehu.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Voda je hluboká. Tvoje bezpečí je první.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Křičíš o pomoc a voláš 112",
            "result": "Někdo dospělý tě může slyšet a dispečer ti řekne, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Skočíš do vody za ním",
            "result": "Ve vodě by ses mohl/a dostat do potíží taky. Dva lidé v potížích pomoc ztíží.",
            "next": "d1a"
          },
          {
            "label": "Odejdeš pryč",
            "result": "Nikdo by nevěděl, že ten člověk potřebuje pomoc.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Jsi pořád na břehu a ten člověk volá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstaneš na břehu a voláš 112",
            "result": "Dobrá volba. Na břehu jsi v bezpečí a můžeš pomáhat hlasem.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Vlezeš do vody po kolena",
            "result": "I u břehu může být dno kluzké a voda hluboká.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Dno klouže a voda je studená.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se na břeh a voláš 112",
            "result": "Dobře. Ze břehu pomáháš bezpečně.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ten člověk je pořád ve vodě a volá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se na břeh a voláš 112",
            "result": "Dobrá volba. Dispečer ti řekne, co dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Čekáš potichu opodál",
            "result": "Čekání potichu nikomu nepomůže. Hlas a telefon pomůžou.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Ten člověk pořád volá o pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Křičíš o pomoc a voláš 112",
            "result": "Dobře. Tvůj hlas je teď velká pomoc.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dispečer se ptá, co vidíš u vody.",
        "question": "Je blízko něco, co plave?",
        "options": [
          {
            "label": "Nic takového tu není",
            "result": "Dobře, že to říkáš. Dispečer ti řekne, co dělat bez pomůcky.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Je tu kruh, co plave",
            "result": "To je užitečná zpráva pro dispečera. Ze břehu se dá hodit.",
            "next": "d2a"
          },
          {
            "label": "Je tu dlouhá větev",
            "result": "Větev může ze břehu pomoct. Řekni to dispečerovi.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Dispečer říká: zůstaň na břehu, kruh hoď blízko toho člověka.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Hodíš kruh ze břehu",
            "result": "Kruh může toho člověka podržet nad vodou. Ty zůstáváš v bezpečí na břehu.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Vlezeš s kruhem do vody",
            "result": "Ve vodě by ses mohl/a dostat do potíží taky.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Ten člověk pořád volá a drží se nad vodou.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Hodíš kruh ze břehu",
            "result": "Dobře. Ze břehu je to bezpečné.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Dispečer říká: lehni si na břeh a větev podej, ať nespadneš.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Lehneš si a podáš větev",
            "result": "Ten člověk se může větve chytit. Ty zůstáváš na břehu.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Stojíš na kraji a natahuješ se",
            "result": "Na kraji můžeš uklouznout do vody.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Břeh je kluzký. Ten člověk se natahuje k větvi.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Lehneš si a podáš větev",
            "result": "Dobře. Vleže jsi na břehu pevněji.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se ptá, kde přesně jste a co se děje teď.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řekneš místo a zůstaneš na lince",
            "result": "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň na břehu a mluv na toho člověka klidně.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odejdeš domů",
            "result": "Ten člověk by zůstal sám a dispečer by nevěděl, co se děje.",
            "next": "d3a"
          },
          {
            "label": "Položíš telefon",
            "result": "Když telefon položíš, dispečer ti nemůže poradit.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Ten člověk pořád potřebuje pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstaneš na břehu a voláš 112",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Čekáš potichu opodál",
            "result": "Čekání potichu nikomu nepomůže.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Telefon máš v ruce. Ten člověk volá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 112 a řekneš místo",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Dispečer čeká na tvoje informace.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš a řekneš místo",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Jdeš blíž k vodě",
            "result": "Blízko vody můžeš uklouznout. Břeh je bezpečnější.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Břeh klouže. Zůstaň dál od vody.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 112 a řekneš místo",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Do vody za nikým neskákej.",
      "Křič o pomoc a volej 112.",
      "Kruh nebo větev jen ze břehu."
    ],
    "defaultVisible": true,
    "review": [
      "health"
    ]
  },
  {
    "id": "R03",
    "title": "Alergická reakce po včele",
    "topic": "zdraví",
    "icon": "leaf",
    "situation": "Někdo dostal žihadlo od včely. Místo otéká, ten člověk těžce dýchá a točí se mu hlava.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Těžké dýchání po žihadle je vážné. Potřebuje dospělého.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Někdo dospělý může pomoct a dispečer ti řekne, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Řekneš, ať to rozdýchá",
            "result": "Rozdýchání otok nezastaví. Ten člověk potřebuje dospělého.",
            "next": "d1a"
          },
          {
            "label": "Dáš mu napít vody",
            "result": "Voda alergii nezastaví a při těžkém dýchání může vadit.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ten člověk pořád těžce dýchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Čekáš, až otok zmizí",
            "result": "Otok sám rychle nezmizí a dýchání se může zhoršit.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Otok je pořád větší a dýchání těžké.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Tak je to bezpečné. Dispečer tě povede krok za krokem.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ten člověk vodu nechce a těžce dýchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Hledáš v batohu nějaký lék",
            "result": "Léky dává jen dospělý nebo lékař. Sám/sama je nedávej.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Ten člověk pořád těžce dýchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobře. Dispečer ví, co je potřeba.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dispečer se ptá na dýchání.",
        "question": "Jak ten člověk dýchá?",
        "options": [
          {
            "label": "Těžce, sotva popadá dech",
            "result": "Dobře, že to říkáš přesně. Dispečer podle toho řekne, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Dýchá dobře, jen otéká ruka",
            "result": "Dobrá zpráva. I tak to řekni dispečerovi, stav se může měnit.",
            "next": "d2a"
          },
          {
            "label": "Nevím, nepoznám to",
            "result": "Nevím je v pořádku. Dispečer ti pomůže dýchání poznat.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Ten člověk dýchá dobře, ale otok roste.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Sleduješ dýchání a říkáš změny",
            "result": "Přesně tak. Když se dýchání zhorší, dispečer to hned ví.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Odejdeš, když dýchá dobře",
            "result": "Stav se může změnit. Sám ho nenechávej.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Otok pořád roste. Ten člověk je sám.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a sleduješ dýchání",
            "result": "Dobře. Změny říkej dispečerovi.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Dispečer se ptá jednodušeji: slyšíš pískání při dechu?",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Posloucháš a řekneš, co slyšíš",
            "result": "Výborně. I tohle dispečerovi pomůže rozhodnout, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Položíš telefon",
            "result": "Když telefon položíš, dispečer ti nemůže poradit.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Ten člověk pořád těžce dýchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš číslo 155",
            "result": "Dobře. Dispečer se bude ptát pomalu, krok za krokem.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se ptá, jestli má ten člověk speciální pero na alergii.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Zeptáš se a odpověď řekneš dispečerovi",
            "result": "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Lék použije jen dospělý podle dispečera.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Dáš mu lék z batohu",
            "result": "Léky dává jen dospělý podle dispečera. Sám/sama je nedávej.",
            "next": "d3a"
          },
          {
            "label": "Položíš telefon a odejdeš",
            "result": "Dispečer pak neví, kde jste ani jak se stav mění.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Dispečer je pořád na lince a čeká.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš dispečerovi, co jsi našel/našla",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Schováš lék a nic neřekneš",
            "result": "Dispečer potřebuje vědět všechno, co se stalo.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Ten člověk pořád těžce dýchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš dispečerovi pravdu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Ten člověk pořád potřebuje pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš a řekneš, kde jste",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Čekáš potichu bez telefonu",
            "result": "Čekání bez volání nikomu nepomůže.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Telefon máš v ruce. Dýchání je pořád těžké.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš, kde jste",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Těžké dýchání po žihadle = volej 155.",
      "Léky dává jen dospělý podle dispečera.",
      "Sleduj dýchání a říkej změny."
    ],
    "defaultVisible": true,
    "review": [
      "health"
    ]
  },
  {
    "id": "R04",
    "title": "Zlomenina po pádu z kola",
    "topic": "zdraví",
    "icon": "person",
    "situation": "Někdo spadl z kola. Drží se za ruku, ruka bolí a vypadá jinak než druhá.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ten člověk sedí na zemi a pláče. Ruku si drží.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého",
            "result": "Někdo dospělý může pomoct. Ruku nech v klidu, jak ji drží.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Pomůžeš mu vstát",
            "result": "Vstávání může bolet víc. Nech ho sedět.",
            "next": "d1a"
          },
          {
            "label": "Řekneš, ať rukou hýbe",
            "result": "Hýbání bolí a může to zhoršit. Bolavá ruka patří do klidu.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ten člověk pořád sedí a drží si ruku.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Necháš ho sedět a voláš dospělého",
            "result": "Dobrá volba. V klidu ho bolest tolik netrápí.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Taháš ho za druhou ruku",
            "result": "Tahání bolí a může to zhoršit. Nech ho sedět.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Ten člověk pláče a ruku si pořád drží.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Necháš ho sedět a voláš dospělého",
            "result": "Dobře. Dospělý ví, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ruka bolí při každém pohybu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Necháš ruku v klidu a voláš dospělého",
            "result": "Dobrá volba. Klid ruce pomáhá.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Narovnáš mu ruku silou",
            "result": "Silou se ruka nenarovnává. Může to hodně bolet.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Ten člověk si ruku drží a nechce s ní hýbat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Necháš ruku v klidu a voláš dospělého",
            "result": "Dobře. Dospělý ví, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dospělý tu ještě není. Podívej se na toho člověka.",
        "question": "Co vidíš?",
        "options": [
          {
            "label": "Ruka bolí, ale nekrvácí",
            "result": "Dobrá zpráva. Ruku nech v klidu, jak ji drží.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Z ruky teče krev",
            "result": "To je důležitá zpráva. Krvácení patří do volání na 155.",
            "next": "d2a"
          },
          {
            "label": "Bolí ho i hlava",
            "result": "Bolest hlavy po pádu je důležitá zpráva pro dispečera.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Z ruky teče krev a dospělý tu není.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Tlačíš čistou látkou a voláš 155",
            "result": "Přesně tak ti poradí i dispečer. Látku nepouštěj.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Opláchneš ránu vodou z láhve",
            "result": "Voda krvácení nezastaví. Čistá látka a tlak pomůžou víc.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Krev pořád teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Tlačíš čistou látkou a voláš 155",
            "result": "Dobře. Dispečer tě povede dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Ten člověk sedí a říká, že ho bolí hlava.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Necháš ho sedět a voláš 155",
            "result": "Dobře. Dispečerovi řekni o ruce i o hlavě.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Pomůžeš mu jít domů",
            "result": "Chůze po pádu může bolet a hlava se může motat.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Ten člověk je bledý a radši sedí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Necháš ho sedět a voláš 155",
            "result": "Dobře. Dispečer ví, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dospělý tu pořád není. Ten člověk sedí a čeká s tebou.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš, kde jste",
            "result": "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u něj a mluv klidně.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odvezeš ho domů na kole",
            "result": "Jízda s bolavou rukou by bolela a může být nebezpečná.",
            "next": "d3a"
          },
          {
            "label": "Čekáš bez volání",
            "result": "Čekání bez volání nikomu nepomůže.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Ten člověk na kolo nechce, ruka ho bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš, kde jste",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Vedeš ho pěšky domů",
            "result": "Chůze může bolet a hlava se může motat.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Ten člověk radši sedí na místě.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš, kde jste",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Nic se nemění a ruka pořád bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš, kde jste",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odejdeš hledat pomoc ven",
            "result": "Venku nemusíš nikoho hned najít a ten člověk zůstane sám.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Venku nikoho nevidíš. Telefon máš u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a zavoláš 155",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Bolavou ruku nech v klidu.",
      "Nehýbej s ní a nepomáhej vstávat.",
      "Zavolej dospělého, bez něj 155."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R05",
    "title": "Otrava léky",
    "topic": "zdraví",
    "icon": "shield",
    "situation": "Někdo snědl léky z krabičky. Je mu špatně a bolí ho břicho.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Snědené léky můžou být nebezpečné. Potřebuje dospělého.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Někdo dospělý může pomoct a dispečer ti řekne, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Dáš mu napít mléka",
            "result": "Mléko nepomůže a může to zhoršit. Nic se nedává pít.",
            "next": "d1a"
          },
          {
            "label": "Počkáš, až mu bude líp",
            "result": "Čekání nepomůže. Léky můžou působit dál.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Tomu člověku je pořád špatně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Dáš mu napít vody",
            "result": "Ani voda nepomůže. Pít se nic nedává.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Břicho ho pořád bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Tak je to bezpečné. Dispečer tě povede krok za krokem.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Líp mu není. Je mu pořád špatně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Schováš krabičku od léků",
            "result": "Krabička je důležitá. Dispečer potřebuje vědět, co to bylo.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Krabička leží na stole. Tomu člověku je špatně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobře. Krabičku nech u sebe pro dospělého.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dispečer se ptá na krabičku od léků.",
        "question": "Co vidíš na krabičce?",
        "options": [
          {
            "label": "Přečteš název z krabičky",
            "result": "Název dispečerovi hodně pomůže. Krabičku si nech u sebe.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Krabičku nemůžeš najít",
            "result": "I to je důležitá zpráva. Dispečer se zeptá jinak.",
            "next": "d2a"
          },
          {
            "label": "Nevíš, kolik toho snědl",
            "result": "Nevím je v pořádku. Dispečer potřebuje pravdu, ne odhad.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Krabička nikde není. Dispečer čeká na lince.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš to a popíšeš léky",
            "result": "Popis dispečerovi pomůže. Barva a tvar taky.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Hledáš krabičku a pokládáš telefon",
            "result": "Když telefon položíš, dispečer ti nemůže poradit.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Tomu člověku je pořád špatně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš a popíšeš léky",
            "result": "Dobře. Dispečer se bude ptát pomalu.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Dispečer se ptá, jestli víš aspoň přibližně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš, že to opravdu nevíš",
            "result": "Přesně tak. Poctivé nevím dispečerovi pomůže.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Vymyslíš si počet",
            "result": "Vymyšlený počet může dispečera zmást. Pravda pomáhá víc.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Dispečer se ptá znovu a klidně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš, že to opravdu nevíš",
            "result": "Dobře. Nevím je poctivá odpověď.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer ti řekne, co dělat dál, a ptá se, kde jste.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Poslechneš dispečera a zůstaneš na lince",
            "result": "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Krabičku ukážeš dospělému.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Zkusíš vyvolat zvracení",
            "result": "Zvracení se nikdy nevyvolává. Může to uškodit.",
            "next": "d3a"
          },
          {
            "label": "Dáš mu další lék",
            "result": "Další lék může uškodit. Léky dává jen dospělý podle dispečera.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Dispečer je pořád na lince a čeká.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Dáš mu napít vody",
            "result": "Pít se nic nedává. Poslechni dispečera.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Tomu člověku je pořád špatně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Dispečer čeká na tvoje informace.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš dispečerovi, co se stalo",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Položíš telefon a odejdeš",
            "result": "Dispečer pak neví, kde jste ani jak se stav mění.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Ten člověk pořád potřebuje pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš a řekneš, kde jste",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Po snědených lécích volej dospělého a 155.",
      "Krabičku neschovávej, ukaž ji dospělému.",
      "Nic nedávej pít a nevyvolávej zvracení."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R06",
    "title": "Epileptický záchvat",
    "topic": "zdraví",
    "icon": "calm",
    "situation": "Někdo vedle tebe spadne na zem a třese se. Nereaguje, když na něj mluvíš.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ten člověk se třese a nereaguje. Potřebuje dospělého.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Někdo dospělý může pomoct a dispečer ti řekne, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Chytíš ho a držíš ho",
            "result": "Držení nepomůže a může to ublížit. Třesení samo skončí.",
            "next": "d1a"
          },
          {
            "label": "Dáš mu něco do pusy",
            "result": "Do pusy se nic nedává. Může to uškodit.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ten člověk se pořád třese.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pustíš ho a voláš dospělého a 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Držíš ho ještě pevněji",
            "result": "Pevné držení nepomůže. Pust ho a volej pomoc.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Třesení pořád pokračuje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pustíš ho a voláš dospělého a 155",
            "result": "Tak je to bezpečné. Dispečer tě povede dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ten člověk se pořád třese a nereaguje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nic mu nedáváš a voláš 155",
            "result": "Dobrá volba. Do pusy nic nepatří.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Saháš mu do pusy",
            "result": "Do pusy se nesahá. Může to uškodit tobě i jemu.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Třesení pořád pokračuje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobře. Dispečer ví, co je potřeba.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dispečer se ptá, co se děje teď.",
        "question": "Co vidíš?",
        "options": [
          {
            "label": "Pořád se třese",
            "result": "Dobře, že to říkáš přesně. Sleduj, jak dlouho to trvá, a říkej změny.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Třesení skončilo, je zmatený",
            "result": "To je důležitá zpráva. Po záchvatu bývá člověk zmatený a unavený.",
            "next": "d2a"
          },
          {
            "label": "Kolem leží tvrdé věci",
            "result": "To je důležitá zpráva. Tvrdé věci kolem můžou zranit.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Ten člověk je zmatený a pomalu se probírá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Mluvíš klidně a zůstaneš u něj",
            "result": "Klidný hlas pomůže. Řekni mu, že jsi u něj a voláš pomoc.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Odejdeš, když už je po všem",
            "result": "Zmatený člověk by zůstal sám. Sám ho nenechávej.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Ten člověk je pořád zmatený a unavený.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a mluvíš klidně",
            "result": "Dobře. Klid a tvoje přítomnost pomůžou.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Kolem toho člověka leží tvrdé věci.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odsuneš věci dál od něj",
            "result": "Přesně tak. Kolem něj má být bezpečno.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Přesuneš toho člověka jinam",
            "result": "Člověka při záchvatu nepřesouvej. Odsuň radši věci.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Ten člověk se pořád třese na místě.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odsuneš věci dál od něj",
            "result": "Dobře. Kolem něj je teď bezpečněji.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se ptá, kde přesně jste.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řekneš adresu a zůstaneš na lince",
            "result": "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u něj a říkej dispečerovi změny.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Položíš telefon a odejdeš",
            "result": "Dispečer pak neví, kde jste ani jak se stav mění.",
            "next": "d3a"
          },
          {
            "label": "Dáš mu napít vody",
            "result": "Pít se dává, až to řekne dispečer nebo dospělý. Teď ne.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Ten člověk pořád potřebuje pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš a řekneš adresu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Čekáš potichu bez telefonu",
            "result": "Čekání bez volání nikomu nepomůže.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Telefon máš v ruce. Ten člověk je zmatený.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš adresu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Dispečer je pořád na lince a čeká.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Dáš mu něco sníst",
            "result": "Jíst se dává, až to řekne dispečer nebo dospělý. Teď ne.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Ten člověk je pořád zmatený.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Nic do pusy a člověka nedrž.",
      "Odsuň tvrdé věci a sleduj čas.",
      "Zavolej dospělého a 155."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R07",
    "title": "Silné krvácení",
    "topic": "zdraví",
    "icon": "health",
    "situation": "Někdo se řízl a z rány teče hodně krve. Ten člověk je bledý.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Krev teče hodně. Ten člověk se bojí a je bledý.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Někdo dospělý může pomoct a dispečer ti řekne, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Utíkáš pro vodu",
            "result": "Voda krvácení nezastaví. Zůstaň u něj a volej pomoc.",
            "next": "d1a"
          },
          {
            "label": "Řekneš, ať to rozdýchá",
            "result": "Rozdýchání krvácení nezastaví. Potřebuje dospělého.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Krev pořád teče a ten člověk je sám.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a voláš dospělého a 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Hledáš vodu dál od něj",
            "result": "Voda nepomůže a ten člověk zůstává sám.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Krev pořád teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a voláš dospělého a 155",
            "result": "Tak je to bezpečné. Dispečer tě povede dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Krev pořád teče a ten člověk je bledý.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Dáš na ránu hlínu",
            "result": "Hlína do rány nepatří. Patří tam jen čistá látka.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Krev pořád teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobře. Dispečer ví, co je potřeba.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dispečer ti řekne, ať na ránu tlačíš čistou látkou.",
        "question": "Co se děje s látkou?",
        "options": [
          {
            "label": "Látka rychle prosakuje krví",
            "result": "Řekni to dispečerovi a dál tlač. Nepouštěj.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Krvácení pomalu zpomaluje",
            "result": "Dobrá zpráva. I tak to řekni dispečerovi a dál tlač.",
            "next": "d2a"
          },
          {
            "label": "Ten člověk je bledý a motá se",
            "result": "To je důležitá zpráva pro dispečera. Řekni mu to hned.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Krvácení zpomaluje, látku držíš na ráně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Dál tlačíš a nepouštíš",
            "result": "Přesně tak. Tlak pomáhá krvácení zastavit.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Sundáš látku a podíváš se",
            "result": "Sundání může krvácení znovu rozjet. Látku nech na ráně.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Krev zase teče víc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu tlačíš a nepouštíš",
            "result": "Dobře. Tlak drž dál a říkej změny dispečerovi.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Ten člověk je bledý a motá se mu hlava.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžeš mu sednout a řekneš to dispečerovi",
            "result": "Vsedě se mu hlava motá míň. Tlak na ránu drž dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Necháš ho stát a odejdeš",
            "result": "Stát s motající se hlavou je nebezpečné. Sám ho nenechávej.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Ten člověk se drží stěny a je bledý.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžeš mu sednout a voláš dispečerovi",
            "result": "Dobře. Vsedě je bezpečněji a tlak drž dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se ptá, kde přesně jste.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řekneš adresu a zůstaneš na lince",
            "result": "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Tlak na ránu drž dál.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Položíš telefon a odejdeš",
            "result": "Dispečer pak neví, kde jste ani jak se stav mění.",
            "next": "d3a"
          },
          {
            "label": "Pustíš látku a odejdeš",
            "result": "Bez tlaku může krvácení znovu zesílit.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Ten člověk pořád potřebuje pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš a řekneš adresu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Čekáš potichu bez telefonu",
            "result": "Čekání bez volání nikomu nepomůže.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Telefon máš v ruce. Krev pořád teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš adresu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Krvácení zase sílí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu tlačíš a voláš dispečerovi",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Opláchneš ránu vodou",
            "result": "Voda krvácení nezastaví. Čistá látka a tlak pomůžou víc.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Krev pořád teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Tlačíš čistou látkou a voláš 155",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Tlač čistou látkou a nepouštěj.",
      "Volej dospělého a 155.",
      "Říkej dispečerovi, co vidíš."
    ],
    "defaultVisible": true,
    "review": [
      "health"
    ]
  },
  {
    "id": "R08",
    "title": "Popálenina",
    "topic": "zdraví",
    "icon": "home",
    "situation": "Někdo se opařil horkou vodou z konvice. Ruka je červená a bolí.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ruka je červená a hodně bolí. Potřebuje dospělého.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého",
            "result": "Někdo dospělý může pomoct. Nic na ruku nemaž.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Namažeš to krémem",
            "result": "Krém na popáleninu nepatří. Může to zhoršit.",
            "next": "d1a"
          },
          {
            "label": "Dáš na to led",
            "result": "Led na popáleninu nepatří. Může kůži poškodit víc.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ruka pořád bolí a je červená.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého",
            "result": "Dobrá volba. Dospělý ví, co s popáleninou dělat.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Namažeš to ještě mastí",
            "result": "Ani mast na popáleninu nepatří. Nic se nemaž.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Ruka pořád bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého",
            "result": "Tak je to bezpečné. Dospělý ti řekne, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Led studí a ruka pořád bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Led sundáš a voláš dospělého",
            "result": "Dobrá volba. Dospělý ví, co s popáleninou dělat.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Přidáš ještě víc ledu",
            "result": "Víc ledu kůži poškodí víc. Led na popáleninu nepatří.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Ruka pořád bolí a je červená.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Led sundáš a voláš dospělého",
            "result": "Dobře. Dospělý ti řekne, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dospělý tu ještě není. Podívej se na ruku.",
        "question": "Co vidíš?",
        "options": [
          {
            "label": "Ruka je červená a bolí",
            "result": "Řekni to dospělému, až přijde. Nic na to nemaž.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Popálenina je velká",
            "result": "Velká popálenina je vážná. Patří do volání na 155.",
            "next": "d2a"
          },
          {
            "label": "Oblečení se na ruku lepí",
            "result": "To je důležitá zpráva. Přilepené oblečení se nestrhává.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Popálenina je velká a hodně bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš, co vidíš",
            "result": "Přesně tak. Dispečer ti řekne, co dělat dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Čekáš bez volání",
            "result": "Čekání bez volání nikomu nepomůže.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Ruka pořád hodně bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš, co vidíš",
            "result": "Dobře. Dispečer tě povede dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Oblečení se na popálenou ruku lepí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Oblečení nestrháváš a voláš dospělého",
            "result": "Přesně tak. Dospělý nebo dispečer řekne, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Strhneš oblečení dolů",
            "result": "Strhávání může kůži poškodit víc. Nech to na dospělém.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Ruka pořád bolí a oblečení se lepí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Oblečení nestrháváš a voláš dospělého",
            "result": "Dobře. Dospělý ví, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dospělý říká: ruku chladíme vlažnou vodou, nic nemažeme.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Pomůžeš podle pokynů dospělého",
            "result": "Zvládl/a jsi to, pomoc dospělého bys úspěšně přivolal/a. Vlažná voda bolest mírní.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Dáš na to mast",
            "result": "Mast na popáleninu nepatří. Poslechni dospělého.",
            "next": "d3a"
          },
          {
            "label": "Odejdeš pryč",
            "result": "Ten člověk by zůstal sám s bolavou rukou.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Dospělý čeká a drží ruku pod vlažnou vodou.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžeš podle pokynů dospělého",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Dáš na to led",
            "result": "Led na popáleninu nepatří. Vlažná voda je správně.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Ruka pořád bolí, vlažná voda teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžeš podle pokynů dospělého",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Ten člověk pořád potřebuje pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a pomůžeš dospělému",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Čekáš potichu opodál",
            "result": "Čekání potichu nikomu nepomůže.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Dospělý tě volá zpátky k ruce.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžeš podle pokynů dospělého",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Na popáleninu nic nemaž a nedávej led.",
      "Chladí se vlažnou vodou podle dospělého.",
      "Velká popálenina = volej 155."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R09",
    "title": "Někdo nereaguje",
    "topic": "zdraví",
    "icon": "person",
    "situation": "Někdo leží na zemi a nereaguje. Voláš na něj, ale nehýbe se a neodpovídá.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ten člověk leží a nereaguje. Potřebuje dospělého.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Někdo dospělý může pomoct a dispečer ti řekne, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zatřeseš s ním silně",
            "result": "Silné třesení nepomůže a může ublížit. Silou se nic neřeší.",
            "next": "d1a"
          },
          {
            "label": "Počkáš, až se probudí",
            "result": "Čekání nepomůže. Ten člověk pořád nereaguje.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ten člověk pořád leží a nereaguje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Křičíš mu do ucha",
            "result": "Křik nepomůže. Pomůže volání dospělého a 155.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Ten člověk pořád nereaguje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Tak je to bezpečné. Dispečer tě povede krok za krokem.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Nic se nemění. Ten člověk pořád nereaguje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého a číslo 155",
            "result": "Dobrá volba. Dispečer ti řekne, co máš dělat dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Odejdeš hledat pomoc ven",
            "result": "Venku nemusíš nikoho hned najít a ten člověk zůstane sám.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Venku nikoho nevidíš. Telefon máš u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a zavoláš 155",
            "result": "Dobře. Dispečer ti poradí, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dispečer se ptá na dýchání.",
        "question": "Co vidíš? Dýchá ten člověk?",
        "options": [
          {
            "label": "Nevím, nepoznám to",
            "result": "Nevím je v pořádku. Dispečer ti pomůže dýchání poznat.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Hrudník se pravidelně zvedá",
            "result": "Dobrá zpráva, řekni to dispečerovi. Dýchání sleduj dál.",
            "next": "d2a"
          },
          {
            "label": "Nedýchá, nebo jen lapá",
            "result": "Řekni to dispečerovi hned. Povede tě krok za krokem.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Ten člověk dýchá, ale pořád nereaguje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Sleduješ dýchání a říkáš změny",
            "result": "Přesně tak. Když se dýchání změní, dispečer to hned ví.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Odejdeš, když dýchá",
            "result": "Dýchání se může změnit. Sám ho nenechávej.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Ten člověk pořád leží a nereaguje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátíš se a sleduješ dýchání",
            "result": "Dobře. Změny říkej dispečerovi.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Dispečer tě vede a může se zeptat na AED v okolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Dispečer říká, co dělat, a zůstává s tebou.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Zkusíš pomoct bez dispečera",
            "result": "Bez dispečera a dospělého může pomoc uškodit. Nech se vést.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Dispečer je pořád na lince a čeká.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Dispečer tě povede dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se ptá, kde přesně jste.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řekneš adresu a zůstaneš na lince",
            "result": "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Dispečer zůstane s tebou, dokud ti neřekne jinak.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Položíš telefon a odejdeš",
            "result": "Dispečer pak neví, kde jste ani jak se stav mění.",
            "next": "d3a"
          },
          {
            "label": "Dáš mu napít vody",
            "result": "Člověku, který nereaguje, se nic nedává pít. Může to uškodit.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Ten člověk pořád potřebuje pomoc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Znovu zavoláš a řekneš adresu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Čekáš potichu bez telefonu",
            "result": "Čekání bez volání nikomu nepomůže.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Telefon máš v ruce. Ten člověk nereaguje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš 155 a řekneš adresu",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Dispečer je pořád na lince a čeká.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Dáš mu něco sníst",
            "result": "Člověku, který nereaguje, se nic nedává jíst. Může to uškodit.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Ten člověk pořád nereaguje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Poslechneš dispečera krok za krokem",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Když někdo nereaguje, volej 155.",
      "Řekni, jestli dýchá. Nevím je v pořádku.",
      "Dispečer tě povede, zůstaň na lince."
    ],
    "defaultVisible": true,
    "review": [
      "health"
    ]
  },
  {
    "id": "R10",
    "title": "Pořezání nožem",
    "topic": "zdraví",
    "icon": "health",
    "situation": "Někdo se pořezal nožem při krájení. Z prstu teče krev.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Nůž leží na prkénku. Z prstu teče krev.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavoláš dospělého",
            "result": "Někdo dospělý se podívá, jak moc prst krvácí.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Dáš na to náplast",
            "result": "Náplast přijde na řadu až po dospělém. Nejdřív ho zavolej.",
            "next": "d1a"
          },
          {
            "label": "Opláchneš to a nic neřekneš",
            "result": "I malé říznutí má dospělý vědět. Řekni mu to.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Krev pořád teče a náplast nedrží.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého",
            "result": "Dobrá volba. Dospělý ví, co s prstem dělat.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Přidáš další náplast",
            "result": "Další náplast krvácení nezastaví. Zavolej dospělého.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Krev pořád teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavoláš dospělého",
            "result": "Tak je to bezpečné. Dospělý ti řekne, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Prst pořád krvácí a nikdo o tom neví.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš to dospělému",
            "result": "Dobrá volba. Dospělý se na prst podívá.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Schováš prst a mlčíš",
            "result": "Mlčení nepomůže. Říznutí má dospělý vědět.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Krev pořád teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš to dospělému",
            "result": "Dobře. Dospělý ví, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dospělý tu ještě není. Podívej se na prst.",
        "question": "Kolik krve teče?",
        "options": [
          {
            "label": "Jen trochu, pomalu",
            "result": "Dobrá zpráva. Čistou látkou jemně přitlač a čekej na dospělého.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Hodně a rychle",
            "result": "To je důležitá zpráva. Hodně krve patří do volání na 155.",
            "next": "d2a"
          },
          {
            "label": "Nevím, nepoznám to",
            "result": "Nevím je v pořádku. Čistá látka a dospělý pomůžou.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Krev teče hodně a rychle.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Tlačíš čistou látkou a voláš 155",
            "result": "Přesně tak ti poradí i dispečer. Látku nepouštěj.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Opláchneš to vodou a čekáš",
            "result": "Voda krvácení nezastaví. Čistá látka a tlak pomůžou víc.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Krev pořád teče hodně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Tlačíš čistou látkou a voláš 155",
            "result": "Dobře. Dispečer tě povede dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Krev teče a nevíš, jestli hodně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Tlačíš čistou látkou a voláš dospělého",
            "result": "Přesně tak. Dospělý se na prst podívá a rozhodne.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Nic neděláš a čekáš",
            "result": "Čekání bez tlaku krvácení nezastaví.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Krev pořád teče.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Tlačíš čistou látkou a voláš dospělého",
            "result": "Dobře. Dospělý ví, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dospělý je u vás a dívá se na prst.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řekneš, co se stalo, a pomůžeš",
            "result": "Zvládl/a jsi to, pomoc dospělého bys úspěšně přivolal/a. Dospělý prst ošetří.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odejdeš a nic neřekneš",
            "result": "Dospělý potřebuje vědět, co se stalo. Řekni mu to.",
            "next": "d3a"
          },
          {
            "label": "Vezmeš nůž do ruky",
            "result": "Nůž nech ležet. Patří do ruky jen dospělému.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Dospělý se ptá, co se stalo.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš, co se stalo",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Mlčíš a krčíš rameny",
            "result": "Mlčení dospělému nepomůže. Řekni, co víš.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Dospělý klidně čeká na odpověď.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řekneš, co se stalo",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Nůž je ostrý a prst pořád krvácí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nůž necháš ležet a pomůžeš dospělému",
            "result": "Přesně tak. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Ukrojíš další kousek",
            "result": "Krájení teď nepatří do tvých rukou. Nech to na dospělém.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Dospělý ošetřuje prst a čeká na tebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nůž necháš ležet a pomůžeš dospělému",
            "result": "Dobře. Pomoc bys takhle úspěšně přivolal/a.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Pořezání vždy řekni dospělému.",
      "Tlač čistou látkou, když teče krev.",
      "Hodně krve = volej 155."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R11",
    "title": "Kousnutí psem",
    "topic": "zdraví",
    "icon": "health",
    "situation": "Pes tě kousne do ruky. Ruka bolí a trochu krvácí.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Pes stojí kousek od tebe.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zůstanu klidně stát a zavolám dospělého",
            "result": "Klidný postoj psa neplaší. Někdo dospělý tě vyslechne a poradí ti.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Uteču pryč od psa",
            "result": "Běh může psa přimět běžet za tebou. Zastav se a stůj klidně.",
            "next": "d1a"
          },
          {
            "label": "Opláchnu ránu a nic neřeknu",
            "result": "Voda ránu očistí, ale dospělý o kousnutí musí vědět.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Pes se zastaví kousek od tebe. Ruka tě pořád bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám někoho dospělého",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Kousnutí se vždy říká dospělému.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Křičím na psa",
            "result": "Křik psa může rozrušit. Klidný hlas je bezpečnější.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Pes couvá, ale pořád je blízko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám někoho dospělého",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Kousnutí se vždy říká dospělému.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Rána je čistší, ale pořád bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám někoho dospělého",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Kousnutí se vždy říká dospělému.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Jdu domů bez dospělého",
            "result": "Bez dospělého nevíš, jestli rána potřebuje ošetření.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Cesta domů je tichá a ruka bolí dál.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám někoho dospělého",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Kousnutí se vždy říká dospělému.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Rozhlédneš se kolem sebe. Poblíž stojí někdo dospělý a pes je dál.",
        "question": "Co vidíš kolem sebe?",
        "options": [
          {
            "label": "Někoho dospělého poblíž",
            "result": "Dobře pozoruješ. Můžeš jít k němu a říct, co se stalo.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Nikoho, půjdu pryč bez pomoci",
            "result": "Podívej se znovu. Někdo dospělý stojí poblíž.",
            "next": "d2a"
          },
          {
            "label": "Jen psa, přiblížím se k němu",
            "result": "K psovi se teď nepřibližuj. Dál od psa je bezpečněji.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Někdo dospělý se dívá tvým směrem.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a řeknu to",
            "result": "Někdo dospělý uvidí ránu a poradí ti. Říct to je správný krok.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Schovám ruku a mlčím",
            "result": "Schovaná rána se sama neukáže. Řekni o ní dospělému.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Ruka pod rukávem pořád bolí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a řeknu to",
            "result": "Někdo dospělý uvidí ránu a poradí ti. Říct to je správný krok.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Pes stojí dál a dívá se jinam.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a řeknu to",
            "result": "Někdo dospělý uvidí ránu a poradí ti. Říct to je správný krok.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Natáhnu k psovi ruku",
            "result": "Ruku k cizímu psovi nenatahuj. Nech psa být.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Pes ustoupí o krok zpět.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a řeknu to",
            "result": "Někdo dospělý uvidí ránu a poradí ti. Říct to je správný krok.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Někdo dospělý se na ránu podívá. Ptá se, jestli pes někomu patří.",
        "question": "Co řekneš?",
        "options": [
          {
            "label": "Popíšu psa a co se stalo",
            "result": "Popis pomůže dospělému rozhodnout, co dál. Když je rána vážná, zavolá se 112.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Řeknu, že se nic nestalo",
            "result": "Bez pravdy dospělý nemůže dobře poradit. Řekni, co se stalo.",
            "next": "d3a"
          },
          {
            "label": "Vymyslím si jiný příběh",
            "result": "Vymyšlený příběh dospělého zmate. Pravda pomůže nejvíc.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Rána pořád bolí a dospělý čeká.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Popíšu, co se stalo",
            "result": "Někdo dospělý ví, co dál. Zvládneš to říct vlastními slovy.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odejdu bez ošetření rány",
            "result": "Rána potřebuje prohlédnout. Zůstaň u dospělého.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Někdo dospělý tě klidně zavolá zpět.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Popíšu, co se stalo",
            "result": "Někdo dospělý ví, co dál. Zvládneš to říct vlastními slovy.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Někdo dospělý se ptá znovu a klidně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Popíšu, co se stalo",
            "result": "Někdo dospělý ví, co dál. Zvládneš to říct vlastními slovy.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Mlčím a nic neřeknu",
            "result": "Mlčení ošetření oddálí. Stačí krátká pravdivá věta.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Můžeš říct jen to, co si pamatuješ.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Popíšu, co se stalo",
            "result": "Někdo dospělý ví, co dál. Zvládneš to říct vlastními slovy.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Před psem stůj klidně, neutíkej.",
      "Kousnutí vždy řekni dospělému.",
      "Nech dospělého ránu prohlédnout."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R12",
    "title": "Úpal a horko",
    "topic": "zdraví",
    "icon": "health",
    "situation": "Je velké horko a slunce svítí. Někdo vedle tebe je červený a bolí ho hlava.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ten člověk říká, že je mu špatně.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu to",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš, co vidíš a slyšíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Nechám toho člověka na slunci",
            "result": "Slunce horko ještě zvětší. Stín je lepší místo.",
            "next": "d1a"
          },
          {
            "label": "Podám studený nápoj a odejdu",
            "result": "Pití může pomoct, ale bez dospělého nevíš, co dál.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ten člověk je pořád na slunci a je mu špatně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám někoho dospělého",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš, co vidíš a slyšíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Řeknu, ať to rozdýchá",
            "result": "Rozdýchání horko nevyřeší. Potřebuje stín a dospělého.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Ten člověk sedí a drží se za hlavu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám někoho dospělého",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš, co vidíš a slyšíš.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ten člověk pije, ale pořád je mu špatně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám někoho dospělého",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš, co vidíš a slyšíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Řeknu, že už je v pořádku",
            "result": "To zatím nevíš. Dospělý to musí posoudit.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Ten člověk pořád vypadá unaveně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám někoho dospělého",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš, co vidíš a slyšíš.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Rozhlédneš se. Blízko je stín pod stromem a lavička.",
        "question": "Co vidíš blízko sebe?",
        "options": [
          {
            "label": "Stín a lavičku blízko",
            "result": "Dobře pozoruješ. Ve stínu je chladněji než na slunci.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Jen slunce, zůstaneme tady",
            "result": "Podívej se znovu. Blízko je stín a lavička.",
            "next": "d2a"
          },
          {
            "label": "Půjdu do stínu bez toho člověka",
            "result": "Ten člověk potřebuje pomoc dospělého. Nenechávej ho bez pomoci.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Stín pod stromem je pár kroků daleko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžu mu do stínu k lavičce",
            "result": "Ve stínu je chladněji. Někdo dospělý poradí, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Zůstaneme na slunci a čekáme",
            "result": "Čekání na slunci horko nezmenší. Stín je blízko.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Slunce pořád svítí na místo vedle vás.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžu mu do stínu k lavičce",
            "result": "Ve stínu je chladněji. Někdo dospělý poradí, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Ten člověk sedí na slunci a čeká.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžu mu do stínu k lavičce",
            "result": "Ve stínu je chladněji. Někdo dospělý poradí, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Zavolám na něj ze stínu",
            "result": "Volání ze stínu mu nepomůže. Vrať se pro dospělého.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Ten člověk tě slyší, ale je mu špatně.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Pomůžu mu do stínu k lavičce",
            "result": "Ve stínu je chladněji. Někdo dospělý poradí, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Jste ve stínu. Ten člověk je zmatený a odpovídá pomalu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu stav",
            "result": "Dispečer ti poradí, co dělat dál. Popiš, co vidíš a slyšíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Počkám, až to samo přejde",
            "result": "Zmatenost může být vážná. Zavolej 112 a popiš stav.",
            "next": "d3a"
          },
          {
            "label": "Budu jen sledovat a mlčet",
            "result": "Sledování samo nestačí. Dispečer potřebuje tvůj popis.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Ten člověk odpovídá pořád pomalu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu stav",
            "result": "Dispečer ti poradí, co dělat dál. Popiš, co vidíš a slyšíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odejdu a nechám ho ve stínu",
            "result": "Bez pomoci by zůstal bez dozoru. Zůstaň a zavolej 112.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Ve stínu je ticho a ten člověk sedí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu stav",
            "result": "Dispečer ti poradí, co dělat dál. Popiš, co vidíš a slyšíš.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Ten člověk sedí a dívá se do prázdna.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu stav",
            "result": "Dispečer ti poradí, co dělat dál. Popiš, co vidíš a slyšíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Řeknu, že spí a je v pořádku",
            "result": "Spánek a zmatenost nejsou totéž. Popiš dispečerovi, co vidíš.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Ten člověk pořád odpovídá pomalu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu stav",
            "result": "Dispečer ti poradí, co dělat dál. Popiš, co vidíš a slyšíš.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Horko a špatně: stín a dospělý.",
      "Zmatenost popiš dispečerovi na 112.",
      "Nikoho nenechávej na slunci."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R13",
    "title": "Vloupání",
    "topic": "bezpečnost",
    "icon": "lock",
    "situation": "Jsi doma bez dospělého. U dveří někdo zkouší kliku a nikoho nečekáš.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Dveře jsou zavřené. Zvuk u kliky se opakuje.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Odejdu od dveří a zavolám dospělého",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Půjdu ke dveřím poslouchat",
            "result": "U dveří být nemusíš. Odstup a zavolej dospělého.",
            "next": "d1a"
          },
          {
            "label": "Zavolám na toho člověka",
            "result": "Mluvit s ním nemusíš. Odstup a zavolej dospělého.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "U dveří je chvíli ticho.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odejdu od dveří, zavolám dospělému",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Otevřu dveře a podívám se",
            "result": "Dveře cizímu člověku neotvírej. Nech je zavřené.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Jsi zase dál od zavřených dveří.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odejdu od dveří, zavolám dospělému",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Za dveřmi je ticho.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odejdu od dveří, zavolám dospělému",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Řeknu, že jsem doma bez dospělého",
            "result": "To cizímu člověku neříkej. Zavolej dospělého.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Za dveřmi se nic neozývá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odejdu od dveří, zavolám dospělému",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Podíváš se z dálky. Dveře jsou zavřené a zamčené.",
        "question": "Co vidíš na dveřích?",
        "options": [
          {
            "label": "Dveře jsou zavřené a zamčené",
            "result": "Dobře pozoruješ. Zamčené dveře nech zavřené.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Dveře jsou otevřené, půjdu k nim",
            "result": "Podívej se znovu z dálky. Dveře jsou zavřené a zamčené.",
            "next": "d2a"
          },
          {
            "label": "Nic nevidím, otevřu je",
            "result": "Otevírat je nemusíš. Z dálky je vidět zámek.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Zámek na dveřích je vidět z dálky.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál od dveří",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Půjdu zámek zkontrolovat zblízka",
            "result": "Zblízka to kontrolovat nemusíš. Zůstaň dál od dveří.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Dveře zůstávají zavřené.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál od dveří",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Dveře jsou pořád zavřené.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál od dveří",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Zatáhnu za kliku zevnitř",
            "result": "Klikou hýbat nemusíš. Nech dveře být.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Doma je ticho.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál od dveří",
            "result": "Daleko od dveří jsi bezpečněji. Někdo dospělý ti poradí.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Někdo dospělý telefon nezvedá. Zvuk u dveří se vrátí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu situaci",
            "result": "Dispečer ti poradí, co dělat dál. Řekni adresu a co slyšíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Schovám se a nikomu nevolám",
            "result": "Schování může pomoct, ale dispečer o tom musí vědět.",
            "next": "d3a"
          },
          {
            "label": "Půjdu se podívat z okna",
            "result": "U okna být nemusíš. Zůstaň dál a zavolej 112.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Jsi v klidné místnosti dál od dveří.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu situaci",
            "result": "Dispečer ti poradí, co dělat dál. Řekni adresu a co slyšíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Zůstanu potichu bez volání",
            "result": "Ticho samo nestačí. Zavolej 112 z klidného místa.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Telefon máš u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu situaci",
            "result": "Dispečer ti poradí, co dělat dál. Řekni adresu a co slyšíš.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Od okna vidíš jen ulici.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu situaci",
            "result": "Dispečer ti poradí, co dělat dál. Řekni adresu a co slyšíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Otevřu okno a zavolám ven",
            "result": "Volat z okna nemusíš. Dispečer ti poradí po telefonu.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Okno můžeš nechat zavřené.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 112 a popíšu situaci",
            "result": "Dispečer ti poradí, co dělat dál. Řekni adresu a co slyšíš.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Dveře cizímu člověku neotvírej.",
      "Odstup od dveří a volej dospělého.",
      "Když dospělý nezvedá, volej 112."
    ],
    "defaultVisible": true,
    "review": []
  },
  {
    "id": "R14",
    "title": "Cizí člověk nabízí odvoz",
    "topic": "bezpečnost",
    "icon": "person",
    "situation": "Jdeš po chodníku. U tebe zastaví auto a někdo cizí nabízí odvoz.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ten člověk mluví z auta. Chodník pokračuje dál.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řeknu ne a jdu dál",
            "result": "Odmítnout je v pořádku. Do cizího auta se nenastupuje.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Nastoupím do auta",
            "result": "Do auta k cizímu člověku nenastupuj. Zůstaň na chodníku.",
            "next": "d1a"
          },
          {
            "label": "Řeknu, kde bydlím",
            "result": "Adresu cizímu člověku neříkej. Odmítni a jdi dál.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Auto stojí u chodníku a dveře jsou zavřené.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu ne a jdu dál",
            "result": "Odmítnout je v pořádku. Do cizího auta se nenastupuje.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Sednu si blíž k autu",
            "result": "Blíž k autu být nemusíš. Odstup na chodník.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Na chodníku je víc místa.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu ne a jdu dál",
            "result": "Odmítnout je v pořádku. Do cizího auta se nenastupuje.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ten člověk se ptá znovu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu ne a jdu dál",
            "result": "Odmítnout je v pořádku. Do cizího auta se nenastupuje.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Popíšu mu cestu domů",
            "result": "Cestu domů mu nepopisuj. Jdi směrem k lidem.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Chodník vede k obchodu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu ne a jdu dál",
            "result": "Odmítnout je v pořádku. Do cizího auta se nenastupuje.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Rozhlédneš se. Blízko je otevřený obchod a lidé uvnitř.",
        "question": "Co vidíš blízko sebe?",
        "options": [
          {
            "label": "Otevřený obchod s lidmi",
            "result": "Dobře pozoruješ. V obchodě je někdo dospělý.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Jen prázdnou ulici, zůstanu stát",
            "result": "Podívej se znovu. Blízko je otevřený obchod.",
            "next": "d2a"
          },
          {
            "label": "Obchod, ale půjdu opačným směrem",
            "result": "Opačný směr tě od lidí vzdálí. Obchod je bezpečnější místo.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Výloha obchodu je pár kroků daleko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu k lidem",
            "result": "V obchodě řekni dospělému, co se stalo. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Zůstanu stát u auta",
            "result": "U auta stát nemusíš. Jdi k obchodu.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Auto je pořád u chodníku.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu k lidem",
            "result": "V obchodě řekni dospělému, co se stalo. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Ulice za tebou je prázdná.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu k lidem",
            "result": "V obchodě řekni dospělému, co se stalo. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Schovám se mezi zaparkovaná auta",
            "result": "Mezi auty tě nikdo neuvidí. Jdi do obchodu k lidem.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Obchod je pořád blízko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu k lidem",
            "result": "V obchodě řekni dospělému, co se stalo. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Jsi v obchodě. Auto pomalu odjíždí pryč.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému, co se stalo",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš auto i toho člověka.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Nic neřeknu a odejdu",
            "result": "Bez tvého popisu dospělý nic neví. Řekni, co se stalo.",
            "next": "d3a"
          },
          {
            "label": "Počkám, až auto zmizí",
            "result": "Čekání samo nestačí. Řekni to dospělému v obchodě.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Někdo dospělý v obchodě se dívá tvým směrem.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému, co se stalo",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš auto i toho člověka.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Vyjdu ven za autem",
            "result": "Za autem nechoď. Zůstaň v obchodě u lidí.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "V obchodě je klid a lidé jsou poblíž.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému, co se stalo",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš auto i toho člověka.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Auto už není vidět.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému, co se stalo",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš auto i toho člověka.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odejdu bez jediného slova",
            "result": "Dospělý potřebuje tvůj popis. Stačí krátká věta.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Můžeš začít slovy o nabídce odvozu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému, co se stalo",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš auto i toho člověka.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Do cizího auta nikdy nenastupuj.",
      "Řekni ne a jdi k lidem.",
      "Sledování patří na číslo 158."
    ],
    "defaultVisible": true,
    "review": []
  },
  {
    "id": "R15",
    "title": "Cizí člověk nabízí sladkosti",
    "topic": "bezpečnost",
    "icon": "shield",
    "situation": "Jsi v parku. Někdo cizí ti nabízí sladkosti a mluví o autě.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ten člověk drží sladkosti v ruce. Park je kolem tebe.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řeknu ne a jdu pryč",
            "result": "Od cizího člověka se nic nebere. Odmítnout je v pořádku.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Vezmu si sladkost",
            "result": "Sladkost od cizího člověka neber. Nech ji být a jdi pryč.",
            "next": "d1a"
          },
          {
            "label": "Půjdu s ním k autu",
            "result": "K autu s cizím člověkem nechoď. Zůstaň v parku mezi lidmi.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ten člověk pořád nabízí další sladkosti.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu ne a jdu pryč",
            "result": "Od cizího člověka se nic nebere. Odmítnout je v pořádku.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Sním sladkost na místě",
            "result": "Jíst ji nemusíš. Polož ji a jdi k lidem.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Lavičky v parku jsou blízko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu ne a jdu pryč",
            "result": "Od cizího člověka se nic nebere. Odmítnout je v pořádku.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Auto je daleko a park je blízko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu ne a jdu pryč",
            "result": "Od cizího člověka se nic nebere. Odmítnout je v pořádku.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Poslechnu jeho další nabídku",
            "result": "Další nabídku poslouchat nemusíš. Jdi směrem k lidem.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "V parku jsou další lidé.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu ne a jdu pryč",
            "result": "Od cizího člověka se nic nebere. Odmítnout je v pořádku.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Rozhlédneš se. Poblíž sedí někdo dospělý na lavičce.",
        "question": "Co vidíš kolem sebe?",
        "options": [
          {
            "label": "Někoho dospělého na lavičce",
            "result": "Dobře pozoruješ. K dospělému můžeš jít říct, co se stalo.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Nikoho, zůstanu stát bez pomoci",
            "result": "Podívej se znovu. Někdo dospělý sedí na lavičce.",
            "next": "d2a"
          },
          {
            "label": "Jen toho člověka, vrátím se",
            "result": "K tomu člověku se nevracej. Někdo dospělý je poblíž.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Lavička je pár kroků daleko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému na lavičce",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Schovám se za strom",
            "result": "Za stromem tě dospělý neuvidí. Jdi k lavičce.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Někdo dospělý sedí pořád na lavičce.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému na lavičce",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Ten člověk stojí dál od lavičky.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému na lavičce",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Zavolám na něj zpátky",
            "result": "Volat na něj nemusíš. Jdi k dospělému na lavičce.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Lavička je blíž než ten člověk.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému na lavičce",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Jsi u dospělého. Ten člověk odchází pryč z parku.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému, co se stalo",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš toho člověka i nabídku.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Nic neřeknu a odejdu",
            "result": "Bez tvého popisu dospělý nic neví. Řekni, co se stalo.",
            "next": "d3a"
          },
          {
            "label": "Řeknu jen o sladkostech",
            "result": "Řekni i o autě a nabídce. Celý popis dospělému pomůže.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Někdo dospělý čeká a dívá se na tebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému celý popis",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš toho člověka i nabídku.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Jdu zpět za tím člověkem",
            "result": "Za ním nechoď. Zůstaň u dospělého.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "U dospělého je klidné místo.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému celý popis",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš toho člověka i nabídku.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Někdo dospělý se ptá, co bylo dál.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému celý popis",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš toho člověka i nabídku.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Zamlčím zmínku o autě",
            "result": "Zmínka o autě je důležitá. Řekni ji dospělému.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Stačí jedna krátká věta navíc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu dospělému celý popis",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Popiš toho člověka i nabídku.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Od cizího člověka nic neber.",
      "Řekni ne a jdi k lidem.",
      "Nabídku vždy popiš dospělému."
    ],
    "defaultVisible": false,
    "review": []
  },
  {
    "id": "R16",
    "title": "Šikana",
    "topic": "bezpečnost",
    "icon": "help",
    "situation": "Ve škole ti někdo opakovaně ubližuje. Bere ti věci a říká, že to máš tajit.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Dnes se to stane znovu. Ten člověk se posmívá.",
        "question": "Co uděláš?",
        "options": [
          {
            "label": "Řeknu to někomu dospělému",
            "result": "Říct to není žalování. Někdo dospělý ti může pomoct.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Budu mlčet, jak řekl",
            "result": "Jeho pokyn mlčet neplatí. Řekni to dospělému.",
            "next": "d1a"
          },
          {
            "label": "Oplatím mu to stejně",
            "result": "Oplácení situaci zhorší. Řekni to dospělému.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Posměšky pokračují i další den.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to někomu dospělému",
            "result": "Říct to není žalování. Někdo dospělý ti může pomoct.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Schovám věci a budu mlčet",
            "result": "Schování věcí ubližování nezastaví. Dospělý to musí vědět.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Věci jsou schované, ale posměšky trvají.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to někomu dospělému",
            "result": "Říct to není žalování. Někdo dospělý ti může pomoct.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ten člověk se posmívá ještě víc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to někomu dospělému",
            "result": "Říct to není žalování. Někdo dospělý ti může pomoct.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Budu se mu posmívat taky",
            "result": "Posmívání zpět nepomůže. Dospělý může zasáhnout.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Kolem jsou další lidé.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to někomu dospělému",
            "result": "Říct to není žalování. Někdo dospělý ti může pomoct.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Rozhlédneš se. Poblíž stojí někdo dospělý a ten člověk je dál.",
        "question": "Co vidíš kolem sebe?",
        "options": [
          {
            "label": "Někoho dospělého poblíž",
            "result": "Dobře pozoruješ. U dospělého můžeš říct, co se děje.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Nikoho, půjdu pryč bez pomoci",
            "result": "Podívej se znovu. Někdo dospělý stojí poblíž.",
            "next": "d2a"
          },
          {
            "label": "Jen toho člověka, půjdu k němu",
            "result": "K němu jít nemusíš. Někdo dospělý je poblíž.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Někdo dospělý je pár kroků daleko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a řeknu to",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Říct to je správný krok.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Počkám, až to samo skončí",
            "result": "Samo to skončit nemusí. Řekni to dospělému poblíž.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Posměšky jsou pořád slyšet z dálky.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a řeknu to",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Říct to je správný krok.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Ten člověk stojí dál od dospělého.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a řeknu to",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Říct to je správný krok.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Budu se s ním hádat",
            "result": "Hádka může situaci zhoršit. Jdi k dospělému.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Někdo dospělý je pořád poblíž.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a řeknu to",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Říct to je správný krok.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "První dospělý zatím nepomohl. Ubližování pokračuje i potom.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to jinému dospělému",
            "result": "Když jeden dospělý nepomůže, řekni to dalšímu. Existuje i Linka bezpečí 116 111 pro radu.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Vzdám to a budu mlčet",
            "result": "Mlčení ubližování nezastaví. Jiný dospělý může pomoct.",
            "next": "d3a"
          },
          {
            "label": "Zavolám 158 kvůli posměškům",
            "result": "Číslo 158 patří k bezprostřednímu nebezpečí. Teď řekni jinému dospělému.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Další den se posměšky opakují.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to jinému dospělému",
            "result": "Když jeden dospělý nepomůže, řekni to dalšímu. Existuje i Linka bezpečí 116 111 pro radu.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Přestanu chodit mezi lidi",
            "result": "Vyhýbání lidem samo nestačí. Řekni to jinému dospělému.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Někdo dospělý je v další místnosti.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to jinému dospělému",
            "result": "Když jeden dospělý nepomůže, řekni to dalšímu. Existuje i Linka bezpečí 116 111 pro radu.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Ten člověk je daleko a nebezpečí nehrozí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to jinému dospělému",
            "result": "Když jeden dospělý nepomůže, řekni to dalšímu. Existuje i Linka bezpečí 116 111 pro radu.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Budu volat 158 opakovaně",
            "result": "Opakované volání situaci nevyřeší. Jiný dospělý je správný krok.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Telefon můžeš položit a jít za dospělým.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to jinému dospělému",
            "result": "Když jeden dospělý nepomůže, řekni to dalšímu. Existuje i Linka bezpečí 116 111 pro radu.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Řekni to dospělému, pak dalšímu.",
      "158 jen při bezprostředním nebezpečí.",
      "116 111 je číslo pro radu."
    ],
    "defaultVisible": true,
    "review": []
  },
  {
    "id": "R17",
    "title": "Bouřka venku",
    "topic": "bezpečnost",
    "icon": "leaf",
    "situation": "Jsi venku a začne bouřka. Blýská se, hřmí a prší.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Kolem jsou stromy a otevřené místo. Blízko stojí budova.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Jdu dovnitř do budovy",
            "result": "Uvnitř jsi před bouřkou bezpečněji. Pod stromem se neschovávej.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Schovám se pod strom",
            "result": "Pod stromem při bouřce bezpečno není. Budova je lepší místo.",
            "next": "d1a"
          },
          {
            "label": "Zůstanu na otevřeném místě",
            "result": "Otevřené místo bouřka zasáhne snadno. Jdi dovnitř do budovy.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Déšť pod stromem pořád padá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu dovnitř do budovy",
            "result": "Uvnitř jsi před bouřkou bezpečněji. Pod stromem se neschovávej.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zůstanu pod stromem a čekám",
            "result": "Čekání pod stromem bezpečí nepřidá. Jdi do budovy.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Budova je pár kroků daleko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu dovnitř do budovy",
            "result": "Uvnitř jsi před bouřkou bezpečněji. Pod stromem se neschovávej.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Vítr a déšť jsou silnější.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu dovnitř do budovy",
            "result": "Uvnitř jsi před bouřkou bezpečněji. Pod stromem se neschovávej.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Budu běhat po otevřeném místě",
            "result": "Běhání venku bezpečí nepřidá. Budova je blízko.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Dveře budovy jsou vidět.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu dovnitř do budovy",
            "result": "Uvnitř jsi před bouřkou bezpečněji. Pod stromem se neschovávej.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Jsi uvnitř budovy. Venku pořád prší a hřmí.",
        "question": "Kde právě jsi?",
        "options": [
          {
            "label": "Uvnitř budovy, dál od oken",
            "result": "Dobře pozoruješ. Uvnitř počkej, až bouřka skončí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Venku, půjdu se podívat",
            "result": "Podívej se kolem sebe. Jsi uvnitř budovy.",
            "next": "d2a"
          },
          {
            "label": "U okna, budu sledovat blesky",
            "result": "U okna stát nemusíš. Dál od oken je bezpečněji.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Okna budovy jsou zavřená.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám uvnitř dál od oken",
            "result": "Uvnitř počkej, až bouřka skončí. Zavolej dospělému, kde jsi.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Otevřu dveře a vyjdu ven",
            "result": "Ven teď chodit nemusíš. Počkej uvnitř.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Za dveřmi pořád prší.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám uvnitř dál od oken",
            "result": "Uvnitř počkej, až bouřka skončí. Zavolej dospělému, kde jsi.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Blesky jsou vidět i z dálky.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám uvnitř dál od oken",
            "result": "Uvnitř počkej, až bouřka skončí. Zavolej dospělému, kde jsi.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Otevřu okno dokořán",
            "result": "Okno nech zavřené. Počkej dál od něj.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "V místnosti je klidnější místo.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám uvnitř dál od oken",
            "result": "Uvnitř počkej, až bouřka skončí. Zavolej dospělému, kde jsi.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Bouřka slábne. Venku leží spadlý drát přes cestu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál a zavolám 150",
            "result": "Spadlý drát může být pod proudem. Dispečer na 150 ti poradí, co dál.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Překročím drát na cestě",
            "result": "Drátu se nedotýkej ani ho nepřekračuj. Zůstaň dál a volej 150.",
            "next": "d3a"
          },
          {
            "label": "Půjdu blíž drát prohlédnout",
            "result": "Blíž chodit nemusíš. Z dálky zavolej 150.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Drát leží pořád přes cestu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál a zavolám 150",
            "result": "Spadlý drát může být pod proudem. Dispečer na 150 ti poradí, co dál.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Dotknu se drátu klackem",
            "result": "Ani klackem se drátu nedotýkej. Odstup a zavolej 150.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Cesta kolem drátu je prázdná.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál a zavolám 150",
            "result": "Spadlý drát může být pod proudem. Dispečer na 150 ti poradí, co dál.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Drát je vidět i z dálky.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál a zavolám 150",
            "result": "Spadlý drát může být pod proudem. Dispečer na 150 ti poradí, co dál.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Zavolám ostatní blíž k drátu",
            "result": "Ostatní k drátu nevolávej. Varuj je, ať zůstanou dál.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Lidé kolem tebe zastaví.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu dál a zavolám 150",
            "result": "Spadlý drát může být pod proudem. Dispečer na 150 ti poradí, co dál.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Při bouřce jdi dovnitř budovy.",
      "Pod stromem se neschovávej.",
      "Spadlý drát: odstup a číslo 150."
    ],
    "defaultVisible": true,
    "review": []
  },
  {
    "id": "R18",
    "title": "Povodeň",
    "topic": "bezpečnost",
    "icon": "home",
    "situation": "Dlouho prší a voda v ulici stoupá. Voda se blíží k domu.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Jsi doma bez dospělého. Voda je venku před domem.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu vodu",
            "result": "Někdo dospělý ti poradí, co dál. K vodě ven nechoď.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Půjdu se podívat k vodě",
            "result": "U vody být nemusíš. Zůstaň doma a volej dospělého.",
            "next": "d1a"
          },
          {
            "label": "Počkám, až voda sama opadne",
            "result": "Voda může stoupat dál. Zavolej dospělého a popiš situaci.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Voda před domem pořád stoupá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu vodu",
            "result": "Někdo dospělý ti poradí, co dál. K vodě ven nechoď.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Vstoupím do vody na ulici",
            "result": "Do vody na ulici nevstupuj. Proud může být silný.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Dveře domu jsou za tebou.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu vodu",
            "result": "Někdo dospělý ti poradí, co dál. K vodě ven nechoď.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Voda je blíž ke dveřím.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu vodu",
            "result": "Někdo dospělý ti poradí, co dál. K vodě ven nechoď.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Budu čekat bez volání",
            "result": "Čekání bez volání samo nestačí. Zavolej dospělého, dokud máš telefon.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Telefon máš u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu vodu",
            "result": "Někdo dospělý ti poradí, co dál. K vodě ven nechoď.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Podíváš se z okna. Voda je venku a uvnitř je sucho.",
        "question": "Kde je voda právě teď?",
        "options": [
          {
            "label": "Venku, uvnitř je sucho",
            "result": "Dobře pozoruješ. Uvnitř zůstaň a sleduj vodu z dálky.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Uvnitř, půjdu ven vodou",
            "result": "Podívej se znovu z okna. Uvnitř je sucho.",
            "next": "d2a"
          },
          {
            "label": "Nikde, voda už zmizela",
            "result": "Podívej se znovu z okna. Voda je venku před domem.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Podlaha uvnitř je suchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu uvnitř a sleduju vodu",
            "result": "Uvnitř na suchu jsi bezpečněji. Dospělý ti poradí, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Otevřu dveře do vody",
            "result": "Dveře do vody neotvírej. Zůstaň uvnitř na suchu.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Voda je pořád venku.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu uvnitř a sleduju vodu",
            "result": "Uvnitř na suchu jsi bezpečněji. Dospělý ti poradí, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Voda v ulici je vidět z okna.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu uvnitř a sleduju vodu",
            "result": "Uvnitř na suchu jsi bezpečněji. Dospělý ti poradí, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Vyjdu ven bez dospělého",
            "result": "Ven bez dospělého nechoď. Zůstaň uvnitř a volej.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Uvnitř je pořád sucho.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu uvnitř a sleduju vodu",
            "result": "Uvnitř na suchu jsi bezpečněji. Dospělý ti poradí, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Někdo dospělý telefon nezvedá. Voda dál stoupá k domu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 150 a popíšu situaci",
            "result": "Dispečer na 150 ti poradí, co dál. Řekni adresu a kde je voda.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Půjdu ven vodou pryč",
            "result": "Vodou ven nechoď. Zavolej 150 a počkej uvnitř.",
            "next": "d3a"
          },
          {
            "label": "Schovám se do sklepa",
            "result": "Sklep může zaplavit voda. Vyšší místo je bezpečnější.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Voda před dveřmi pořád stoupá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 150 a popíšu situaci",
            "result": "Dispečer na 150 ti poradí, co dál. Řekni adresu a kde je voda.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Přebrodím ulici bez pomoci",
            "result": "Brodění ulicí je nebezpečné. Zůstaň uvnitř a volej 150.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Vyšší místo v domě je blízko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 150 a popíšu situaci",
            "result": "Dispečer na 150 ti poradí, co dál. Řekni adresu a kde je voda.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Schody nahoru jsou volné.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 150 a popíšu situaci",
            "result": "Dispečer na 150 ti poradí, co dál. Řekni adresu a kde je voda.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Zůstanu dole u dveří",
            "result": "Dole u dveří být nemusíš. Jdi výš a zavolej 150.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Nahoře je sucho.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám 150 a popíšu situaci",
            "result": "Dispečer na 150 ti poradí, co dál. Řekni adresu a kde je voda.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Do vody v ulici nevstupuj.",
      "Zůstaň uvnitř na suchém místě.",
      "Stoupající voda: číslo 150."
    ],
    "defaultVisible": false,
    "review": []
  },
  {
    "id": "R19",
    "title": "Výpadek proudu",
    "topic": "bezpečnost",
    "icon": "gear",
    "situation": "Jsi doma bez dospělého. Najednou zhasne světlo a je tma.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Nic nefunguje jako před chvílí. Telefon máš u sebe.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu tmu",
            "result": "Někdo dospělý ti poradí, co dál. Samotná tma není důvod volat 112.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zapálím svíčku v kuchyni",
            "result": "Svíčku bez dospělého nezapaluj. Baterka je bezpečnější světlo.",
            "next": "d1a"
          },
          {
            "label": "Otevřu ledničku dokořán",
            "result": "Ledničku nech zavřenou, ať jídlo vydrží chladné. Zavolej dospělého.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "V kuchyni je pořád tma.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu tmu",
            "result": "Někdo dospělý ti poradí, co dál. Samotná tma není důvod volat 112.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Najdu zápalky a škrtám",
            "result": "Zápalky bez dospělého nepoužívej. Zavolej dospělého.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Telefon svítí jako malé světlo.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu tmu",
            "result": "Někdo dospělý ti poradí, co dál. Samotná tma není důvod volat 112.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "V ledničce je tma a chladno.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu tmu",
            "result": "Někdo dospělý ti poradí, co dál. Samotná tma není důvod volat 112.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Nechám ledničku otevřenou dlouho",
            "result": "Otevřená lednička chlad ztrácí. Zavři ji a volej dospělého.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Dveře ledničky jdou zavřít.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a popíšu tmu",
            "result": "Někdo dospělý ti poradí, co dál. Samotná tma není důvod volat 112.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Rozhlédneš se. Jsi uvnitř doma a venku je tma.",
        "question": "Kde právě jsi?",
        "options": [
          {
            "label": "Uvnitř doma, v bezpečí",
            "result": "Dobře pozoruješ. Doma můžeš v klidu počkat na dospělého.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Venku, půjdu dál tmou",
            "result": "Podívej se kolem sebe. Jsi uvnitř doma.",
            "next": "d2a"
          },
          {
            "label": "Nevím, budu běhat potmě",
            "result": "Běhání potmě může skončit pádem. Zastav se a rozhlédni se.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Dveře domu jsou zavřené.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám doma na známém místě",
            "result": "Na známém místě můžeš klidně počkat. Někdo dospělý ti poradí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Vyjdu ven do tmy",
            "result": "Ven do tmy chodit nemusíš. Počkej doma.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Doma je známé místo.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám doma na známém místě",
            "result": "Na známém místě můžeš klidně počkat. Někdo dospělý ti poradí.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Známý nábytek je kolem tebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám doma na známém místě",
            "result": "Na známém místě můžeš klidně počkat. Někdo dospělý ti poradí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Budu skákat po nábytku potmě",
            "result": "Skákání potmě je nebezpečné. Sedni si na známé místo.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Židle je blízko tebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám doma na známém místě",
            "result": "Na známém místě můžeš klidně počkat. Někdo dospělý ti poradí.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Někdo dospělý telefon nezvedá. Doma je pořád tma a klid.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám v klidu s baterkou",
            "result": "Baterka svítí bez ohně. Klidné čekání doma stačí.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Zavolám 112 kvůli tmě",
            "result": "Samotná tma není důvod volat 112. Počkej doma s baterkou.",
            "next": "d3a"
          },
          {
            "label": "Půjdu ven hledat dospělého",
            "result": "Ven do tmy chodit nemusíš. Doma tě dospělý snáz najde.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Doma je ticho a nic nehrozí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám v klidu s baterkou",
            "result": "Baterka svítí bez ohně. Klidné čekání doma stačí.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Budu volat 112 opakovaně",
            "result": "Opakované volání proud nevrátí. Počkej na dospělého.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Baterka pořád svítí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám v klidu s baterkou",
            "result": "Baterka svítí bez ohně. Klidné čekání doma stačí.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Ulice venku je tmavá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám v klidu s baterkou",
            "result": "Baterka svítí bez ohně. Klidné čekání doma stačí.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Půjdu daleko od domu",
            "result": "Daleko od domu potmě nechoď. Vrať se dovnitř.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Dveře domu jsou blízko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Počkám v klidu s baterkou",
            "result": "Baterka svítí bez ohně. Klidné čekání doma stačí.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Svíčku bez dospělého nezapaluj.",
      "Baterka svítí bezpečně bez ohně.",
      "Samotná tma není důvod volat 112."
    ],
    "defaultVisible": false,
    "review": []
  },
  {
    "id": "R20",
    "title": "Ztratil ses ve městě",
    "topic": "bezpečnost",
    "icon": "pin",
    "situation": "Jsi ve městě a ztratíš se. Nevidíš nikoho známého kolem sebe.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ulice je plná lidí a obchodů. Nevíš, kudy jít dál.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zůstanu stát a rozhlédnu se",
            "result": "Na místě tě dospělý snáz najde. Rozhlédni se po známém místě.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Poběžím hledat cestu",
            "result": "Běhání tě od známého místa vzdálí. Zůstaň stát a rozhlédni se.",
            "next": "d1a"
          },
          {
            "label": "Půjdu s cizím člověkem",
            "result": "S cizím člověkem nikam nechoď. Zůstaň na místě mezi lidmi.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Ulice kolem tebe je pořád stejná.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu stát a rozhlédnu se",
            "result": "Na místě tě dospělý snáz najde. Rozhlédni se po známém místě.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Poběžím dál bez zastavení",
            "result": "Bez zastavení se ztratíš ještě víc. Zastav se na místě.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Obchody kolem tebe jsou vidět.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu stát a rozhlédnu se",
            "result": "Na místě tě dospělý snáz najde. Rozhlédni se po známém místě.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ten člověk stojí kousek dál.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu stát a rozhlédnu se",
            "result": "Na místě tě dospělý snáz najde. Rozhlédni se po známém místě.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Poslechnu jeho nabídku pomoci",
            "result": "Jeho nabídku poslouchat nemusíš. Řekni si o pomoc v obchodě.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Obchod je blízko tebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu stát a rozhlédnu se",
            "result": "Na místě tě dospělý snáz najde. Rozhlédni se po známém místě.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Rozhlédneš se. Blízko je otevřený obchod a lidé uvnitř.",
        "question": "Co vidíš blízko sebe?",
        "options": [
          {
            "label": "Otevřený obchod s lidmi",
            "result": "Dobře pozoruješ. V obchodě je někdo dospělý.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Jen prázdnou ulici, odejdu",
            "result": "Podívej se znovu. Blízko je otevřený obchod.",
            "next": "d2a"
          },
          {
            "label": "Obchod, ale zůstanu venku mlčet",
            "result": "Mlčení venku pomoc nepřinese. V obchodě řekni, že potřebuješ pomoc.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Výloha obchodu je pár kroků daleko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu k lidem",
            "result": "V obchodě řekni dospělému, že potřebuješ pomoc. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Odejdu prázdnou ulicí pryč",
            "result": "Prázdnou ulicí pomoc nenajdeš. Obchod je blízko.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "V obchodě svítí světlo.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu k lidem",
            "result": "V obchodě řekni dospělému, že potřebuješ pomoc. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Dveře obchodu jsou otevřené.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu k lidem",
            "result": "V obchodě řekni dospělému, že potřebuješ pomoc. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Schovám se před obchodem",
            "result": "Před obchodem tě nikdo neuvidí. Vejdi dovnitř k lidem.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Uvnitř obchodu jsou lidé.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu k lidem",
            "result": "V obchodě řekni dospělému, že potřebuješ pomoc. Mezi lidmi jsi bezpečněji.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Jsi v obchodě. Někdo dospělý se ptá, co potřebuješ.",
        "question": "Co řekneš?",
        "options": [
          {
            "label": "Řeknu, že potřebuju pomoc",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Můžeš popsat, kde bydlíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Neřeknu vůbec nic",
            "result": "Bez tvých slov dospělý neví, co potřebuješ. Stačí krátká věta.",
            "next": "d3a"
          },
          {
            "label": "Řeknu adresu každému kolem",
            "result": "Adresu řekni jen dospělému, který ti pomáhá. Ostatním ji říkat nemusíš.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Někdo dospělý klidně čeká na odpověď.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu, že potřebuju pomoc",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Můžeš popsat, kde bydlíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odejdu z obchodu ven",
            "result": "Ven odcházet nemusíš. V obchodě jsi mezi lidmi.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Dveře obchodu jsou za tebou.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu, že potřebuju pomoc",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Můžeš popsat, kde bydlíš.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Lidé v obchodě jdou kolem.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu, že potřebuju pomoc",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Můžeš popsat, kde bydlíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Zavolám adresu nahlas ven",
            "result": "Adresu nahlas volat nemusíš. Řekni ji tiše dospělému.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Někdo dospělý stojí vedle tebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu, že potřebuju pomoc",
            "result": "Někdo dospělý tě vyslechne a poradí ti. Můžeš popsat, kde bydlíš.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Když se ztratíš, zůstaň stát.",
      "Jdi do obchodu k lidem.",
      "Řekni dospělému, že potřebuješ pomoc."
    ],
    "defaultVisible": true,
    "review": []
  },
  {
    "id": "R21",
    "title": "Dopravní nehoda",
    "topic": "zdraví a bezpečnost",
    "icon": "health",
    "situation": "Vidíš, jak se srazilo auto s kolem. Někdo leží na silnici a nehýbe se.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Stojíš na chodníku. Auta kolem mohou dál jezdit.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zůstanu na chodníku a zavolám 112.",
            "result": "Jsi mimo silnici. Dispečer se zeptá, kde se to stalo.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Běžím hned k tomu člověku.",
            "result": "Na silnici jezdí auta a je to nebezpečné.",
            "next": "d1a"
          },
          {
            "label": "Odcházím pryč a nic neříkám.",
            "result": "Nikdo by nevěděl, co se stalo.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Auta kolem pořád jezdí a jsi blízko silnice.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se na chodník a volám 112.",
            "result": "Jsi mimo silnici a dispečer tě slyší. Řekneš mu, kde se to stalo.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zůstanu stát na silnici.",
            "result": "Auta jezdí dál kolem tebe. Na chodník pořád můžeš jít.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Pořád můžeš jít zpět na chodník.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se na chodník a volám 112.",
            "result": "Jsi mimo silnici a dispečer tě slyší. Řekneš mu, kde se to stalo.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Nikdo neví, co se na silnici stalo.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se na chodník a volám 112.",
            "result": "Jsi mimo silnici a dispečer tě slyší. Řekneš mu, kde se to stalo.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Odcházím dál a mlčím.",
            "result": "Bez volání nikdo o nehodě neví. Zavolat pořád můžeš.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád můžeš zavolat 112.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se na chodník a volám 112.",
            "result": "Jsi mimo silnici a dispečer tě slyší. Řekneš mu, kde se to stalo.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Dispečer se tě ptá, co vidíš.",
        "question": "Co vidíš z chodníku?",
        "options": [
          {
            "label": "Nevím, tak položím telefon.",
            "result": "Dispečer by ti poradil, ale telefon jsi položil.",
            "next": "d2a"
          },
          {
            "label": "Ten člověk leží a nehýbe se.",
            "result": "Řekneš to dispečerovi přesně tak. On podle toho poradí dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Půjdu blíž na silnici.",
            "result": "Na silnici je to nebezpečné.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Bez hovoru ti dispečer neporadí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu na chodníku a mluvím dál.",
            "result": "Dispečer tě slyší a ví, co vidíš. Na silnici chodit nemusíš.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Telefon nechám položený.",
            "result": "Bez hovoru nikdo neví, co vidíš. Zavolat znovu pořád můžeš.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Pořád můžeš zavolat znovu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu na chodníku a mluvím dál.",
            "result": "Dispečer tě slyší a ví, co vidíš. Na silnici chodit nemusíš.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Na silnici jezdí auta a je to nebezpečné.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu na chodníku a mluvím dál.",
            "result": "Dispečer tě slyší a ví, co vidíš. Na silnici chodit nemusíš.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Jdu ještě blíž k tomu člověku.",
            "result": "Auta jezdí dál kolem tebe. Na chodník pořád můžeš jít.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Pořád můžeš jít zpět na chodník.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu na chodníku a mluvím dál.",
            "result": "Dispečer tě slyší a ví, co vidíš. Na silnici chodit nemusíš.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Další auto se blíží k místu nehody.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Stojím uprostřed silnice a mávám.",
            "result": "Uprostřed silnice se nestojí.",
            "next": "d3a"
          },
          {
            "label": "Běžím před auto.",
            "result": "Před autem je to nebezpečné.",
            "next": "d3b"
          },
          {
            "label": "Zůstanu na kraji a mávám na auto.",
            "result": "Řidič tě uvidí a zpomalí. Zvládl jsi to, pomoc bys úspěšně přivolal.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Uprostřed silnice jezdí auta kolem tebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se na kraj a mávám odtud.",
            "result": "Řidič tě uvidí a zpomalí. Ty zůstáváš mimo silnici.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Zůstanu stát uprostřed silnice.",
            "result": "Auta jezdí dál kolem tebe. Na kraj pořád můžeš jít.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Pořád můžeš jít zpět na kraj.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se na kraj a mávám odtud.",
            "result": "Řidič tě uvidí a zpomalí. Ty zůstáváš mimo silnici.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Před autem je to nebezpečné.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se na kraj a mávám odtud.",
            "result": "Řidič tě uvidí a zpomalí. Ty zůstáváš mimo silnici.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Běžím dál před auto.",
            "result": "Auto se blíží dál. Na kraj pořád můžeš jít.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád můžeš jít zpět na kraj.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se na kraj a mávám odtud.",
            "result": "Řidič tě uvidí a zpomalí. Ty zůstáváš mimo silnici.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Nejdřív vlastní bezpečí na chodníku.",
      "Zavolej 112 a řekni místo.",
      "Na silnici nechoď a telefon nepokládej."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R22",
    "title": "Požár v domě",
    "topic": "bezpečnost",
    "icon": "home",
    "situation": "Cítíš kouř a v kuchyni vidíš oheň. Někdo dospělý doma není.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Kouř je v kuchyni. Dveře ven jsou volné.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Zkusím oheň uhasit sám.",
            "result": "Oheň je větší, než zvládneš sám.",
            "next": "d1a"
          },
          {
            "label": "Jdu ven a zavřu dveře za sebou.",
            "result": "Jsi venku mimo kouř. Zavřené dveře oheň zpomalí.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Schovám se ve skříni.",
            "result": "Ve skříni tě nikdo nenajde.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Oheň je větší, než zvládneš uhasit. Kouř tě štípe do očí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu hned ven a zavřu dveře.",
            "result": "Venku se ti dýchá dobře. Teď můžeš volat o pomoc.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zůstanu a hasím dál.",
            "result": "Kouře přibývá a špatně se ti dýchá. Ven pořád můžeš jít.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Kouř je silnější. Cesta ven je pořád volná.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu hned ven a zavřu dveře.",
            "result": "Venku se ti dýchá dobře. Teď můžeš volat o pomoc.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ve skříni tě nikdo nenajde a kouř se dostane i tam.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu hned ven a zavřu dveře.",
            "result": "Venku se ti dýchá dobře. Teď můžeš volat o pomoc.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zůstanu schovaný a čekám.",
            "result": "Čekání kouř nezastaví. Venku budeš v bezpečí.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád se můžeš vydat ven.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu hned ven a zavřu dveře.",
            "result": "Venku se ti dýchá dobře. Teď můžeš volat o pomoc.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Jsi venku před domem. Telefon máš u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím se pro svoje věci.",
            "result": "Pro věci se nevrací.",
            "next": "d2a"
          },
          {
            "label": "Čekám venku a nikam nevolám.",
            "result": "Čekání samo nepomůže.",
            "next": "d2b"
          },
          {
            "label": "Zavolám 112 a řeknu adresu.",
            "result": "Dispečer ví, kde hoří. Zůstane s tebou na lince.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Uvnitř je kouř a oheň. Věci počkají, ty ne.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a zavolám 112.",
            "result": "Dispečer ví, kde hoří. Zůstaneš venku v bezpečí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Hledám věci dál uvnitř.",
            "result": "Kouře přibývá. Ven se pořád můžeš vrátit.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Věci nech uvnitř a jdi ven.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a zavolám 112.",
            "result": "Dispečer ví, kde hoří. Zůstaneš venku v bezpečí.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Oheň hoří dál a nikdo o něm neví.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a zavolám 112.",
            "result": "Dispečer ví, kde hoří. Zůstaneš venku v bezpečí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Čekám dál bez volání.",
            "result": "Pořád nikdo neví, kde hoří. Zavolat můžeš hned teď.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Telefon máš pořád u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a zavolám 112.",
            "result": "Dispečer ví, kde hoří. Zůstaneš venku v bezpečí.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se tě ptá na dům.",
        "question": "Co vidíš zvenku?",
        "options": [
          {
            "label": "Vidím kouř a oheň v kuchyni.",
            "result": "Řekneš přesně to, co vidíš. Zvládl jsi to, pomoc bys úspěšně přivolal.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Nevím, tak položím telefon.",
            "result": "Dispečer by ti poradil, ale telefon jsi položil.",
            "next": "d3a"
          },
          {
            "label": "Jdu blíž k domu se podívat.",
            "result": "Blízko domu je to nebezpečné.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Dispečer ti může poradit, když zůstaneš na lince.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Ustoupím dál a mluvím s dispečerem.",
            "result": "Jsi dál od kouře a dispečer tě slyší. Řekneš mu, co vidíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Telefon nechám položený.",
            "result": "Bez hovoru ti nikdo neporadí. Zavolat můžeš znovu.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Telefon můžeš znovu zvednout a volat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Ustoupím dál a mluvím s dispečerem.",
            "result": "Jsi dál od kouře a dispečer tě slyší. Řekneš mu, co vidíš.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Blízko domu je horko a kouř.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Ustoupím dál a mluvím s dispečerem.",
            "result": "Jsi dál od kouře a dispečer tě slyší. Řekneš mu, co vidíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Jdu ještě blíž.",
            "result": "Horko sílí. Z dálky uvidíš totéž a bezpečněji.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád můžeš ustoupit dál od domu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Ustoupím dál a mluvím s dispečerem.",
            "result": "Jsi dál od kouře a dispečer tě slyší. Řekneš mu, co vidíš.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Jdi ven a zavři dveře za sebou.",
      "Nebrat věci a nechoď zpět.",
      "Venku zavolej 112 a řekni adresu."
    ],
    "defaultVisible": true,
    "review": [
      "fire"
    ]
  },
  {
    "id": "R23",
    "title": "Zápach plynu",
    "topic": "bezpečnost",
    "icon": "home",
    "situation": "Doma cítíš silný divný zápach. Někdo dospělý doma není.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Zápach je u sporáku nejsilnější. Dveře ven jsou blízko.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Rozsvítím světlo, abych viděl.",
            "result": "Vypínač může zajiskřit.",
            "next": "d1a"
          },
          {
            "label": "Otevřu okna a zůstanu doma.",
            "result": "Okna pomohou, ale doma zůstávat nemáš.",
            "next": "d1b"
          },
          {
            "label": "Jdu ven a na nic nesahám.",
            "result": "Jsi venku na čerstvém vzduchu. Na vypínače jsi nesahal.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Vypínač může zajiskřit. Zápach je pořád silný.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu ven a na nic nesahám.",
            "result": "Venku se ti dýchá dobře. Teď můžeš volat.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zapnu i další světlo.",
            "result": "Každý vypínač může zajiskřit. Ven pořád můžeš jít.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Zápach je pořád silný. Dveře ven jsou blízko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu ven a na nic nesahám.",
            "result": "Venku se ti dýchá dobře. Teď můžeš volat.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Okna jsou otevřená, ale zápach zůstává.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu ven a na nic nesahám.",
            "result": "Venku se ti dýchá dobře. Teď můžeš volat.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zůstanu doma a čekám.",
            "result": "Čekání zápach neodstraní. Venku budeš v bezpečí.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád můžeš odejít ven.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu ven a na nic nesahám.",
            "result": "Venku se ti dýchá dobře. Teď můžeš volat.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Jsi venku před domem. Telefon máš u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zavolám dospělého a pak 112.",
            "result": "Dospělý i dispečer vědí, co se děje. Zůstaneš venku.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Vrátím se domů pro věci.",
            "result": "Domů se nevrací.",
            "next": "d2a"
          },
          {
            "label": "Čekám a nikam nevolám.",
            "result": "Čekání samo nepomůže.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Uvnitř zápach pořád je. Věci počkají, ty ne.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a zavolám 112.",
            "result": "Dispečer ví, kde zápach je. Zůstaneš venku v bezpečí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Hledám věci dál uvnitř.",
            "result": "Zápach sílí. Ven se pořád můžeš vrátit.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Věci nech uvnitř a jdi ven.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a zavolám 112.",
            "result": "Dispečer ví, kde zápach je. Zůstaneš venku v bezpečí.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Nikdo neví, že doma něco zapáchá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a zavolám 112.",
            "result": "Dispečer ví, kde zápach je. Zůstaneš venku v bezpečí.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Čekám dál bez volání.",
            "result": "Pořád nikdo neví, co se děje. Zavolat můžeš hned teď.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Telefon máš pořád u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a zavolám 112.",
            "result": "Dispečer ví, kde zápach je. Zůstaneš venku v bezpečí.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se tě ptá, odkud zápach šel.",
        "question": "Kde byl zápach nejsilnější?",
        "options": [
          {
            "label": "Nevím, tak položím telefon.",
            "result": "Dispečer by ti poradil, ale telefon jsi položil.",
            "next": "d3a"
          },
          {
            "label": "U sporáku v kuchyni.",
            "result": "Řekneš přesně to, co jsi cítil. Zvládl jsi to, pomoc bys úspěšně přivolal.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Jdu dovnitř to zjistit.",
            "result": "Dovnitř se nevrací.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Dispečer ti může poradit, když zůstaneš na lince.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a řeknu, co vím.",
            "result": "Dispečerovi stačí, co jsi cítil. Dovnitř se vracet nemusíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Telefon nechám položený.",
            "result": "Bez hovoru ti nikdo neporadí. Zavolat můžeš znovu.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Telefon můžeš znovu zvednout a volat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a řeknu, co vím.",
            "result": "Dispečerovi stačí, co jsi cítil. Dovnitř se vracet nemusíš.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Uvnitř zápach pořád je a na nic se nesahá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a řeknu, co vím.",
            "result": "Dispečerovi stačí, co jsi cítil. Dovnitř se vracet nemusíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Jdu až ke sporáku.",
            "result": "U sporáku je zápach nejsilnější. Ven pořád můžeš jít.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád můžeš odejít ven.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu venku a řeknu, co vím.",
            "result": "Dispečerovi stačí, co jsi cítil. Dovnitř se vracet nemusíš.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Nesahat na vypínače ani zvonek.",
      "Jít ven na čerstvý vzduch.",
      "Venku zavolat dospělého a 112."
    ],
    "defaultVisible": true,
    "review": [
      "fire"
    ]
  },
  {
    "id": "R24",
    "title": "Cizí člověk na internetu",
    "topic": "bezpečnost",
    "icon": "robot",
    "situation": "Někdo cizí ti na internetu píše. Chce tvoji fotku a adresu.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Zpráva přišla do hry, kterou hraješ. Ten člověk tě nezná.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Nic neposílám a říkám to dospělému.",
            "result": "Dospělý zprávu uvidí a poradí ti. Fotka i adresa zůstávají u tebe.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Pošlu mu svoji fotku.",
            "result": "Fotka patří jen tobě a dospělému.",
            "next": "d1a"
          },
          {
            "label": "Řeknu mu, kde bydlím.",
            "result": "Adresa se cizím lidem neříká.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Fotku už ten člověk má a může ji poslat dál.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nic dalšího neposílám a říkám to dospělému.",
            "result": "Dospělý ví, co se stalo, a pomůže ti. Další zprávy posílat nemusíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Pošlu mu ještě další fotku.",
            "result": "Další fotka nic nespraví. Dospělý ti pořád může pomoct.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nic dalšího neposílám a říkám to dospělému.",
            "result": "Dospělý ví, co se stalo, a pomůže ti. Další zprávy posílat nemusíš.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Ten člověk teď ví, kde bydlíš.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nic dalšího neposílám a říkám to dospělému.",
            "result": "Dospělý ví, co se stalo, a pomůže ti. Další zprávy posílat nemusíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Řeknu mu i školu, kam chodím.",
            "result": "Další údaje nic nespraví. Dospělý ti pořád může pomoct.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nic dalšího neposílám a říkám to dospělému.",
            "result": "Dospělý ví, co se stalo, a pomůže ti. Další zprávy posílat nemusíš.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Ten člověk ti píše znovu.",
        "question": "Co ti teď píše?",
        "options": [
          {
            "label": "Chce schůzku, tak souhlasím.",
            "result": "Schůzka s cizím člověkem není bezpečná.",
            "next": "d2a"
          },
          {
            "label": "Chce schůzku, tak to říkám dospělému.",
            "result": "Schůzka s cizím člověkem patří dospělému a policii. Dospělý ví, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Píše výhrůžky, tak mažu zprávy.",
            "result": "Smazané zprávy dospělý neuvidí.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Schůzka s cizím člověkem není bezpečná.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neodpovídám a říkám to dospělému.",
            "result": "Dospělý zprávy uvidí a ví, co dál. Odpovídat nemusíš.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Domluvím si s ním místo schůzky.",
            "result": "Domluva nic nespraví. Dospělý ti pořád může pomoct.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Schůzku pořád můžeš zrušit a říct to.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neodpovídám a říkám to dospělému.",
            "result": "Dospělý zprávy uvidí a ví, co dál. Odpovídat nemusíš.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Smazané zprávy dospělý neuvidí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neodpovídám a říkám to dospělému.",
            "result": "Dospělý zprávy uvidí a ví, co dál. Odpovídat nemusíš.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Mažu i další zprávy.",
            "result": "Bez zpráv se hůř pomáhá. Říct to pořád můžeš.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neodpovídám a říkám to dospělému.",
            "result": "Dospělý zprávy uvidí a ví, co dál. Odpovídat nemusíš.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dospělý je u tebe a dívá se na zprávy.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Některé zprávy před ním schovám.",
            "result": "Schované zprávy dospělý neuvidí.",
            "next": "d3a"
          },
          {
            "label": "Píšu tomu člověku zpátky.",
            "result": "Odpověď ho může povzbudit psát dál.",
            "next": "d3b"
          },
          {
            "label": "Ukážu dospělému všechny zprávy.",
            "result": "Dospělý ví, co ten člověk psal. Spolu rozhodnete, co dál.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Schované zprávy dospělý neuvidí a hůř ti pomůže.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Přestanu psát a ukážu zprávy dospělému.",
            "result": "Dospělý vidí všechny zprávy. Spolu rozhodnete, co dál.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Schovám i další zprávy.",
            "result": "Bez všech zpráv se hůř pomáhá. Ukázat je pořád můžeš.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Pořád můžeš ukázat všechny zprávy.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Přestanu psát a ukážu zprávy dospělému.",
            "result": "Dospělý vidí všechny zprávy. Spolu rozhodnete, co dál.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Odpověď ho může povzbudit psát dál.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Přestanu psát a ukážu zprávy dospělému.",
            "result": "Dospělý vidí všechny zprávy. Spolu rozhodnete, co dál.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Píšu mu ještě jednou.",
            "result": "Další odpověď nic nespraví. Přestat psát pořád můžeš.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád můžeš přestat a říct to.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Přestanu psát a ukážu zprávy dospělému.",
            "result": "Dospělý vidí všechny zprávy. Spolu rozhodnete, co dál.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Fotky a adresu cizím neposílej.",
      "Schůzka s cizím patří policii.",
      "Zprávy nemaž a řekni to dospělému."
    ],
    "defaultVisible": false,
    "review": []
  },
  {
    "id": "R25",
    "title": "Zranění na hřišti",
    "topic": "zdraví",
    "icon": "health",
    "situation": "Někdo spadl z prolézačky. Drží se za nohu a nemůže vstát.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Jsi blízko a ten člověk sedí na zemi.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Pomůžu mu hned vstát.",
            "result": "Vstávání může bolet víc.",
            "next": "d1a"
          },
          {
            "label": "Zavolám dospělého a řeknu, co se stalo.",
            "result": "Dospělý se podívá na bolavou nohu. Ten člověk zatím sedí v klidu.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Řeknu, ať to rozchodí.",
            "result": "Rozcházení bolí a může to zhoršit.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Vstávání bolí a noha bolí víc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nechám ho sedět a volám dospělého.",
            "result": "Sedí v klidu a noha odpočívá. Dospělý se na ni podívá.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zvedám ho dál nahoru.",
            "result": "Bolest sílí. Sednout si pořád může.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Pořád si může sednout a počkat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nechám ho sedět a volám dospělého.",
            "result": "Sedí v klidu a noha odpočívá. Dospělý se na ni podívá.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Chůze bolí a noha bolí víc.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nechám ho sedět a volám dospělého.",
            "result": "Sedí v klidu a noha odpočívá. Dospělý se na ni podívá.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Řeknu, ať chodí dál.",
            "result": "Bolest sílí. Sednout si pořád může.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád si může sednout a počkat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nechám ho sedět a volám dospělého.",
            "result": "Sedí v klidu a noha odpočívá. Dospělý se na ni podívá.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Někdo dospělý tu právě není.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odnesu ho domů sám.",
            "result": "Nošení může bolet víc.",
            "next": "d2a"
          },
          {
            "label": "Čekám a nikam nevolám.",
            "result": "Čekání samo nepomůže.",
            "next": "d2b"
          },
          {
            "label": "Zavolám 112 a řeknu, kde jsme.",
            "result": "Dispečer se zeptá, co se stalo. Zůstane s tebou na lince.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Nošení bolí a je těžké.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu u něj a zavolám 112.",
            "result": "Dispečer ví, kde jste. Ten člověk sedí v klidu.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Nesu ho dál domů.",
            "result": "Bolest sílí. Zastavit se pořád můžete.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Pořád se můžete zastavit a sednout si.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu u něj a zavolám 112.",
            "result": "Dispečer ví, kde jste. Ten člověk sedí v klidu.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Noha pořád bolí a nikdo o tom neví.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu u něj a zavolám 112.",
            "result": "Dispečer ví, kde jste. Ten člověk sedí v klidu.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Čekám dál bez volání.",
            "result": "Čekání bolest nezmění. Zavolat pořád můžeš.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Telefon máš pořád u sebe.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zůstanu u něj a zavolám 112.",
            "result": "Dispečer ví, kde jste. Ten člověk sedí v klidu.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dispečer se tě ptá na nohu.",
        "question": "Co na noze vidíš?",
        "options": [
          {
            "label": "Noha bolí a ten člověk nevstane.",
            "result": "Řekneš přesně to, co vidíš. Zvládl jsi to, pomoc bys úspěšně přivolal.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Nevím, tak položím telefon.",
            "result": "Dispečer by ti poradil, ale telefon jsi položil.",
            "next": "d3a"
          },
          {
            "label": "Hýbu mu nohou, abych to zjistil.",
            "result": "Hýbání bolí a nic nového nezjistíš.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Dispečer ti může poradit, když zůstaneš na lince.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nehýbu nohou a řeknu, co vidím.",
            "result": "Noha odpočívá a dispečer tě slyší. Řekneš mu, co vidíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Telefon nechám položený.",
            "result": "Bez hovoru ti nikdo neporadí. Zavolat můžeš znovu.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Telefon můžeš znovu zvednout a volat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nehýbu nohou a řeknu, co vidím.",
            "result": "Noha odpočívá a dispečer tě slyší. Řekneš mu, co vidíš.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Hýbání bolí a nic nového nezjistíš.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nehýbu nohou a řeknu, co vidím.",
            "result": "Noha odpočívá a dispečer tě slyší. Řekneš mu, co vidíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Hýbu nohou ještě víc.",
            "result": "Bolest sílí. Přestat pořád můžeš.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád můžeš přestat a mluvit dál.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nehýbu nohou a řeknu, co vidím.",
            "result": "Noha odpočívá a dispečer tě slyší. Řekneš mu, co vidíš.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Bolavou nohu nech v klidu.",
      "Zavolej dospělého nebo 112.",
      "Řekni, kde jste a co vidíš."
    ],
    "defaultVisible": false,
    "review": [
      "health"
    ]
  },
  {
    "id": "R26",
    "title": "Pes se rozběhl k tobě",
    "topic": "bezpečnost",
    "icon": "leaf",
    "situation": "Jdeš parkem a cizí pes se k tobě rozběhl. Je blízko a vrčí.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Pes stojí před tebou.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Uteču pryč co nejrychleji.",
            "result": "Běh psa láká běžet za tebou.",
            "next": "d1a"
          },
          {
            "label": "Křičím na psa a mávám rukama.",
            "result": "Křik a mávání psa rozruší.",
            "next": "d1b"
          },
          {
            "label": "Zůstanu v klidu a nehýbu se.",
            "result": "Pes tě sleduje a uklidňuje se. Klid psovi pomáhá uklidnit se.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Běh psa láká běžet za tebou.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zastavím se a stojím v klidu.",
            "result": "Pes se uklidňuje. Ruce máš v klidu u těla.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Běžím dál a křičím.",
            "result": "Křik a běh psa rozruší víc. Zastavit se pořád můžeš.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Pořád se můžeš zastavit a stát v klidu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zastavím se a stojím v klidu.",
            "result": "Pes se uklidňuje. Ruce máš v klidu u těla.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Křik a mávání psa rozruší.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zastavím se a stojím v klidu.",
            "result": "Pes se uklidňuje. Ruce máš v klidu u těla.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Křičím na něj dál.",
            "result": "Pes vrčí víc. Ztišit se pořád můžeš.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád můžeš ztišit hlas a stát.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Zastavím se a stojím v klidu.",
            "result": "Pes se uklidňuje. Ruce máš v klidu u těla.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Pes je pořád blízko.",
        "question": "Co pes právě dělá?",
        "options": [
          {
            "label": "Vrčí, tak jdu pomalu pryč.",
            "result": "Pomalé kroky psa nerozruší. Vzdaluješ se od něj.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Vrčí, tak jdu rychle pryč.",
            "result": "Rychlé kroky psa rozruší.",
            "next": "d2a"
          },
          {
            "label": "Dám mu jídlo z kapsy.",
            "result": "Jídlo psa nezastaví.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Rychlé kroky psa rozruší a jde za tebou.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu pomalu pryč a volám dospělého.",
            "result": "Vzdaluješ se a dospělý o psovi ví. Pes zůstává za tebou.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Jdu ještě rychleji pryč.",
            "result": "Pes jde pořád za tebou. Zpomalit pořád můžeš.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Pořád můžeš zpomalit a jít pomalu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu pomalu pryč a volám dospělého.",
            "result": "Vzdaluješ se a dospělý o psovi ví. Pes zůstává za tebou.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Jídlo psa nezastaví a ruka je blízko tlamy.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu pomalu pryč a volám dospělého.",
            "result": "Vzdaluješ se a dospělý o psovi ví. Pes zůstává za tebou.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Dávám mu další jídlo.",
            "result": "Ruka je pořád blízko tlamy. Stáhnout ji pořád můžeš.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Pořád můžeš ruku stáhnout a jít pomalu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu pomalu pryč a volám dospělého.",
            "result": "Vzdaluješ se a dospělý o psovi ví. Pes zůstává za tebou.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Jsi dál od psa. Někdo dospělý je poblíž.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vracím se k psovi si hrát.",
            "result": "Pes před chvílí vrčel a hrát si nechce.",
            "next": "d3a"
          },
          {
            "label": "Řeknu dospělému, co se stalo.",
            "result": "Dospělý ví o psovi a pomůže ti. Ty jsi v bezpečí.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Nic nikomu neříkám.",
            "result": "Dospělý o psovi neví.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Pes před chvílí vrčel a hrát si nechce.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu pryč a říkám to dospělému.",
            "result": "Jsi dál od psa a dospělý o něm ví. Hra počká na jindy.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Jdu k němu ještě blíž.",
            "result": "Pes vrčí znovu. Ustoupit pořád můžeš.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Pořád můžeš ustoupit a jít pryč.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu pryč a říkám to dospělému.",
            "result": "Jsi dál od psa a dospělý o něm ví. Hra počká na jindy.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Dospělý o psovi neví a pes je pořád volný.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu pryč a říkám to dospělému.",
            "result": "Jsi dál od psa a dospělý o něm ví. Hra počká na jindy.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odcházím a dál mlčím.",
            "result": "Pes zůstává volný v parku. Říct to pořád můžeš.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu pryč a říkám to dospělému.",
            "result": "Jsi dál od psa a dospělý o něm ví. Hra počká na jindy.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Před psem neutíkej ani nekřič.",
      "Stůj v klidu a jdi pomalu pryč.",
      "Řekni o psovi dospělému."
    ],
    "defaultVisible": false,
    "review": []
  },
  {
    "id": "R27",
    "title": "Našel jsi peněženku",
    "topic": "bezpečnost",
    "icon": "card",
    "situation": "Na ulici leží peněženka. Jsou v ní peníze a doklady.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Peněženka leží u chodníku.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Vezmu ji a dám ji dospělému.",
            "result": "Dospělý ví, co s peněženkou dál. Peníze i doklady zůstanou pohromadě.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Vezmu si z ní peníze.",
            "result": "Peníze nejsou tvoje.",
            "next": "d1a"
          },
          {
            "label": "Nechám ji ležet a odejdu.",
            "result": "Peněženka leží dál na ulici.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Peníze nejsou tvoje a někomu chybí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vezmu ji a nesu ji dospělému.",
            "result": "Peněženka je u tebe v bezpečí. Dospělý ví, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Vezmu si ještě další peníze.",
            "result": "Další peníze nic nespraví. Vrátit je pořád můžeš.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Peníze pořád můžeš vrátit zpět.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vezmu ji a nesu ji dospělému.",
            "result": "Peněženka je u tebe v bezpečí. Dospělý ví, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Peněženka leží dál a může ji vzít kdokoli.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vezmu ji a nesu ji dospělému.",
            "result": "Peněženka je u tebe v bezpečí. Dospělý ví, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Odcházím dál bez ní.",
            "result": "Peněženka pořád leží na ulici. Vrátit se pořád můžeš.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád se můžeš vrátit a vzít ji.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vezmu ji a nesu ji dospělému.",
            "result": "Peněženka je u tebe v bezpečí. Dospělý ví, co dál.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Díváš se, co v peněžence je.",
        "question": "Co v ní vidíš?",
        "options": [
          {
            "label": "Peníze, tak si je nechám.",
            "result": "Peníze nejsou tvoje.",
            "next": "d2a"
          },
          {
            "label": "Peníze a doklady, tak ji odevzdám.",
            "result": "Všechno zůstane pohromadě. Dospělý peněženku předá dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Doklady, tak je vyhodím.",
            "result": "Bez dokladů se majitel hůř hledá.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Peníze nejsou tvoje a někomu chybí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Všechno nechám pohromadě a odevzdám ji.",
            "result": "Peníze i doklady jsou pohromadě. Dospělý ví, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Nechám si i doklady.",
            "result": "Doklady taky nejsou tvoje. Odevzdat je pořád můžeš.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Pořád můžeš všechno odevzdat dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Všechno nechám pohromadě a odevzdám ji.",
            "result": "Peníze i doklady jsou pohromadě. Dospělý ví, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Bez dokladů se majitel hůř hledá.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Všechno nechám pohromadě a odevzdám ji.",
            "result": "Peníze i doklady jsou pohromadě. Dospělý ví, co dál.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Vyhodím i peníze.",
            "result": "Vyhození nic nespraví. Posbírat to pořád můžeš.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Pořád můžeš všechno posbírat a odevzdat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Všechno nechám pohromadě a odevzdám ji.",
            "result": "Peníze i doklady jsou pohromadě. Dospělý ví, co dál.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Někdo dospělý tu právě není. Obchod je blízko.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Schovám si ji doma.",
            "result": "Doma ji majitel nenajde.",
            "next": "d3a"
          },
          {
            "label": "Nechám ji na ulici ležet.",
            "result": "Na ulici ji může vzít kdokoli.",
            "next": "d3b"
          },
          {
            "label": "Odnesu ji do obchodu nebo na policii.",
            "result": "Tam peněženku převezmou a uloží. Majitel ji tam může najít.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Doma ji majitel nenajde.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odnesu ji do obchodu a odevzdám.",
            "result": "V obchodě peněženku převezmou. Majitel ji tam může najít.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Schovám ji ještě líp.",
            "result": "Schovaná peněženka majiteli nepomůže. Odevzdat ji pořád můžeš.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Pořád ji můžeš odevzdat v obchodě.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odnesu ji do obchodu a odevzdám.",
            "result": "V obchodě peněženku převezmou. Majitel ji tam může najít.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Na ulici ji může vzít kdokoli.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odnesu ji do obchodu a odevzdám.",
            "result": "V obchodě peněženku převezmou. Majitel ji tam může najít.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odcházím a nechávám ji tam.",
            "result": "Peněženka pořád leží na ulici. Vzít ji pořád můžeš.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád ji můžeš vzít a odevzdat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Odnesu ji do obchodu a odevzdám.",
            "result": "V obchodě peněženku převezmou. Majitel ji tam může najít.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Nalezená peněženka není tvoje.",
      "Peníze i doklady nech pohromadě.",
      "Odevzdej ji dospělému nebo na policii."
    ],
    "defaultVisible": false,
    "review": []
  },
  {
    "id": "R28",
    "title": "Někdo chce, abys něco tajil",
    "topic": "bezpečnost",
    "icon": "lock",
    "situation": "Někdo ti říká, že ti něco ukáže. Nesmíš to prý říct ani dospělému.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Ten člověk čeká na tvoji odpověď.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Poslechnu a nic neřeknu.",
            "result": "Mlčení ti nepomůže.",
            "next": "d1a"
          },
          {
            "label": "Řeknu to dospělému, kterému věřím.",
            "result": "Dospělý ví, co se děje, a pomůže ti. Tajemství, které straší, se říká.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Jdu s ním se podívat.",
            "result": "Jít s ním, když to má být tajemství, není bezpečné.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Mlčení ti nepomůže a pořád na to myslíš.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nejdu s ním a říkám to dospělému.",
            "result": "Jsi pryč od toho člověka. Dospělý ví, co se děje.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Dál o tom mlčím.",
            "result": "Mlčení nic nespraví. Říct to pořád můžeš.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nejdu s ním a říkám to dospělému.",
            "result": "Jsi pryč od toho člověka. Dospělý ví, co se děje.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Jít s ním, když to má být tajemství, není bezpečné.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nejdu s ním a říkám to dospělému.",
            "result": "Jsi pryč od toho člověka. Dospělý ví, co se děje.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Jdu s ním ještě dál.",
            "result": "Další cesta nic nespraví. Otočit se pořád můžeš.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád se můžeš otočit a odejít.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Nejdu s ním a říkám to dospělému.",
            "result": "Jsi pryč od toho člověka. Dospělý ví, co se děje.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Přemýšlíš, jaké tajemství to je.",
        "question": "Jak se u něj cítíš?",
        "options": [
          {
            "label": "Straší mě, tak raději mlčím.",
            "result": "Strach mlčením nezmizí.",
            "next": "d2a"
          },
          {
            "label": "Je mi zle, tak to tajím.",
            "result": "Špatný pocit mlčením nezmizí.",
            "next": "d2b"
          },
          {
            "label": "Bolí nebo straší, tak to říkám.",
            "result": "Takové tajemství se dospělému říká vždycky. Není to tvoje chyba.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Strach mlčením nezmizí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému, i když se bojím.",
            "result": "Dospělý tě vyslechne a pomůže ti. Strach je v pořádku.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Mlčím o tom dál.",
            "result": "Mlčení strach nezmění. Říct to pořád můžeš.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému, i když se bojím.",
            "result": "Dospělý tě vyslechne a pomůže ti. Strach je v pořádku.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Špatný pocit mlčením nezmizí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému, i když se bojím.",
            "result": "Dospělý tě vyslechne a pomůže ti. Strach je v pořádku.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Tajím to dál před všemi.",
            "result": "Tajení nic nespraví. Říct to pořád můžeš.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému, i když se bojím.",
            "result": "Dospělý tě vyslechne a pomůže ti. Strach je v pořádku.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Ten člověk ti znovu píše a vyhrožuje.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému hned teď.",
            "result": "Dospělý ví o výhrůžkách a pomůže ti. Sám na to nejsi.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Bojím se a nic neříkám.",
            "result": "Strach je v pořádku, ale dospělý to má vědět.",
            "next": "d3a"
          },
          {
            "label": "Slibuju mu, že budu mlčet.",
            "result": "Slib mlčení výhrůžky nezastaví.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Strach je v pořádku, ale dospělý to má vědět.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému, i když jsem slíbil mlčet.",
            "result": "Slib vynucený strachem neplatí. Dospělý ti pomůže.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Dál o tom mlčím.",
            "result": "Mlčení výhrůžky nezastaví. Říct to pořád můžeš.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému, i když jsem slíbil mlčet.",
            "result": "Slib vynucený strachem neplatí. Dospělý ti pomůže.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Slib mlčení výhrůžky nezastaví.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému, i když jsem slíbil mlčet.",
            "result": "Slib vynucený strachem neplatí. Dospělý ti pomůže.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Slibuju mu to znovu.",
            "result": "Další slib nic nespraví. Říct to pořád můžeš.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád to můžeš říct dospělému.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Řeknu to dospělému, i když jsem slíbil mlčet.",
            "result": "Slib vynucený strachem neplatí. Dospělý ti pomůže.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Tajemství, které bolí, se říká.",
      "Tajemství, které straší, se říká.",
      "Řekni to dospělému, kterému věříš."
    ],
    "defaultVisible": false,
    "review": []
  },
  {
    "id": "R29",
    "title": "Rozbitý telefon",
    "topic": "bezpečnost",
    "icon": "mobile",
    "situation": "Jsi venku a potřebuješ zavolat dospělého. Telefon ti spadl a nefunguje.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Obrazovka je tmavá a telefon nereaguje.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Jdu domů sám za tmy.",
            "result": "Za tmy se cesta hledá hůř.",
            "next": "d1a"
          },
          {
            "label": "Čekám, až telefon zase půjde.",
            "result": "Rozbitý telefon se sám neopraví.",
            "next": "d1b"
          },
          {
            "label": "Poprosím dospělého poblíž o telefon.",
            "result": "Dospělý ti telefon půjčí nebo zavolá sám. Dovoláš se, kam potřebuješ.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Za tmy se cesta hledá hůř.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a prosím o telefon.",
            "result": "Dospělý ti pomůže zavolat. Sám za tmy jít nemusíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Jdu dál tmou sám.",
            "result": "Tma cestu neulehčí. Zastavit se pořád můžeš.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Pořád se můžeš zastavit u lidí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a prosím o telefon.",
            "result": "Dospělý ti pomůže zavolat. Sám za tmy jít nemusíš.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "Rozbitý telefon se sám neopraví.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a prosím o telefon.",
            "result": "Dospělý ti pomůže zavolat. Sám za tmy jít nemusíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Čekám dál u telefonu.",
            "result": "Čekání telefon neopraví. Poprosit pořád můžeš.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád můžeš poprosit dospělého poblíž.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu k dospělému a prosím o telefon.",
            "result": "Dospělý ti pomůže zavolat. Sám za tmy jít nemusíš.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Rozhlížíš se kolem sebe.",
        "question": "Co kolem sebe vidíš?",
        "options": [
          {
            "label": "Vidím obchod, tak jdu dovnitř.",
            "result": "V obchodě ti pomůžou zavolat. Jsi mezi lidmi.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Vidím obchod, tak jdu pryč.",
            "result": "Pryč od lidí se pomoc hledá hůř.",
            "next": "d2a"
          },
          {
            "label": "Nevidím nikoho, tak běžím domů.",
            "result": "Běh za tmy cestu neulehčí.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Pryč od lidí se pomoc hledá hůř.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu a prosím o pomoc.",
            "result": "V obchodě ti pomůžou zavolat. Jsi mezi lidmi.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Jdu ještě dál od obchodu.",
            "result": "Dál od lidí je pomoc dál. Vrátit se pořád můžeš.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Pořád se můžeš vrátit do obchodu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu a prosím o pomoc.",
            "result": "V obchodě ti pomůžou zavolat. Jsi mezi lidmi.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Běh za tmy cestu neulehčí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu a prosím o pomoc.",
            "result": "V obchodě ti pomůžou zavolat. Jsi mezi lidmi.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Běžím dál domů tmou.",
            "result": "Tma pořád cestu ztěžuje. Zastavit se pořád můžeš.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Pořád se můžeš zastavit a rozhlédnout.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Jdu do obchodu a prosím o pomoc.",
            "result": "V obchodě ti pomůžou zavolat. Jsi mezi lidmi.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Dospělý v obchodě ti telefon nepůjčí.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vzdám to a odcházím.",
            "result": "Bez hovoru dospělý neví, kde jsi.",
            "next": "d3a"
          },
          {
            "label": "Poprosím jiného dospělého o pomoc.",
            "result": "Jiný dospělý ti může pomoct zavolat. Zkusit to znovu je v pořádku.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Beru si telefon bez dovolení.",
            "result": "Cizí telefon se bez dovolení nebere.",
            "next": "d3b"
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Bez hovoru dospělý neví, kde jsi.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím telefon a prosím jiného dospělého.",
            "result": "Telefon je zpátky u majitele. Jiný dospělý ti může pomoct.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Odcházím dál bez pomoci.",
            "result": "Bez pomoci se domů dostává hůř. Vrátit se pořád můžeš.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Pořád se můžeš vrátit a poprosit.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím telefon a prosím jiného dospělého.",
            "result": "Telefon je zpátky u majitele. Jiný dospělý ti může pomoct.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Cizí telefon se bez dovolení nebere.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím telefon a prosím jiného dospělého.",
            "result": "Telefon je zpátky u majitele. Jiný dospělý ti může pomoct.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Držím ho dál bez dovolení.",
            "result": "Držení nic nespraví. Vrátit ho pořád můžeš.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád ho můžeš vrátit a poprosit.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Vrátím telefon a prosím jiného dospělého.",
            "result": "Telefon je zpátky u majitele. Jiný dospělý ti může pomoct.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Rozbitý telefon se sám neopraví.",
      "Popros dospělého poblíž o telefon.",
      "Pomoc najdeš i v obchodě."
    ],
    "defaultVisible": false,
    "review": []
  },
  {
    "id": "R30",
    "title": "Sám doma a zvoní někdo cizí",
    "topic": "bezpečnost",
    "icon": "key",
    "situation": "Jsi sám doma a někdo zvoní u dveří. Nikoho nečekáš.",
    "start": "n1",
    "nodes": {
      "n1": {
        "stage": 1,
        "text": "Zvonek zvoní znovu.",
        "question": "Co uděláš první?",
        "options": [
          {
            "label": "Neotevřu a zavolám dospělého.",
            "result": "Dveře zůstávají zavřené. Dospělý ti poradí, co dál.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Otevřu dveře a podívám se.",
            "result": "Dveře se cizímu člověku neotvírají.",
            "next": "d1a"
          },
          {
            "label": "Jdu ke dveřím a poslouchám.",
            "result": "U dveří tě ten člověk může slyšet.",
            "next": "d1b"
          }
        ]
      },
      "d1a": {
        "stage": 1,
        "text": "Otevřené dveře cizího člověka pustí blíž.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neotevřu a volám dospělého.",
            "result": "Dveře jsou zavřené a dospělý ti poradí. U dveří stát nemusíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Nechám dveře otevřené.",
            "result": "Otevřené dveře nic nespraví. Zavřít je pořád můžeš.",
            "next": "d1a2"
          }
        ]
      },
      "d1a2": {
        "stage": 1,
        "text": "Pořád můžeš dveře zavřít a volat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neotevřu a volám dospělého.",
            "result": "Dveře jsou zavřené a dospělý ti poradí. U dveří stát nemusíš.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "d1b": {
        "stage": 1,
        "text": "U dveří tě ten člověk může slyšet.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neotevřu a volám dospělého.",
            "result": "Dveře jsou zavřené a dospělý ti poradí. U dveří stát nemusíš.",
            "next": "n2",
            "safe": true
          },
          {
            "label": "Zůstávám u dveří a poslouchám dál.",
            "result": "Poslouchání nic nespraví. Odejít pořád můžeš.",
            "next": "d1b2"
          }
        ]
      },
      "d1b2": {
        "stage": 1,
        "text": "Pořád můžeš odejít od dveří.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neotevřu a volám dospělého.",
            "result": "Dveře jsou zavřené a dospělý ti poradí. U dveří stát nemusíš.",
            "next": "n2",
            "safe": true
          }
        ]
      },
      "n2": {
        "stage": 2,
        "text": "Ten člověk mluví za dveřmi.",
        "question": "Co za dveřmi slyšíš?",
        "options": [
          {
            "label": "Nese balíček, tak otevřu.",
            "result": "Balíček může počkat a dveře se neotvírají.",
            "next": "d2a"
          },
          {
            "label": "Nese balíček, tak neotevřu a volám.",
            "result": "Balíček počká na dospělého. Dveře zůstávají zavřené.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Říká tvoje jméno, tak otevřu.",
            "result": "Jméno může znát i cizí člověk.",
            "next": "d2b"
          }
        ]
      },
      "d2a": {
        "stage": 2,
        "text": "Balíček může počkat a dveře se neotvírají.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neotevřu a říkám to dospělému.",
            "result": "Dospělý ví, kdo zvoní. Dveře zůstávají zavřené.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Beru balíček dovnitř.",
            "result": "Balíček nic nespraví. Zavřít dveře pořád můžeš.",
            "next": "d2a2"
          }
        ]
      },
      "d2a2": {
        "stage": 2,
        "text": "Pořád můžeš dveře zavřít a volat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neotevřu a říkám to dospělému.",
            "result": "Dospělý ví, kdo zvoní. Dveře zůstávají zavřené.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "d2b": {
        "stage": 2,
        "text": "Jméno může znát i cizí člověk.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neotevřu a říkám to dospělému.",
            "result": "Dospělý ví, kdo zvoní. Dveře zůstávají zavřené.",
            "next": "n3",
            "safe": true
          },
          {
            "label": "Otevírám dveře dokořán.",
            "result": "Otevřené dveře nic nespraví. Zavřít je pořád můžeš.",
            "next": "d2b2"
          }
        ]
      },
      "d2b2": {
        "stage": 2,
        "text": "Pořád můžeš dveře zavřít a volat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Neotevřu a říkám to dospělému.",
            "result": "Dospělý ví, kdo zvoní. Dveře zůstávají zavřené.",
            "next": "n3",
            "safe": true
          }
        ]
      },
      "n3": {
        "stage": 3,
        "text": "Ten člověk zvoní znovu a znovu.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Otevřu, aby přestal zvonit.",
            "result": "Otevření zvonění nezastaví.",
            "next": "d3a"
          },
          {
            "label": "Křičím na něj přes dveře.",
            "result": "Křik může toho člověka rozzlobit.",
            "next": "d3b"
          },
          {
            "label": "Neotevřu a zavolám 112, když se bojím.",
            "result": "Zavolat 112 je v pořádku, když se bojíš. Dispečer ti poradí, co dál.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3a": {
        "stage": 3,
        "text": "Otevření zvonění nezastaví a pustí ho blíž.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Ztiším se, neotevřu a zavolám 112.",
            "result": "Dveře jsou zavřené a dispečer ti poradí. Křičet nemusíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Nechám dveře otevřené.",
            "result": "Otevřené dveře nic nespraví. Zavřít je pořád můžeš.",
            "next": "d3a2"
          }
        ]
      },
      "d3a2": {
        "stage": 3,
        "text": "Pořád můžeš dveře zavřít a volat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Ztiším se, neotevřu a zavolám 112.",
            "result": "Dveře jsou zavřené a dispečer ti poradí. Křičet nemusíš.",
            "next": "end",
            "safe": true
          }
        ]
      },
      "d3b": {
        "stage": 3,
        "text": "Křik může toho člověka rozzlobit.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Ztiším se, neotevřu a zavolám 112.",
            "result": "Dveře jsou zavřené a dispečer ti poradí. Křičet nemusíš.",
            "next": "end",
            "safe": true
          },
          {
            "label": "Křičím na něj dál.",
            "result": "Křik nic nespraví. Ztišit se pořád můžeš.",
            "next": "d3b2"
          }
        ]
      },
      "d3b2": {
        "stage": 3,
        "text": "Pořád můžeš ztišit hlas a volat.",
        "question": "Co uděláš teď?",
        "options": [
          {
            "label": "Ztiším se, neotevřu a zavolám 112.",
            "result": "Dveře jsou zavřené a dispečer ti poradí. Křičet nemusíš.",
            "next": "end",
            "safe": true
          }
        ]
      }
    },
    "card": [
      "Cizímu člověku dveře neotvírej.",
      "Balíček počká na dospělého.",
      "Když se bojíš, zavolej 112."
    ],
    "defaultVisible": false,
    "review": []
  }
];
