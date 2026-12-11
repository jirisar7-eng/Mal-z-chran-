import type { Scenario } from "../../types";

export const URAZ: Scenario = {
  id: "uraz",
  seq: 2,
  icon: "🤕",
  illustration: "illustrations/injury.svg",
  safetyBefore: "Nejdřív se podívej, jestli je kolem tebe bezpečno.",
  safetyAfter: "Zůstaň u něj a nech telefon zapnutý.",
  category: "zdravi",
  title: "Někdo se zranil",
  description: "Někdo spadl z kola a krvácí.",
  number: "155",
  numberName: "záchranka",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Někdo spadl z kola a teče mu krev z kolena.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Někdo spadl.", ok: false, reply: "Dobře. A co se mu stalo — krvácí, nebo ho něco bolí?", tip: "Řekni rovnou i co se stalo: „Spadl z kola a teče mu krev." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — kde je ten člověk a co ho bolí." },
      ],
    },
    {
      question: "Co se mu stalo? Spadl, nebo se udeřil?",
      skill: "popsal-situaci",
      pendingReview: true,
      options: [
        { text: "Spadl z kola.", ok: true, reply: "Dobře. A kde jste?" },
        { text: "Udeřil se do hlavy.", ok: true, reply: "Dobře. A kde jste?" },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.", tip: "Zkus říct, co se stalo — třeba že spadl z kola." },
      ],
    },
    {
      question: "Kde jste? Řekni mi adresu nebo místo.",
      skill: "uvedl-adresu",
      options: [
        { text: "V parku u hřiště.", ok: true, reply: "Děkuji, místo mám zapsané." },
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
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
      question: "Krvácí hodně?",
      skill: "overil-dech-vedomi",
      options: [
        { text: "Jen trochu.", ok: true, reply: "Dobře. Přitlač mu na koleno kapesník a drž ho tam." },
        { text: "Hodně.", ok: true, reply: "Dobře, že jsi to řekl. Přitlač mu na ránu kapesník a nepouštěj. Pomoc bys úspěšně přivolal/a — tohle je trénink, nikdo doopravdy nejel." },
        { text: "Nevím.", ok: false, reply: "Podívej se na koleno. Teče krev pomalu, nebo hodně?", tip: "Zkus se podívat, jak moc krev teče — dispečer podle toho pozná, jak moc to spěchá." },
      ],
    },
    {
      question: "Bolí ho něco? Co ho bolí?",
      skill: "overil-dech-vedomi",
      pendingReview: true,
      options: [
        { text: "Bolí ho koleno.", ok: true, reply: "Dobře. Řekni mu, ať se nehýbe, a zůstaň u něj." },
        { text: "Nic ho nebolí.", ok: true, reply: "Dobře. I tak u něj zůstaň." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Zeptej se ho, co ho bolí.", tip: "Zeptej se ho, co ho bolí." },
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
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u něj, mluv na něj a nech telefon zapnutý. Tohle byl trénink.",
};
