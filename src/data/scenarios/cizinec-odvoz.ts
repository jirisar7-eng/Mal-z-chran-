/** Scénář „Cizí člověk nabízí odvoz“ (1.18.7, číslo 20 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const CIZINEC_ODVOZ: Scenario = {
  id: "cizinec-odvoz",
  seq: 20,
  icon: "🚗",
  title: "Cizí člověk nabízí odvoz",
  description: "Někdo cizí mi nabízí, že mě odveze autem.",
  number: "158",
  numberName: "policie",
  illustration: "illustrations/cizinec-odvoz.svg",
  safetyBefore: "Nechoď k autu. Nesedej si.",
  safetyAfter: "Jdi pryč, k lidem nebo do obchodu, a řekni to někomu dospělému. Nech telefon zapnutý.",
  category: "bezpecnost",
  steps: [
    {
      question: "Dobrý den, tísňová linka 158, policie. Co se stalo?",
      options: [
        {
          text: "Někdo cizí mi nabízí, že mě odveze autem.",
          ok: true,
          reply: "Dobře, rozumím. Nechoď k autu a nesedej si. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Někdo na mě mluví.",
          ok: false,
          reply: "Dobře. A co ti říká? Nabízí ti odvoz autem?",
          tip: "Řekni rovnou, že ti cizí člověk nabízí odvoz autem."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Nabízí ti někdo cizí odvoz autem?",
          tip: "Zkus říct, co se děje — že ti cizí člověk nabízí odvoz."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Kde jsi? Jsi u auta?",
      options: [
        {
          text: "Stojím na chodníku, dál od auta.",
          ok: true,
          reply: "Výborně. Zůstaň dál od auta."
        },
        {
          text: "Jsem u auta.",
          ok: true,
          reply: "Dobře. Odejdi od auta pryč, k lidem."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Jsi u auta, nebo dál od něj?",
          tip: "Zkus říct, jestli jsi u auta, nebo dál od něj."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Kde jsi? Řekni mi, kde stojíš.",
      options: [
        {
          text: "{ADDR}",
          ok: true,
          reply: "Děkuji, adresu mám zapsanou."
        },
        {
          text: "U obchodu.",
          ok: false,
          reply: "Dobře. A jak se jmenuje ta ulice?",
          tip: "Řekni celou adresu — ulici, číslo a město — nebo popiš, co vidíš kolem sebe."
        },
        {
          text: "Nevím, kde jsem.",
          ok: false,
          reply: "To nevadí. Rozhlédni se — vidíš obchod, nebo ceduli s názvem ulice?",
          tip: "Popiš, co vidíš kolem sebe — obchod, zastávku, nebo ceduli s názvem ulice."
        }
      ],
      skill: "uvedl-adresu"
    },
    {
      question: "Jdi pryč od auta, k lidem nebo do obchodu. Zvládneš to?",
      options: [
        {
          text: "Ano, jdu pryč.",
          ok: true,
          reply: "Výborně. Přesně tak."
        },
        {
          text: "Bojím se.",
          ok: true,
          reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Jdi pryč od auta, k lidem."
        },
        {
          text: "Ne, zůstanu u auta.",
          ok: false,
          reply: "Ne, u auta nezůstávej. Jdi pryč, k lidem.",
          tip: "Nechoď k autu a nesedej si. Jdi pryč, k lidem."
        }
      ],
      skill: "sel-do-bezpeci"
    },
    {
      question: "Jak vypadá to auto? Jakou má barvu?",
      options: [
        {
          text: "Červené auto.",
          ok: true,
          reply: "Dobře. A jak vypadá ten člověk?"
        },
        {
          text: "Nevím, jakou má barvu, ale je velké.",
          ok: true,
          reply: "Dobře. A jak vypadá ten člověk?"
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Zkus popsat auto — barvu nebo velikost.",
          tip: "Zkus popsat auto — barvu nebo velikost. A jak vypadá ten člověk?"
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Jak vypadá ten člověk?",
      options: [
        {
          text: "Muž s čepicí.",
          ok: true,
          reply: "Dobře."
        },
        {
          text: "Žena s brýlemi.",
          ok: true,
          reply: "Dobře."
        },
        {
          text: "Nevím, jak vypadá.",
          ok: false,
          reply: "To nevadí. Zkus popsat, jak ten člověk vypadá.",
          tip: "Zkus popsat, jak ten člověk vypadá — třeba čepici nebo brýle."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Řekni to hned někomu dospělému. Je u tebe někdo dospělý?",
      options: [
        {
          text: "Ano, je tu někdo dospělý.",
          ok: true,
          reply: "Výborně. Řekni mu to hned."
        },
        {
          text: "Ne, jsem tu sám/sama.",
          ok: true,
          reply: "Dobře. Zůstaň u lidí a řekni to někomu dospělému, jakmile někoho uvidíš."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Rozhlédni se, jestli je u tebe někdo dospělý.",
          tip: "Rozhlédni se, jestli je u tebe někdo dospělý — a řekni mu to hned."
        }
      ],
      skill: "sel-do-bezpeci"
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Nechoď k cizím autům a řekni to někomu dospělému. Tohle byl trénink."
};
