/** Scénář „Dítě samo doma“ (1.18.7, číslo 23 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const DITE_SAMO_DOMA: Scenario = {
  id: "dite-samo-doma",
  seq: 23,
  icon: "🛋️",
  title: "Dítě samo doma",
  description: "Jsem doma sám/sama, bojím se a nevím, co mám dělat.",
  number: "112",
  numberName: "tísňová linka",
  illustration: "illustrations/dite-samo-doma.svg",
  safetyBefore: "Zůstaň uvnitř. Neotvírej nikomu cizímu.",
  safetyAfter: "Zůstaň uvnitř, neotvírej nikomu cizímu a nech telefon zapnutý.",
  category: "jine",
  steps: [
    {
      question: "Dobrý den, tísňová linka 112. Co se stalo?",
      options: [
        {
          text: "Jsem doma sám/sama a bojím se. Nevím, co mám dělat.",
          ok: true,
          reply: "Dobře, rozumím. Zůstaň uvnitř a neotvírej nikomu cizímu. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Jsem doma sám/sama.",
          ok: false,
          reply: "Dobře. A bojíš se? Nevíš, co máš dělat?",
          tip: "Řekni i to, že se bojíš nebo nevíš, co dělat."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Jsi doma sám/sama? Bojíš se?",
          tip: "Zkus říct, co se děje — že jsi doma sám/sama a bojíš se."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Co slyšíš? Zvoní někdo, nebo slyšíš něco divného?",
      options: [
        {
          text: "Někdo zvoní.",
          ok: true,
          reply: "Dobře. Neotvírej nikomu cizímu."
        },
        {
          text: "Slyším něco divného.",
          ok: true,
          reply: "Dobře. Zůstaň uvnitř a neotvírej."
        },
        {
          text: "Nevím, co slyším.",
          ok: false,
          reply: "To nevadí. Poslouchej, jestli ještě něco slyšíš.",
          tip: "Zkus říct, co slyšíš — zvonění, nebo něco jiného."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Kde bydlíš? Řekni mi adresu.",
      options: [
        {
          text: "{ADDR}",
          ok: true,
          reply: "Děkuji, adresu mám zapsanou."
        },
        {
          text: "Doma.",
          ok: false,
          reply: "Dobře. A jak se jmenuje tvoje ulice?",
          tip: "„Doma\" nestačí — dispečer potřebuje celou adresu: ulici, číslo a město."
        },
        {
          text: "Nevím, kde bydlím.",
          ok: false,
          reply: "Zkus si vzpomenout. Jak se jmenuje ulice, kde bydlíš?",
          tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město."
        }
      ],
      skill: "uvedl-adresu"
    },
    {
      question: "Neotvírej nikomu cizímu. Rozumíš?",
      options: [
        {
          text: "Ano, neotevřu.",
          ok: true,
          reply: "Výborně. Přesně tak."
        },
        {
          text: "Bojím se.",
          ok: true,
          reply: "To je v pořádku, bát se můžeš. Zůstaň uvnitř a neotvírej."
        },
        {
          text: "Otevřu a podívám se.",
          ok: false,
          reply: "Ne, neotvírej. Zůstaň uvnitř.",
          tip: "Neotvírej nikomu cizímu. Zůstaň uvnitř."
        }
      ],
      skill: "sel-do-bezpeci"
    },
    {
      question: "Zůstaň uvnitř. Jsi uvnitř?",
      options: [
        {
          text: "Ano, jsem uvnitř.",
          ok: true,
          reply: "Výborně. Zůstaň tam."
        },
        {
          text: "Ne, jsem venku.",
          ok: true,
          reply: "Dobře. Jdi hned dovnitř a zůstaň tam."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Jsi doma, nebo venku?",
          tip: "Zůstaň uvnitř a nikomu neotvírej."
        }
      ],
      skill: "sel-do-bezpeci"
    },
    {
      question: "Je u tebe ještě někdo doma?",
      options: [
        {
          text: "Ne, jsem tu sám/sama.",
          ok: true,
          reply: "Dobře. Zůstaň uvnitř a nech telefon zapnutý."
        },
        {
          text: "Ano, je tu někdo.",
          ok: true,
          reply: "Dobře. Zůstaňte spolu uvnitř a neotvírejte."
        },
        {
          text: "Nevím, jestli je někdo doma.",
          ok: false,
          reply: "To nevadí. Zůstaň uvnitř a neotvírej.",
          tip: "Když nevíš, zůstaň uvnitř a neotvírej nikomu cizímu."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Máš telefon na někoho dospělého?",
      options: [
        {
          text: "Ano.",
          ok: true,
          reply: "Výborně. Po tréninku to řekni někomu dospělému sám/sama."
        },
        {
          text: "Ne, nevím číslo.",
          ok: true,
          reply: "To nevadí. Po tréninku to řekni někomu dospělému sám/sama."
        },
        {
          text: "Mám číslo jen na někoho dospělého.",
          ok: true,
          reply: "To stačí. Po tréninku to řekni někomu dospělému sám/sama."
        }
      ],
      skill: "sel-do-bezpeci"
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň uvnitř a neotvírej nikomu cizímu. Tohle byl trénink."
};
