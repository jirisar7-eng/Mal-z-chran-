import type { Scenario } from "../../types";

export const ZTRACENY: Scenario = {
  id: "ztraceny",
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
      question: "Kde jsi? Co vidíš kolem sebe?",
      skill: "uvedl-adresu",
      options: [
        { text: "U velkého hřiště v parku.", ok: true, reply: "Děkuji, místo mám zapsané." },
        { text: "V lese u cesty.", ok: true, reply: "Děkuji. Zůstaň u cesty, ať tě policisté najdou." },
        { text: "Nevím, kde jsem.", ok: false, reply: "Rozhlédni se. Vidíš domy, stromy, nebo nějaký obchod?", tip: "Popiš, co vidíš — stromy, domy, hřiště, obchod. Cokoli pomůže." },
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
