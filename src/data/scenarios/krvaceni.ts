import type { Scenario } from "../../types";

export const KRVACENI: Scenario = {
  id: "krvaceni",
  seq: 8,
  icon: "🩸",
  title: "Silné krvácení",
  description: "Někdo se řízl a teče mu hodně krve.",
  number: "155",
  numberName: "záchranka",
  illustration: "illustrations/bleeding.svg",
  safetyBefore: "Nesahej do rány. Přitlač na ni čistý kapesník nebo ručník.",
  safetyAfter: "Nepouštěj kapesník z rány a nech telefon zapnutý. Dispečer může volat zpátky.",
  category: "zdravi",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Někdo se řízl a teče mu hodně krve.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Někdo se řízl.", ok: false, reply: "Dobře. A teče mu krev hodně, nebo jen trochu?", tip: "Řekni rovnou i to, jak moc krev teče — dispečer podle toho pozná, jak moc to spěchá." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — kde je ten člověk a co ho bolí." },
      ],
    },
    {
      question: "Odkud teče krev? Z ruky, z nohy, nebo odjinud?",
      skill: "popsal-situaci",
      pendingReview: true,
      options: [
        { text: "Z ruky.", ok: true, reply: "Dobře. A kde jste?" },
        { text: "Z nohy.", ok: true, reply: "Dobře. A kde jste?" },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se, odkud teče krev.", tip: "Zkus říct, odkud teče krev — třeba z ruky." },
      ],
    },
    {
      question: "Kde jste? Řekni mi adresu nebo místo.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Na hřišti u školy.", ok: true, reply: "Děkuji, místo mám zapsané." },
        { text: "Nevím, kde jsme.", ok: false, reply: "Rozhlédni se. Vidíš nějakou ulici, obchod nebo hřiště?", tip: "Když neznáš adresu, popiš místo kolem sebe — hřiště, obchod, ulici." },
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
      question: "Přitlač mu na ránu kapesník a drž ho tam. Teče krev pořád hodně?",
      skill: "overil-dech-vedomi",
      options: [
        { text: "Ano, pořád hodně.", ok: true, reply: "Dobře. Drž kapesník na ráně a nepouštěj. Pomoc bys úspěšně přivolal/a — tohle je trénink, nikdo doopravdy nejel." },
        { text: "Už míň.", ok: true, reply: "Dobře. Drž kapesník na ráně, ať krev zastavíš." },
        { text: "Nevím.", ok: false, reply: "Podívej se na kapesník. Je celý od krve, nebo jen trochu?", tip: "Podívej se na kapesník — podle toho poznáš, jestli krev teče pořád hodně." },
      ],
    },
    {
      question: "Dýchá? Hýbe se mu hrudník?",
      skill: "overil-dech-vedomi",
      pendingReview: true,
      options: [
        { text: "Ano, dýchá.", ok: true, reply: "Dobře. Zůstaň u něj." },
        { text: "Nevím, jak to poznám.", ok: false, reply: "Poslouchej u úst. Cítíš vzduch? Hýbe se hrudník?", tip: "Dýchání poznáš tak, že ucho dáš k ústům a sleduješ, jestli se hýbe hrudník." },
        { text: "Ne, nedýchá.", ok: true, reply: "Dobře, že jsi to řekl/a. Teď poslouchej přesně, co ti budu říkat." },
      ],
    },
    {
      question: "Je ten člověk při vědomí? Mluví s tebou?",
      skill: "overil-dech-vedomi",
      options: [
        { text: "Ano, mluví.", ok: true, reply: "Výborně. Zůstaň u něj a mluv na něj, ať neusne." },
        { text: "Ne, nereaguje.", ok: true, reply: "Dobře, že jsi to řekl. Zůstaň u něj a poslouchej, co ti budu říkat." },
        { text: "Nevím, jestli mluví.", ok: false, reply: "To nevadí. Zkus na něj promluvit a říct mu, ať se na tebe podívá.", tip: "Zkus na něj promluvit — když odpoví, je při vědomí." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Drž kapesník na ráně, mluv na něj a nech telefon zapnutý. Tohle byl trénink.",
};
