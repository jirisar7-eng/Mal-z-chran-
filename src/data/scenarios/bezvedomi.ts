import type { Scenario } from "../../types";

export const BEZVEDOMI: Scenario = {
  id: "bezvedomi",
  seq: 3,
  icon: "😴",
  illustration: "illustrations/unresponsive.svg",
  safetyBefore: "Zůstaň u člověka, ale nic mu nedávej jíst ani pít.",
  safetyAfter: "Zůstaň u toho člověka a nech telefon zapnutý — dispečer může volat zpátky.",
  category: "zdravi",
  title: "Někdo nereaguje",
  description: "Někdo leží na zemi a nereaguje.",
  number: "155",
  numberName: "záchranka",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Někdo leží na zemi a nereaguje.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Někdo je nemocný.", ok: false, reply: "Dobře. A co se s ní děje? Leží? Mluví?", tip: "Řekni rovnou, co vidíš: „Někdo leží na zemi a nereaguje." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Jdi k tomu člověku a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — kde ten člověk je a jestli se hýbe." },
      ],
    },
    {
      question: "Co se stalo předtím? Spadl? Bylo mu špatně?",
      skill: "popsal-situaci",
      pendingReview: true,
      options: [
        { text: "Spadl ze židle.", ok: true, reply: "Dobře. A kde jste?" },
        { text: "Bylo mu špatně.", ok: true, reply: "Dobře. A kde jste?" },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.", tip: "Zkus říct, co se stalo předtím." },
      ],
    },
    {
      question: "Kde jste? Řekni mi adresu.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Doma.", ok: false, reply: "Dobře. A jak se jmenuje tvoje ulice?", tip: "„Doma“ nestačí — dispečer potřebuje celou adresu: ulici, číslo a město." },
        { text: "Nevím, kde bydlím.", ok: false, reply: "Zkus si vzpomenout. Jak se jmenuje ulice, kde bydlíš?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
      ],
    },
    {
      question: "Mluví s tebou? Reaguje, když na něj promluvíš?",
      skill: "overil-dech-vedomi",
      pendingReview: true,
      options: [
        { text: "Ano, mluví.", ok: true, reply: "Výborně. Mluv na něj, ať neusne." },
        { text: "Ne, nereaguje.", ok: true, reply: "Dobře, že jsi to řekl/a. Zůstaň u něj a poslouchej, co ti budu říkat." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Zkus na něj promluvit.", tip: "Zkus na něj promluvit — když odpoví, je při vědomí." },
      ],
    },
    {
      question: "Dýchá? Polož ucho k ústům a poslouchej.",
      skill: "overil-dech-vedomi",
      options: [
        { text: "Ano, dýchá.", ok: true, reply: "Dobře. Polož ji na bok a zůstaň u ní." },
        { text: "Nevím, jak to poznám.", ok: false, reply: "Polož ucho k ústům. Cítíš vzduch? Hýbe se hrudník?", tip: "Dýchání poznáš tak, že ucho dáš k ústům a sleduješ, jestli se hýbe hrudník." },
        { text: "Ne, nedýchá.", ok: true, reply: "Dobře, že jsi to řekl. Teď poslouchej přesně, co ti budu říkat." },
      ],
    },
    {
      question: "Hýbe se mu hrudník? Slyšíš, jak dýchá?",
      skill: "overil-dech-vedomi",
      pendingReview: true,
      options: [
        { text: "Ano, hýbe se.", ok: true, reply: "Dobře. Zůstaň u něj." },
        { text: "Nevím, jak to poznám.", ok: false, reply: "Poslouchej u úst. Cítíš vzduch? Hýbe se hrudník?", tip: "Dýchání poznáš tak, že ucho dáš k ústům a sleduješ, jestli se hýbe hrudník." },
        { text: "Ne, nehýbe se.", ok: true, reply: "Dobře, že jsi to řekl/a. Teď poslouchej přesně, co ti budu říkat." },
      ],
    },
    {
      question: "Jsi u ní sám/sama?",
      options: [
        { text: "Ano, jsem tu sám/sama.", ok: true, reply: "Jsi statečný/á. Zůstaň u ní a nech telefon zapnutý." },
        { text: "Ne, je tu někdo dospělý.", ok: true, reply: "Výborně. Dej telefon tomu dospělému, nebo mu řekni, co ti říkám." },
        { text: "Nevím, kde je někdo dospělý.", ok: false, reply: "To nevadí. Zůstaň u toho člověka a zkus zavolat na někoho dospělého v domě.", tip: "Když jsi sám, zůstaň u toho člověka a zavolej na dospělého." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u toho člověka, mluv na něj a nech telefon zapnutý. Tohle byl trénink.",
};
