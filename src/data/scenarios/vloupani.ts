/** Scénář „Vloupání“ (1.18.7, číslo 19 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const VLOUPANI: Scenario = {
  id: "vloupani",
  seq: 19,
  icon: "🚨",
  title: "Vloupání",
  description: "Někdo cizí je u nás doma.",
  number: "158",
  numberName: "policie",
  illustration: "illustrations/vloupani.svg",
  safetyBefore: "Zůstaň, kde jsi. Nechoď k němu.",
  safetyAfter: "Zůstaň, kde jsi, nechoď ven, když je u dveří, a nech telefon zapnutý.",
  category: "bezpecnost",
  steps: [
    {
      question: "Dobrý den, tísňová linka 158, policie. Co se stalo?",
      options: [
        {
          text: "Někdo cizí je u nás doma. Slyším ho.",
          ok: true,
          reply: "Dobře, rozumím. Zůstaň, kde jsi, a nechoď k němu. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Někdo je u nás.",
          ok: false,
          reply: "Dobře. A znáš toho člověka? Jsi doma sám/sama?",
          tip: "Řekni rovnou, že je to cizí člověk a že jsi doma sám/sama."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Slyšíš někoho cizího u vás doma?",
          tip: "Zkus říct, co se děje — že je u vás doma někdo cizí."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Kde ten člověk je? Slyšíš ho?",
      options: [
        {
          text: "V obýváku.",
          ok: true,
          reply: "Dobře. Zůstaň, kde jsi, a nechoď k němu."
        },
        {
          text: "Nevím, kde je.",
          ok: true,
          reply: "To nevadí. Zůstaň, kde jsi, a nechoď k němu."
        },
        {
          text: "Jdu se podívat.",
          ok: false,
          reply: "Ne, nechoď k němu. Zůstaň, kde jsi.",
          tip: "Nechoď k cizímu člověku. Zůstaň, kde jsi."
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
          text: "Nevím, kde bydlím.",
          ok: false,
          reply: "Zkus si vzpomenout. Jak se jmenuje tvoje ulice?",
          tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město."
        },
        {
          text: "Doma.",
          ok: false,
          reply: "Dobře. A jak se jmenuje tvoje ulice?",
          tip: "„Doma\" nestačí — policie potřebuje celou adresu."
        }
      ],
      skill: "uvedl-adresu"
    },
    {
      question: "Zamkl/a jsi se, kde jsi? Můžeš zamknout dveře?",
      options: [
        {
          text: "Ano, jsem zamčený/á v pokoji.",
          ok: true,
          reply: "Výborně. Zůstaň tam a nechoď k němu."
        },
        {
          text: "Ne, dveře zamknout nejdou.",
          ok: true,
          reply: "To nevadí. Zůstaň potichu, kde jsi."
        },
        {
          text: "Nevím, kde jsou dveře.",
          ok: false,
          reply: "To nevadí. Zůstaň, kde jsi, a nechoď k němu.",
          tip: "Zůstaň, kde jsi. Nechoď k němu ani ke dveřím."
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
          reply: "Dobře. Zůstaňte spolu, kde jste, a nechoďte k němu."
        },
        {
          text: "Nevím, jestli je někdo doma.",
          ok: false,
          reply: "To nevadí. Zůstaň, kde jsi, a nechoď k němu.",
          tip: "Když nevíš, zůstaň, kde jsi, a nechoď k němu."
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
    },
    {
      question: "Zůstaň, kde jsi, a nechoď ven. Zvládneš to?",
      options: [
        {
          text: "Ano, zůstanu.",
          ok: true,
          reply: "Výborně. Přesně tak."
        },
        {
          text: "Bojím se.",
          ok: true,
          reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Zůstaň, kde jsi — pomoc bys úspěšně přivolal/a. Tohle je trénink, nikdo doopravdy nejel."
        },
        {
          text: "Ne, půjdu ven.",
          ok: false,
          reply: "Ne, nechoď ven, když je u dveří. Zůstaň, kde jsi.",
          tip: "Nechoď ven, když je někdo cizí u dveří. Zůstaň, kde jsi."
        }
      ],
      skill: "sel-do-bezpeci"
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň, kde jsi, a nechoď k němu. Tohle byl trénink."
};
