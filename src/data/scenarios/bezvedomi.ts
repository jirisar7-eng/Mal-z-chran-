import type { Scenario } from "../../types";

export const BEZVEDOMI: Scenario = {
  id: "bezvedomi",
  icon: "😴",
  illustration: "illustrations/unresponsive.svg",
  safetyBefore: "Zůstaň u člověka, ale nic mu nedávej jíst ani pít.",
  safetyAfter: "Zůstaň u babičky a nech telefon zapnutý — dispečer může volat zpátky.",
  category: "zdravi",
  title: "Někdo nereaguje",
  description: "Babička leží na zemi a nereaguje.",
  number: "155",
  numberName: "záchranka",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Babička leží na zemi a nereaguje.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Babička je nemocná.", ok: false, reply: "Dobře. A co se s ní děje? Leží? Mluví?", tip: "Řekni rovnou, co vidíš: „Babička leží na zemi a nereaguje." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Jdi k babičce a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — kde babička je a jestli se hýbe." },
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
      question: "Dýchá babička? Polož ucho k jejím ústům a poslouchej.",
      skill: "overil-dech-vedomi",
      options: [
        { text: "Ano, dýchá.", ok: true, reply: "Dobře. Polož ji na bok a zůstaň u ní." },
        { text: "Nevím, jak to poznám.", ok: false, reply: "Polož ucho k jejím ústům. Cítíš vzduch? Hýbe se jí hrudník?", tip: "Dýchání poznáš tak, že ucho dáš k ústům a sleduješ, jestli se hýbe hrudník." },
        { text: "Ne, nedýchá.", ok: true, reply: "Dobře, že jsi to řekl. Teď poslouchej přesně, co ti budu říkat." },
      ],
    },
    {
      question: "Jsi u ní sám/sama?",
      options: [
        { text: "Ano, jsem tu sám/sama.", ok: true, reply: "Jsi statečný/á. Zůstaň u ní a nech telefon zapnutý." },
        { text: "Ne, je tu mamka.", ok: true, reply: "Výborně. Dej telefon mamce, nebo jí řekni, co ti říkám." },
        { text: "Nevím, kde je mamka.", ok: false, reply: "To nevadí. Zůstaň u ní a zkus zavolat na někoho dospělého v domě.", tip: "Když jsi sám, zůstaň u ní a zavolej na dospělého." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u babičky, mluv na ni a nech telefon zapnutý. Tohle byl trénink.",
};
