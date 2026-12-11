/**
 * Modul „Jak mluvit s Linkou bezpečí" (1.18.7) — simulovaný rozhovor
 * s konzultantem Linky bezpečí 116 111 (děti a studenti do 26 let,
 * zdarma, nonstop, anonymní; ověřeno na oficiálním webu
 * linkabezpeci.cz 11. 12. 2026). Pro dospělé je tu informace
 * o Rodičovské lince 606 021 021 (tentýž oficiální zdroj).
 *
 * Modul je MIMO tísňový číselník — 116 111 není tísňové číslo
 * a nevysílá záchranné složky. Pravidla jako všude: obecné osoby,
 * nikdy netvrdit, že pomoc je na cestě, žádný slib, že někdo
 * přijede, klidný profesionální tón, max. 3 odpovědi na krok.
 */

export interface LinkaStep {
  consultant: string;
  options: { text: string; reply: string }[];
}

export const LINKA_BEZPECI_INFO = {
  number: "116 111",
  forWhom: "děti a studenti do 26 let",
  price: "zdarma",
  hours: "nonstop",
  anonymous: true,
  parentLine: { name: "Rodičovská linka", number: "606 021 021" },
} as const;

export const LINKA_STEPS: LinkaStep[] = [
  {
    consultant:
      "Ahoj, tady Linka bezpečí. Můžeš mi říct, co tě trápí. Nemusíš říkat svoje jméno.",
    options: [
      { text: "Někdo mi ubližuje.", reply: "Děkuji, že jsi to řekl/a. To, co se děje, není tvoje chyba. Povíš mi o tom víc?" },
      { text: "Je mi smutno.", reply: "Rozumím. Smutek může být těžký. Jsem tu a poslouchám tě." },
      { text: "Nevím, jak začít.", reply: "To nevadí. Začni třeba tím, co se dneska stalo." },
    ],
  },
  {
    consultant: "Jak dlouho už to trvá?",
    options: [
      { text: "Už dlouho.", reply: "To musí být vyčerpávající. Dobře, že jsi zavolal/a." },
      { text: "Stalo se to dneska.", reply: "Rozumím. Řekni mi, co se dneska stalo." },
      { text: "Nevím přesně.", reply: "To nevadí, přesně to vědět nemusíš." },
    ],
  },
  {
    consultant: "Řekl/a jsi o tom už někomu dospělému?",
    options: [
      { text: "Ano, řekl/a jsem to.", reply: "To je dobře. A pomohlo to?" },
      { text: "Ne, bojím se to říct.", reply: "Rozumím, že se bojíš. Můžeme spolu vymyslet, komu a jak to říct." },
      { text: "Nevím, komu to říct.", reply: "Může to být někdo dospělý, komu věříš. Spolu někoho najdeme." },
    ],
  },
  {
    consultant: "Jsi teď v bezpečí?",
    options: [
      { text: "Ano, jsem v bezpečí.", reply: "To jsem rád/a. Zůstaň, kde jsi, a povídej dál, jak potřebuješ." },
      { text: "Ne, bojím se.", reply: "Rozumím. Když ti někdo ubližuje právě teď a jsi v nebezpečí, volej 158. Tady na lince s tebou zůstanu, dokud budeš chtít." },
      { text: "Nevím.", reply: "To nevadí. Jdi někam, kde jsou lidé, a zůstaň tam." },
    ],
  },
  {
    consultant: "Co by ti teď nejvíc pomohlo?",
    options: [
      { text: "Jen si povídat.", reply: "Dobře, povídej. Poslouchám tě, nikam nespěcháme." },
      { text: "Poradit, co mám dělat.", reply: "Dobře. Spolu vymyslíme, co můžeš udělat a komu to říct." },
      { text: "Nevím.", reply: "To nevadí. Můžeme chvíli jen tak být a povídat si." },
    ],
  },
  {
    consultant:
      "Děkuji, že jsi zavolal/a. Na Linku bezpečí 116 111 můžeš volat kdykoliv, zdarma a anonymně. Tohle byl trénink.",
    options: [
      { text: "Děkuji.", reply: "Rádo se stalo. Zvládl/a jsi to — takhle se s Linkou bezpečí mluví." },
      { text: "Ještě něco nevím.", reply: "Zeptej se, klidně. A doopravdy můžeš volat 116 111 kdykoliv." },
      { text: "Už vím, jak na to.", reply: "Výborně. Pamatuj: 116 111, zdarma, nonstop, anonymní." },
    ],
  },
];
