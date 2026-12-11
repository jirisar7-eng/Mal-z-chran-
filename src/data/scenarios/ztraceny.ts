import type { Scenario } from "../../types";

export const ZTRACENY: Scenario = {
  id: "ztraceny",
  seq: 4,
  icon: "🧭",
  illustration: "illustrations/lost.svg",
  safetyBefore: "Zůstaň, kde jsi. Nikam nechoď.",
  safetyAfter: "Zůstaň na místě a nech telefon zapnutý.",
  category: "bezpecnost",
  title: "Ztratil jsem se",
  description: "Ztratil jsem se a nemůžu najít nikoho známého.",
  number: "158",
  numberName: "policie",
  steps: [
    {
      question: "Dobrý den, tísňová linka 158, policie. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Ztratil jsem se a nemůžu najít nikoho známého.", ok: true, reply: "Dobře, rozumím. Pomůžeme ti najít někoho známého." },
        { text: "Nemůžu najít nikoho známého.", ok: false, reply: "Dobře. A kde jsi? Co vidíš kolem sebe?", tip: "Řekni rovnou i to, že ses ztratil/a — dispečer hned ví, co se děje." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Rozhlédni se a řekni mi, co vidíš kolem sebe.", tip: "Zkus popsat, co vidíš kolem sebe — hřiště, obchod, ulici." },
      ],
    },
    {
      question: "Vidíš nějaký obchod, zastávku, nebo ceduli s názvem ulice?",
      skill: "uvedl-adresu",
      options: [
        { text: "Vidím obchod.", ok: true, reply: "Dobře. A jak se ten obchod jmenuje?" },
        { text: "Vidím zastávku.", ok: true, reply: "Dobře. A co je na té zastávce napsané?" },
        { text: "Nevidím nic.", ok: false, reply: "To nevadí. Rozhlédni se ještě jednou.", tip: "Rozhlédni se — obchod, zastávka, nebo cedule s názvem ulice." },
      ],
    },
    {
      question: "Kde jsi? Co vidíš kolem sebe?",
      skill: "uvedl-adresu",
      options: [
        { text: "U velkého hřiště v parku.", ok: true, reply: "Děkuji, místo mám zapsané." },
        { text: "V lese u cesty.", ok: true, reply: "Děkuji. Zůstaň u cesty, ať tě policisté najdou." },
        { text: "Nevím, kde jsem.", ok: false, reply: "Rozhlédni se. Vidíš domy, stromy, nebo nějaký obchod?", tip: "Popiš, co vidíš — stromy, domy, hřiště, obchod. Cokoli pomůže." },
      ],
    },
    {
      question: "Víš, kam jsi šel/šla? Odkud jsi přišel/přišla?",
      skill: "popsal-situaci",
      options: [
        { text: "Šel/šla jsem ze školy.", ok: true, reply: "Dobře. A kam jsi šel/šla?" },
        { text: "Šel/šla jsem z hřiště.", ok: true, reply: "Dobře. A kam jsi šel/šla?" },
        { text: "Nevím.", ok: false, reply: "To nevadí. Zůstaň, kde jsi.", tip: "Když nevíš, zůstaň na místě." },
      ],
    },
    {
      question: "Máš u sebe telefon?",
      options: [
        { text: "Ano.", ok: true, reply: "Výborně. Nech ho zapnutý, ať ti můžeme zavolat." },
        { text: "Ne.", ok: false, reply: "To nevadí. Zůstaň na místě a počkej. Kdybys volal doopravdy, policisté by tě hledali.", tip: "Když nemáš telefon, zůstaň na místě a počkej na pomoc." },
      ],
    },
    {
      question: "Je ti zima? Jsi v pořádku?",
      skill: "popsal-situaci",
      options: [
        { text: "Ano, jsem v pořádku.", ok: true, reply: "Výborně. Zůstaň, kde jsi." },
        { text: "Je mi zima.", ok: true, reply: "Dobře, že jsi to řekl/a. Zůstaň, kde jsi, a počkej." },
        { text: "Bojím se.", ok: true, reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že ses ozval/a. Zůstaň, kde jsi." },
      ],
    },
    {
      question: "Zůstaň na místě, nikam nechoď. Rozumíš?",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano, zůstanu.", ok: true, reply: "Výborně. Přesně tak." },
        { text: "Bojím se.", ok: true, reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Zůstaň, kde jsi." },
        { text: "Nevím, kde jsem.", ok: true, reply: "To nevadí. Rozhlédni se — vidíš nějaký obchod, zastávku, nebo ceduli s názvem ulice?" },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň, kde jsi, a když někoho uvidíš, zamávej. Tohle byl trénink.",
};
