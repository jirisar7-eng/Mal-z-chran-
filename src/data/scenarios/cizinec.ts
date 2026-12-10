import type { Scenario } from "../../types";

export const CIZINEC: Scenario = {
  id: "cizinec",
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
      question: "Kde bydlíš? Řekni mi adresu.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Nevím, kde bydlím.", ok: false, reply: "Zkus si vzpomenout. Jak se jmenuje tvoje ulice?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
        { text: "Doma.", ok: false, reply: "Dobře. A jak se jmenuje tvoje ulice?", tip: "„Doma“ nestačí — policie potřebuje celou adresu." },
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
      question: "Je u tebe ještě někdo doma?",
      options: [
        { text: "Ne, jsem tu sám/sama.", ok: true, reply: "Dobře. Zůstaň v bytě, neotvírej a nech telefon zapnutý." },
        { text: "Ano, je tu bráška.", ok: true, reply: "Dobře. Zůstaňte spolu v bytě a neotvírejte." },
        { text: "Nevím, jestli je někdo doma.", ok: false, reply: "To nevadí. Zůstaň v bytě, neotvírej a zavolej na někoho dospělého.", tip: "Když nevíš, zůstaň v bytě a neotvírej cizím lidem." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Neotvírej nikomu, koho neznáš, a nech telefon zapnutý. Tohle byl trénink.",
};
