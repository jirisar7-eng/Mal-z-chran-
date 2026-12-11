/** Scénář „Kousnutí zvířetem“ (1.18.7, číslo 17 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const KOUSNUTI: Scenario = {
  id: "kousnuti",
  seq: 17,
  icon: "🐕",
  title: "Kousnutí zvířetem",
  description: "Někoho kousl pes do ruky.",
  number: "155",
  numberName: "záchranka",
  illustration: "illustrations/bite.svg",
  safetyBefore: "Odejdi od zvířete kousek dál, kde je bezpečno.",
  safetyAfter: "Zůstaň dál od zvířete a nech telefon zapnutý — dispečer může volat zpátky.",
  category: "zdravi",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      options: [
        {
          text: "Někoho kousl pes do ruky.",
          ok: true,
          reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Kouslo někoho zvíře.",
          ok: false,
          reply: "Dobře. A jaké zvíře to bylo? Kam ho kouslo?",
          tip: "Řekni rovnou, co se stalo: „Někoho kousl pes do ruky."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se kolem sebe a řekni mi, co vidíš.",
          tip: "Zkus popsat, co vidíš — třeba že někoho kouslo zvíře."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Jsi teď v bezpečí? Je to zvíře pořád u tebe?",
      options: [
        {
          text: "Ano, jsem v bezpečí.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Ne, pes je pořád u mě.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Odejdi od něj kousek dál, kde je bezpečno."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Rozhlédni se — je to zvíře pořád u tebe?",
          tip: "Rozhlédni se, jestli je to zvíře pořád u tebe."
        }
      ],
      skill: "sel-do-bezpeci"
    },
    {
      question: "Kde jste? Řekni mi adresu nebo místo.",
      options: [
        {
          text: "{ADDR}",
          ok: true,
          reply: "Děkuji, adresu mám zapsanou."
        },
        {
          text: "V parku.",
          ok: true,
          reply: "Děkuji, místo mám zapsané."
        },
        {
          text: "Nevím, kde jsme.",
          ok: false,
          reply: "Rozhlédni se. Vidíš nějakou ulici, nebo ceduli?",
          tip: "Když neznáš adresu, popiš místo kolem sebe."
        }
      ],
      skill: "uvedl-adresu"
    },
    {
      question: "Kam ho to kouslo? Do ruky, nebo do nohy?",
      options: [
        {
          text: "Do ruky.",
          ok: true,
          reply: "Dobře. A teče krev?"
        },
        {
          text: "Do nohy.",
          ok: true,
          reply: "Dobře. A teče krev?"
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se, kam ho to kouslo.",
          tip: "Zkus říct, kam ho to zvíře kouslo — třeba do ruky."
        }
      ],
      skill: "popsal-situaci",
      pendingReview: true
    },
    {
      question: "Teče krev? Teče hodně, nebo jen trochu?",
      options: [
        {
          text: "Jen trochu.",
          ok: true,
          reply: "Dobře. Přitlač mu na ránu kapesník a drž ho tam."
        },
        {
          text: "Hodně.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Přitlač mu na ránu kapesník a nepouštěj."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "Podívej se na ránu. Teče krev pomalu, nebo hodně?",
          tip: "Zkus se podívat, jak moc krev teče."
        }
      ],
      skill: "overil-dech-vedomi",
      pendingReview: true
    },
    {
      question: "Znáš to zvíře? Patří někomu?",
      options: [
        {
          text: "Ne, neznám ho.",
          ok: true,
          reply: "Dobře. Zůstaň dál od něj."
        },
        {
          text: "Ano, patří někomu z okolí.",
          ok: true,
          reply: "Dobře. Zůstaň dál od něj."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Hlavně zůstaň dál od něj.",
          tip: "Když nevíš, čí to zvíře je, zůstaň dál od něj."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Je u tebe někdo dospělý?",
      options: [
        {
          text: "Ano, je tu někdo dospělý.",
          ok: true,
          reply: "Výborně. Zůstaňte spolu u něj."
        },
        {
          text: "Ne, jsem tu sám/sama.",
          ok: true,
          reply: "Jsi statečný/á. Zůstaň u něj a nech telefon zapnutý."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Zůstaň u něj a rozhlédni se, jestli je někdo u tebe.",
          tip: "Rozhlédni se, jestli je u tebe někdo dospělý."
        }
      ],
      skill: "sel-do-bezpeci"
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u něj, mluv na něj a nech telefon zapnutý. Tohle byl trénink."
};
