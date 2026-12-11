/** Scénář „Zlomenina / pád z výšky“ (1.18.7, číslo 14 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const ZLOMENINA: Scenario = {
  id: "zlomenina",
  seq: 14,
  icon: "🦴",
  title: "Zlomenina / pád z výšky",
  description: "Někdo spadl z výšky a bolí ho noha.",
  number: "155",
  numberName: "záchranka",
  illustration: "illustrations/fracture.svg",
  safetyBefore: "Nejdřív se podívej, jestli je kolem tebe bezpečno.",
  safetyAfter: "Zůstaň u něj a nech telefon zapnutý.",
  category: "zdravi",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      options: [
        {
          text: "Někdo spadl z výšky a bolí ho noha.",
          ok: true,
          reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Někdo spadl.",
          ok: false,
          reply: "Dobře. A co se mu stalo? Bolí ho něco?",
          tip: "Řekni rovnou i co se stalo: „Spadl z výšky a bolí ho noha."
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
      question: "Odkud spadl? Ze žebříku, nebo ze stromu?",
      options: [
        {
          text: "Ze žebříku.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Ze stromu.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se, odkud spadl.",
          tip: "Zkus říct, odkud ten člověk spadl — třeba ze žebříku."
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
          text: "Na zahradě.",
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
      question: "Kolik lidí je zraněných?",
      options: [
        {
          text: "Jeden.",
          ok: true,
          reply: "Dobře. Zůstaň u něj."
        },
        {
          text: "Dva.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Zůstaň u nich."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Rozhlédni se, kolik lidí je zraněných.",
          tip: "Spočítej, kolik lidí je zraněných."
        }
      ],
      skill: "overil-dech-vedomi",
      pendingReview: true
    },
    {
      question: "Bolí ho něco? Co ho bolí?",
      options: [
        {
          text: "Bolí ho noha.",
          ok: true,
          reply: "Dobře. Řekni mu, ať se nehýbe, a zůstaň u něj."
        },
        {
          text: "Bolí ho ruka.",
          ok: true,
          reply: "Dobře. Řekni mu, ať se nehýbe, a zůstaň u něj."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Zeptej se ho, co ho bolí.",
          tip: "Zeptej se ho, co ho bolí."
        }
      ],
      skill: "overil-dech-vedomi",
      pendingReview: true
    },
    {
      question: "Krvácí?",
      options: [
        {
          text: "Ne, nekrvácí.",
          ok: true,
          reply: "Dobře. Zůstaň u něj."
        },
        {
          text: "Ano, trochu.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Přitlač mu na ránu kapesník a nepouštěj."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se, jestli někde teče krev.",
          tip: "Podívej se, jestli někde teče krev."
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
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u něj, mluv na něj a nech telefon zapnutý. Tohle byl trénink."
};
