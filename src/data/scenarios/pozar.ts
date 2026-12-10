import type { Scenario } from "../../types";

export const POZAR: Scenario = {
  id: "pozar",
  icon: "🔥",
  illustration: "illustrations/fire.svg",
  safetyBefore: "Nejdřív jdi ven a zavři za sebou dveře. Nechoď zpátky dovnitř.",
  safetyAfter: "Zůstaň venku, nechoď dovnitř a nech telefon zapnutý — dispečer může volat zpátky.",
  category: "pozar",
  title: "Požár",
  description: "V kuchyni začalo hořet.",
  number: "150",
  numberName: "hasiči",
  steps: [
    {
      question: "Dobrý den, tísňová linka 150, hasiči. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Hoří nám v kuchyni.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Nevím, co se děje.", ok: false, reply: "To nevadí. Zkus mi říct, co vidíš. Hoří někde oheň?", tip: "Zkus říct, co přesně vidíš — třeba: „Hoří nám v kuchyni." },
        { text: "Chci si jen hrát.", ok: false, reply: "Na tísňovou linku voláme jen když se něco doopravdy stalo.", tip: "Na tísňovou linku voláme jen doopravdy. Při tréninku si ale můžeš všechno v klidu vyzkoušet." },
      ],
    },
    {
      question: "Kde to hoří? Řekni mi adresu.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Nevím, kde bydlím.", ok: false, reply: "To nevadí, zkus si vzpomenout. Jak se jmenuje tvoje ulice?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
        { text: "U někoho známého.", ok: false, reply: "Dobře. A víš, jak se ta ulice jmenuje?", tip: "I u někoho známého je potřeba celá adresa — ulice, číslo a město." },
      ],
    },
    {
      question: "Je v domě ještě někdo?",
      options: [
        { text: "Ne, všichni jsou venku.", ok: true, reply: "Výborně, to je správně." },
        { text: "Ano, někdo je uvnitř.", ok: true, reply: "Dobře, že jsi to řekl. Kdyby to bylo doopravdy, hasiči by ho našli. Ty už dovnitř nechoď." },
        { text: "Nevím.", ok: false, reply: "Zkus se podívat, jestli je někdo venku s tebou.", tip: "Zkus zjistit, jestli je někdo ještě uvnitř — hasiči to potřebují vědět." },
      ],
    },
    {
      question: "Jsi v bezpečí? Jdi ven a zůstaň venku. Zvládneš to?",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano, jsem venku.", ok: true, reply: "Skvěle. Zůstaň venku a nechoď dovnitř." },
        { text: "Bojím se.", ok: true, reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Zůstaň venku — pomoc bys úspěšně přivolal/a. Tohle je trénink, nikdo doopravdy nejel." },
        { text: "Ne, jsem ještě uvnitř.", ok: false, reply: "Dobře, že jsi to řekl. Jdi hned ven, nic si neber a zavři za sebou dveře.", tip: "Když hoří, běž hned ven a zůstaň venku." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň venku, nechoď dovnitř a nech telefon zapnutý. Tohle byl trénink.",
};
