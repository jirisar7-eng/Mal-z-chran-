/** Scénář „Pořezání“ (1.18.7, číslo 18 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const POREZANI: Scenario = {
  id: "porezani",
  seq: 18,
  icon: "🩹",
  title: "Pořezání",
  description: "Někdo se pořezal o nůž a teče mu krev z prstu.",
  number: "155",
  numberName: "záchranka",
  illustration: "illustrations/cut.svg",
  safetyBefore: "Nesahej do rány. Přitlač na ni čistý kapesník.",
  safetyAfter: "Nepouštěj kapesník z rány a nech telefon zapnutý. Dispečer může volat zpátky.",
  category: "zdravi",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      options: [
        {
          text: "Někdo se pořezal o nůž a teče mu krev z prstu.",
          ok: true,
          reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Někdo se pořezal.",
          ok: false,
          reply: "Dobře. A teče mu krev hodně, nebo jen trochu?",
          tip: "Řekni rovnou i to, jak moc krev teče."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.",
          tip: "Zkus popsat, co vidíš — kde je ten člověk a co ho bolí."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Čím se pořezal? Nožem, nebo něčím jiným?",
      options: [
        {
          text: "Nožem.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Střepem.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se, čím se pořezal.",
          tip: "Zkus říct, čím se pořezal — třeba nožem."
        }
      ],
      skill: "popsal-situaci",
      pendingReview: true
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
          text: "Doma v kuchyni.",
          ok: true,
          reply: "Děkuji, místo mám zapsané. A jak se jmenuje ulice, kde jsi?"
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
      question: "Odkud teče krev? Z ruky, nebo odjinud?",
      options: [
        {
          text: "Z prstu.",
          ok: true,
          reply: "Dobře. A teče hodně?"
        },
        {
          text: "Z ruky.",
          ok: true,
          reply: "Dobře. A teče hodně?"
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se, odkud teče krev.",
          tip: "Zkus říct, odkud teče krev — třeba z prstu."
        }
      ],
      skill: "popsal-situaci",
      pendingReview: true
    },
    {
      question: "Přitlač mu na ránu kapesník a drž ho tam. Teče krev pořád hodně?",
      options: [
        {
          text: "Ano, pořád hodně.",
          ok: true,
          reply: "Dobře. Drž kapesník na ráně a nepouštěj."
        },
        {
          text: "Už míň.",
          ok: true,
          reply: "Dobře. Drž kapesník na ráně, ať krev zastavíš."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "Podívej se na kapesník. Je celý od krve, nebo jen trochu?",
          tip: "Podívej se na kapesník — podle toho poznáš, jestli krev teče pořád hodně."
        }
      ],
      skill: "overil-dech-vedomi",
      pendingReview: true
    },
    {
      question: "Je ten člověk při vědomí? Mluví s tebou?",
      options: [
        {
          text: "Ano, mluví.",
          ok: true,
          reply: "Výborně. Zůstaň u něj a mluv na něj, ať neusne."
        },
        {
          text: "Ne, nereaguje.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Zůstaň u něj a poslouchej, co ti budu říkat."
        },
        {
          text: "Nevím, jestli mluví.",
          ok: false,
          reply: "To nevadí. Zkus na něj promluvit a říct mu, ať se na tebe podívá.",
          tip: "Zkus na něj promluvit — když odpoví, je při vědomí."
        }
      ],
      skill: "overil-dech-vedomi",
      pendingReview: true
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
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Drž kapesník na ráně, mluv na něj a nech telefon zapnutý. Tohle byl trénink."
};
