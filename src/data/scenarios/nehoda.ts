import type { Scenario } from "../../types";

export const NEHODA: Scenario = {
  id: "nehoda",
  seq: 5,
  icon: "🚗",
  illustration: "illustrations/accident.svg",
  safetyBefore: "Nechoď na silnici. Jdi na chodník a dávej na sebe pozor.",
  safetyAfter: "Zůstaň na chodníku a nech telefon zapnutý.",
  category: "bezpecnost",
  title: "Dopravní nehoda",
  description: "Srazilo se auto s kolem a cyklista leží na silnici.",
  number: "155",
  numberName: "záchranka",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Srazilo se auto s kolem, cyklista leží na silnici.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Stala se nehoda.", ok: false, reply: "Dobře. A co se stalo přesně? Je někdo zraněný?", tip: "Řekni rovnou, co se stalo a jestli je někdo zraněný." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se kolem sebe a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — co se srazilo a jestli někdo leží." },
      ],
    },
    {
      question: "Co se srazilo? Auto s kolem, nebo dvě auta?",
      skill: "popsal-situaci",
      pendingReview: true,
      options: [
        { text: "Auto s kolem.", ok: true, reply: "Dobře. A kde se to stalo?" },
        { text: "Dvě auta.", ok: true, reply: "Dobře. A kde se to stalo?" },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se, co se srazilo.", tip: "Zkus říct, co se srazilo — třeba auto s kolem." },
      ],
    },
    {
      question: "Kde se to stalo? Řekni mi ulici nebo místo.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Na křižovatce u školy.", ok: true, reply: "Děkuji, místo mám zapsané." },
        { text: "Nevím, kde jsme.", ok: false, reply: "Rozhlédni se. Vidíš název ulice nebo nějaký obchod?", tip: "Popiš místo kolem sebe — křižovatku, školu, obchod." },
      ],
    },
    {
      question: "Kolik lidí je zraněných?",
      skill: "overil-dech-vedomi",
      pendingReview: true,
      options: [
        { text: "Jeden.", ok: true, reply: "Dobře. Zůstaň u něj." },
        { text: "Dva.", ok: true, reply: "Dobře, že jsi to řekl/a. Zůstaň u nich." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Rozhlédni se, kolik lidí je zraněných.", tip: "Spočítej, kolik lidí je zraněných." },
      ],
    },
    {
      question: "Je cyklista při vědomí? Mluví?",
      skill: "overil-dech-vedomi",
      options: [
        { text: "Ano, mluví, ale bolí ho noha.", ok: true, reply: "Dobře. Řekni mu, ať se nehýbe, a zůstaň u něj." },
        { text: "Ne, nereaguje.", ok: true, reply: "Dobře, že jsi to řekl. Zůstaň u něj a poslouchej, co ti budu říkat." },
        { text: "Nevím.", ok: false, reply: "Zkus na něj promluvit. Odpovídá ti?", tip: "Zkus na něj promluvit a zjistit, jestli odpovídá." },
      ],
    },
    {
      question: "Krvácí někdo?",
      skill: "overil-dech-vedomi",
      pendingReview: true,
      options: [
        { text: "Ano, teče mu krev.", ok: true, reply: "Dobře, že jsi to řekl/a. Zůstaň u něj." },
        { text: "Ne, nikdo nekrvácí.", ok: true, reply: "Dobře. Zůstaň u něj." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se, jestli někde teče krev.", tip: "Podívej se, jestli někde teče krev." },
      ],
    },
    {
      question: "Jsi v bezpečí? Nestůj na silnici, jdi na chodník.",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano, jsem na chodníku.", ok: true, reply: "Výborně. Zůstaň tam a dávej na sebe pozor." },
        { text: "Bojím se.", ok: true, reply: "To je v pořádku. Jsi statečný/á, že jsi zavolal/a. Jdi na chodník a zůstaň tam." },
        { text: "Nevím, kde je chodník.", ok: false, reply: "To nevadí. Rozhlédni se a jdi k okraji silnice, kde nejezdí auta.", tip: "Jdi na chodník, nebo k okraji silnice, kde nejezdí auta." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň na chodníku, dávej na sebe pozor a nech telefon zapnutý. Tohle byl trénink.",
};
