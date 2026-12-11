import type { Scenario } from "../../types";

export const RODIC_NEDOMA: Scenario = {
  id: "rodic-nedoma",
  icon: "🏠",
  title: "Rodič není doma",
  description: "Jsem doma sám/sama, něco se rozbilo a nevím si rady.",
  number: "112",
  numberName: "tísňová linka",
  illustration: "illustrations/alone.svg",
  safetyBefore: "Zůstaň, kde jsi. Nesahej na rozbité věci ani na vodu, když teče.",
  safetyAfter: "Nech telefon u sebe. Když ti dispečer řekne, zavolej někomu dospělému.",
  category: "jine",
  steps: [
    {
      question: "Dobrý den, tísňová linka 112. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Jsem doma sám/sama a praskla trubka, teče voda.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Něco se rozbilo.", ok: false, reply: "Dobře. A co se rozbilo? Teče někde voda?", tip: "Řekni rovnou, co se stalo — třeba: „Praskla trubka a teče voda." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Rozhlédni se a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — co se rozbilo a jestli teče voda." },
      ],
    },
    {
      question: "Je někde voda u zásuvky nebo u elektřiny?",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ne, voda je jen na podlaze.", ok: true, reply: "Dobře. I tak do vody nechoď." },
        { text: "Ano, voda je u zásuvky.", ok: true, reply: "Dobře, že jsi to řekl/a. Do vody nechoď a zásuvky se nedotýkej." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Radši do vody nechoď a na nic nesahaj.", tip: "Když nevíš, radši do vody nechoď a na nic nesahaj." },
      ],
    },
    {
      question: "Kde bydlíš? Řekni mi adresu.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Doma.", ok: false, reply: "Dobře. A jak se jmenuje tvoje ulice?", tip: "„Doma“ nestačí — dispečer potřebuje celou adresu: ulici, číslo a město." },
        { text: "Nevím, kde bydlím.", ok: false, reply: "Zkus si vzpomenout. Jak se jmenuje ulice, kde bydlíš?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
      ],
    },
    {
      question: "Jsi v bezpečí? Jsi v suchu?",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano, jsem v suchu.", ok: true, reply: "Výborně. Zůstaň, kde jsi." },
        { text: "Ne, stojím ve vodě.", ok: true, reply: "Dobře, že jsi to řekl/a. Odejdi z vody na suché místo a zůstaň tam." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se pod sebe — stojíš ve vodě?", tip: "Podívej se, jestli stojíš v suchu." },
      ],
    },
    {
      question: "Teče voda hodně? Je někde elektřina ve vodě?",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano, teče hodně.", ok: true, reply: "Dobře. Nechoď do vody a nedotýkej se zásuvek. Zůstaň, kde jsi." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Nechoď do vody a nedotýkej se zásuvek. Zůstaň, kde jsi.", tip: "Když nevíš, radši do vody nechoď a na nic nesaháš." },
        { text: "Ne, teče jen trochu.", ok: true, reply: "Dobře. I tak do vody nechoď a zůstaň, kde jsi." },
      ],
    },
    {
      question: "Je u tebe ještě někdo doma?",
      skill: "popsal-situaci",
      options: [
        { text: "Ne, jsem tu sám/sama.", ok: true, reply: "Dobře. Zůstaň, kde jsi, a nech telefon zapnutý." },
        { text: "Ano, je tu někdo.", ok: true, reply: "Dobře. Zůstaňte spolu a nechoďte do vody." },
        { text: "Nevím, jestli je někdo doma.", ok: false, reply: "To nevadí. Zůstaň, kde jsi, a počkej na někoho dospělého.", tip: "Když nevíš, zůstaň, kde jsi, a počkej na někoho dospělého." },
      ],
    },
    {
      question: "Máš telefon na někoho dospělého?",
      options: [
        { text: "Ano.", ok: true, reply: "Výborně. Po tréninku to řekni rodičům sám/sama — ukaž jim, co ses naučil/a." },
        { text: "Ne, nevím číslo.", ok: true, reply: "To nevadí. Po tréninku jim to řekni sám/sama." },
        { text: "Mám číslo jen na někoho dospělého.", ok: true, reply: "To stačí. Po tréninku to řekni rodičům sám/sama — ukaž jim, co ses naučil/a." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň, kde jsi, nechoď do vody a nech telefon zapnutý. Tohle byl trénink.",
};
