/** Scénář „Šikana“ (1.18.7, číslo 21 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const SIKANA: Scenario = {
  id: "sikana",
  seq: 21,
  icon: "🛑",
  title: "Šikana",
  description: "Někdo mi ubližuje a vyhrožuje mi.",
  number: "158",
  numberName: "policie",
  illustration: "illustrations/sikana.svg",
  safetyBefore: "Jdi pryč od něj, k lidem. Řekni to hned někomu dospělému.",
  safetyAfter: "Zůstaň u lidí a řekni to někomu dospělému. Nech telefon zapnutý.",
  category: "bezpecnost",
  steps: [
    {
      question: "Dobrý den, tísňová linka 158, policie. Co se stalo?",
      options: [
        {
          text: "Někdo mi ubližuje a vyhrožuje mi.",
          ok: true,
          reply: "Dobře, rozumím. Řekni to hned někomu dospělému. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Někdo je na mě zlý.",
          ok: false,
          reply: "Dobře. A ubližuje ti někdo právě teď?",
          tip: "Řekni rovnou, že ti někdo ubližuje nebo vyhrožuje."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Ubližuje ti někdo, nebo ti vyhrožuje?",
          tip: "Zkus říct, co se děje — že ti někdo ubližuje nebo vyhrožuje."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Ubližuje ti někdo právě teď?",
      options: [
        {
          text: "Ano, právě teď.",
          ok: true,
          reply: "Dobře, že jsi zavolal/a. Jdi pryč od něj, k lidem."
        },
        {
          text: "Ne, už ne.",
          ok: true,
          reply: "Dobře. I tak to řekni hned někomu dospělému."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Jdi pryč od něj, k lidem.",
          tip: "Když nevíš, jdi pryč od něj, k lidem, a řekni to někomu dospělému."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Kde jsi? Řekni mi, kde jsi.",
      options: [
        {
          text: "{ADDR}",
          ok: true,
          reply: "Děkuji, adresu mám zapsanou."
        },
        {
          text: "U hřiště v parku.",
          ok: true,
          reply: "Děkuji, místo mám zapsané."
        },
        {
          text: "Nevím, kde jsem.",
          ok: false,
          reply: "To nevadí. Rozhlédni se — vidíš hřiště, školu, nebo obchod?",
          tip: "Popiš, co vidíš kolem sebe — hřiště, školu, obchod. Cokoli pomůže."
        }
      ],
      skill: "uvedl-adresu"
    },
    {
      question: "Jdi pryč od něj, k lidem. Zvládneš to?",
      options: [
        {
          text: "Ano, jdu pryč.",
          ok: true,
          reply: "Výborně. Přesně tak."
        },
        {
          text: "Bojím se.",
          ok: true,
          reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Jdi pryč od něj, k lidem."
        },
        {
          text: "Ne, zůstanu tu.",
          ok: false,
          reply: "Ne, tam nezůstávej. Jdi pryč od něj, k lidem.",
          tip: "Jdi pryč od něj, k lidem nebo k někomu dospělému."
        }
      ],
      skill: "sel-do-bezpeci"
    },
    {
      question: "Je u tebe někdo dospělý?",
      options: [
        {
          text: "Ano, je tu někdo dospělý.",
          ok: true,
          reply: "Výborně. Řekni mu to hned."
        },
        {
          text: "Ne, jsem tu sám/sama.",
          ok: true,
          reply: "Dobře. Jdi k lidem a řekni to někomu dospělému."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Rozhlédni se, jestli je u tebe někdo dospělý.",
          tip: "Rozhlédni se, jestli je u tebe někdo dospělý."
        }
      ],
      skill: "sel-do-bezpeci"
    },
    {
      question: "Řekneš to hned někomu dospělému?",
      options: [
        {
          text: "Ano, řeknu to hned.",
          ok: true,
          reply: "Výborně. To je správně."
        },
        {
          text: "Nevím komu.",
          ok: true,
          reply: "To nevadí. Řekni to prvnímu dospělému, kterého uvidíš."
        },
        {
          text: "Ne, nechci to říct.",
          ok: false,
          reply: "To chápu. Ale říct to někomu dospělému je správně — ten člověk ti pomůže.",
          tip: "Řekni to někomu dospělému — i když se ti do toho nechce."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Jsi v bezpečí? Jsi dál od něj?",
      options: [
        {
          text: "Ano, jsem dál od něj.",
          ok: true,
          reply: "Výborně. Zůstaň u lidí."
        },
        {
          text: "Bojím se.",
          ok: true,
          reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Zůstaň u lidí — pomoc bys úspěšně přivolal/a. Tohle je trénink, nikdo doopravdy nejel."
        },
        {
          text: "Ne, je pořád u mě.",
          ok: false,
          reply: "Dobře, že jsi to řekl/a. Jdi hned pryč, k lidem.",
          tip: "Jdi pryč od něj, k lidem."
        }
      ],
      skill: "sel-do-bezpeci"
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Řekni to hned někomu dospělému. Tohle byl trénink."
};
