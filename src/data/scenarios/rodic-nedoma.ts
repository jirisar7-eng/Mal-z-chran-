/** Scénář „Rodič není doma“ — přepis varianta (b), obecná podoba (1.18.7, číslo 10 z 23). */
import type { Scenario } from "../../types";

export const RODIC_NEDOMA: Scenario = {
  id: "rodic-nedoma",
  seq: 10,
  icon: "🏠",
  title: "Rodič není doma",
  description: "Jsem doma sám/sama a něco se rozbilo.",
  number: "112",
  numberName: "tísňová linka",
  illustration: "illustrations/alone.svg",
  safetyBefore: "Zůstaň, kde jsi. Nesahej na rozbité věci — ani na vodu, když teče.",
  safetyAfter: "Nech telefon u sebe. Když ti dispečer řekne, zavolej někomu dospělému.",
  category: "jine",
  steps: [
    {
      question: "Dobrý den, tísňová linka 112. Co se stalo?",
      options: [
        {
          text: "Jsem doma sám/sama a praskla trubka, teče voda.",
          ok: true,
          reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Něco se rozbilo.",
          ok: false,
          reply: "Dobře. A co se rozbilo?",
          tip: "Řekni rovnou, co se stalo — třeba: „Praskla trubka a teče voda."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Rozhlédni se a řekni mi, co vidíš.",
          tip: "Zkus popsat, co vidíš — co se rozbilo."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Co se rozbilo? Řekni mi to.",
      options: [
        {
          text: "Teče voda — praskla trubka.",
          ok: true,
          reply: "Dobře, rozumím. Do vody nechoď."
        },
        {
          text: "Rozbilo se sklo nebo nádobí.",
          ok: true,
          reply: "Dobře, rozumím. Na střepy nesahej."
        },
        {
          text: "Nevím, co se rozbilo.",
          ok: true,
          reply: "To nevadí. Nesahej na to a zůstaň, kde jsi."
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
      question: "Je u toho něco nebezpečného? Třeba voda u elektřiny, nebo střepy na zemi?",
      options: [
        {
          text: "Ano, voda je u zásuvky.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Do vody nechoď a zásuvky se nedotýkej."
        },
        {
          text: "Ano, jsou tu střepy na zemi.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Na střepy nesahej a nechoď tam."
        },
        {
          text: "Ne, nic nebezpečného nevidím.",
          ok: true,
          reply: "Dobře. I tak na to nesahej."
        }
      ],
      skill: "sel-do-bezpeci"
    },
    {
      question: "Nesahej na to. Jsi v bezpečí?",
      options: [
        {
          text: "Ano, jsem v bezpečí.",
          ok: true,
          reply: "Výborně. Zůstaň, kde jsi."
        },
        {
          text: "Ne, bojím se.",
          ok: true,
          reply: "To je v pořádku, bát se můžeš. Zůstaň, kde jsi — jsi statečný/á, že jsi zavolal/a."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Zůstaň, kde jsi, a na nic nesahej.",
          tip: "Když nevíš, zůstaň, kde jsi, a na nic nesahej."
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
          reply: "Dobře. Zůstaň, kde jsi, a nech telefon zapnutý."
        },
        {
          text: "Ano, je tu někdo.",
          ok: true,
          reply: "Dobře. Zůstaňte spolu a na rozbité věci nesahejte."
        },
        {
          text: "Nevím, jestli je někdo doma.",
          ok: false,
          reply: "To nevadí. Zůstaň, kde jsi, a počkej na někoho dospělého.",
          tip: "Když nevíš, zůstaň, kde jsi, a počkej na někoho dospělého."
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
          reply: "Výborně. Po tréninku to řekni někomu dospělému sám/sama — ukaž jim, co ses naučil/a."
        },
        {
          text: "Ne, nevím číslo.",
          ok: true,
          reply: "To nevadí. Po tréninku to řekni někomu dospělému sám/sama."
        },
        {
          text: "Mám číslo jen na někoho dospělého.",
          ok: true,
          reply: "To stačí. Po tréninku to řekni někomu dospělému sám/sama — ukaž jim, co ses naučil/a."
        }
      ]
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň, kde jsi, a nesahej na rozbité věci. Tohle byl trénink."
};
