import type { Scenario } from "../../types";

export const PLYN: Scenario = {
  id: "plyn",
  icon: "💨",
  title: "Zápach plynu",
  description: "V kuchyni je cítit plyn.",
  number: "150",
  numberName: "hasiči",
  illustration: "illustrations/gas.svg",
  safetyBefore: "Otevři okno, jdi ven a nic nezapínej ani nevypínej — ani světlo. Pak volej zvenku.",
  safetyAfter: "Zůstaň venku a nechoď dovnitř, dokud hasiči neřeknou, že je to bezpečné. Nech telefon zapnutý.",
  category: "pozar",
  steps: [
    {
      question: "Dobrý den, tísňová linka 150, hasiči. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "V kuchyni je cítit plyn.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Něco tu smrdí.", ok: false, reply: "Dobře. A co to je za zápach? Je to jako plyn ze sporáku?", tip: "Řekni rovnou, že je cítit plyn — hasiči hned ví, co se děje." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Jsi venku? Cítíš v kuchyni divný zápach?", tip: "Zkus říct, co cítíš — třeba že je v kuchyni cítit plyn." },
      ],
    },
    {
      question: "Kde to je? Řekni mi adresu.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Doma.", ok: false, reply: "Dobře. A jak se jmenuje tvoje ulice?", tip: "„Doma“ nestačí — hasiči potřebují celou adresu: ulici, číslo a město." },
        { text: "Nevím, kde bydlím.", ok: false, reply: "Zkus si vzpomenout. Jak se jmenuje ulice, kde bydlíš?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
      ],
    },
    {
      question: "Jsi venku? Nezůstávej uvnitř.",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano, jsem venku.", ok: true, reply: "Výborně. Zůstaň venku a nechoď dovnitř." },
        { text: "Jdu ven.", ok: true, reply: "Dobře. Jdi ven, zavři za sebou dveře a zůstaň venku." },
        { text: "Ne, jsem v kuchyni.", ok: false, reply: "Jdi hned ven a zavři za sebou dveře. Uvnitř nezůstávej.", tip: "Když je cítit plyn, jdi hned ven. Uvnitř nezůstávej." },
      ],
    },
    {
      question: "Je v domě ještě někdo?",
      skill: "popsal-situaci",
      options: [
        { text: "Ne, všichni jsou venku.", ok: true, reply: "Výborně, to je správně." },
        { text: "Ano, někdo je uvnitř.", ok: true, reply: "Dobře, že jsi to řekl. Zavolej na něj zvenku, ale nechoď dovnitř." },
        { text: "Nevím.", ok: false, reply: "Zkus se podívat, jestli je někdo venku s tebou.", tip: "Zkus zjistit, jestli je někdo ještě uvnitř — hasiči to potřebují vědět." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň venku, nechoď dovnitř a nech telefon zapnutý. Tohle byl trénink.",
};
