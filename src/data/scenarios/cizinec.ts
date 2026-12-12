import type { Scenario } from "../../types";

export const CIZINEC: Scenario = {
  id: "cizinec",
  seq: 6,
  icon: "🚪",
  illustration: "illustrations/stranger.svg",
  safetyBefore: "Neotvírej cizím lidem. Zůstaň v bytě.",
  safetyAfter: "Neotvírej nikomu, koho neznáš, a nech telefon zapnutý.",
  category: "bezpecnost",
  title: "Cizí člověk",
  description: "Někdo cizí zvoní u dveří a já jsem doma sám/sama.",
  number: "158",
  numberName: "policie",
  steps: [
    {
      question: "Dobrý den, tísňová linka 158, policie. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Někdo cizí zvoní u dveří a jsem doma sám/sama.", ok: true, reply: "Dobře, rozumím. Neotvírej a zůstaň v bytě." },
        { text: "Někdo zvoní.", ok: false, reply: "Dobře. A znáš toho člověka? Jsi doma sám/sama?", tip: "Řekni rovnou, že je to cizí člověk a že jsi doma sám/sama." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Jsi doma sám/sama? Zvoní někdo u dveří?", tip: "Zkus říct, co se děje — kdo zvoní a jestli jsi doma sám/sama." },
      ],
    },
    {
      question: "Zvoní pořád? Slyšíš ho?",
      skill: "popsal-situaci",
      options: [
        { text: "Ano, zvoní pořád.", ok: true, reply: "Dobře. Neotvírej a zůstaň v bytě." },
        { text: "Ne, už nezvoní.", ok: true, reply: "Dobře. I tak zůstaň v bytě a neotvírej." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Poslouchej, jestli ještě zvoní.", tip: "Poslouchej, jestli někdo ještě zvoní." },
      ],
    },
    {
      question: "Kde bydlíš? Řekni mi adresu.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Nevím, kde bydlím.", ok: false, reply: "Zkus si vzpomenout. Jak se jmenuje tvoje ulice?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
        { text: "Doma.", ok: false, reply: "Dobře. A jak se jmenuje tvoje ulice?", tip: "„Doma“ nestačí — policie potřebuje celou adresu." },
      ],
    },
    {
      question: "Víš, kdo to je? Znáš ho?",
      skill: "popsal-situaci",
      options: [
        { text: "Ne, neznám ho.", ok: true, reply: "Dobře. Neotvírej nikomu, koho neznáš." },
        { text: "Nevím, kdo to je.", ok: false, reply: "To nevadí. Když ho neznáš, neotvírej.", tip: "Když nevíš, kdo to je, neotvírej." },
        { text: "Je to někdo, koho znám.", ok: true, reply: "Dobře. I tak neotvírej, dokud si nejsi jistý/á." },
      ],
    },
    {
      question: "Zamkl/a jsi dveře?",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano, dveře jsou zamčené.", ok: true, reply: "Výborně. Neotvírej nikomu, koho neznáš." },
        { text: "Ne.", ok: true, reply: "Jdi je teď zamknout a pak se vrať k telefonu." },
        { text: "Nevím.", ok: false, reply: "Jdi se podívat, jestli jsou zamčené. A neotvírej.", tip: "Zkontroluj, jestli jsou dveře zamčené — a cizím lidem neotvírej." },
      ],
    },
    {
      question: "Máš telefon na někoho dospělého?",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano.", ok: true, reply: "Výborně. Po tréninku to řekni někomu dospělému sám/sama." },
        { text: "Ne, nevím číslo.", ok: true, reply: "To nevadí. Po tréninku to řekni někomu dospělému sám/sama." },
        { text: "Mám číslo jen na někoho dospělého.", ok: true, reply: "To stačí. Po tréninku to řekni někomu dospělému sám/sama." },
      ],
    },
    {
      question: "Je u tebe ještě někdo doma?",
      options: [
        { text: "Ne, jsem tu sám/sama.", ok: true, reply: "Dobře. Zůstaň v bytě, neotvírej a nech telefon zapnutý." },
        { text: "Ano, je tu někdo.", ok: true, reply: "Dobře. Zůstaňte spolu v bytě a neotvírejte." },
        { text: "Nevím, jestli je někdo doma.", ok: false, reply: "To nevadí. Zůstaň v bytě, neotvírej a zavolej na někoho dospělého.", tip: "Když nevíš, zůstaň v bytě a neotvírej cizím lidem." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Neotvírej nikomu, koho neznáš, a řekni to někomu dospělému. Tohle byl trénink.",
};
