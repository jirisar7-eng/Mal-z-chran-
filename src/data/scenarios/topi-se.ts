/** Scénář „Topí se“ (1.18.7, číslo 12 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const TOPI_SE: Scenario = {
  id: "topi-se",
  seq: 12,
  icon: "🌊",
  title: "Topí se",
  description: "Někdo je ve vodě a topí se.",
  number: "155",
  numberName: "záchranka",
  illustration: "illustrations/drowning.svg",
  safetyBefore: "Do vody za ním nechoď. Zůstaň na břehu.",
  safetyAfter: "Zůstaň u něj na břehu a nech telefon zapnutý — dispečer může volat zpátky.",
  category: "zdravi",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      options: [
        {
          text: "Někdo se topí.",
          ok: true,
          reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Někdo je ve vodě.",
          ok: false,
          reply: "Dobře. A co se s ním děje? Topí se?",
          tip: "Řekni rovnou, co se stalo: „Někdo se topí."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se na vodu a řekni mi, co vidíš.",
          tip: "Zkus popsat, co vidíš — třeba že je někdo ve vodě."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Je ten člověk teď venku z vody, nebo pořád ve vodě?",
      options: [
        {
          text: "Je venku z vody.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Je pořád ve vodě.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Zůstaň na břehu a mluv na něj."
        },
        {
          text: "Nevím, kde je.",
          ok: false,
          reply: "To nevadí. Rozhlédni se po vodě a řekni mi, co vidíš.",
          tip: "Rozhlédni se po vodě — je ten člověk venku z vody, nebo pořád ve vodě?"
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
          text: "U rybníka.",
          ok: true,
          reply: "Děkuji, místo mám zapsané."
        },
        {
          text: "Nevím, kde jsme.",
          ok: false,
          reply: "Rozhlédni se. Vidíš nějakou ulici, nebo ceduli?",
          tip: "Když neznáš adresu, popiš místo kolem sebe — rybník, koupaliště, nebo ulici."
        }
      ],
      skill: "uvedl-adresu"
    },
    {
      question: "Dýchá? Hýbe se mu hrudník?",
      options: [
        {
          text: "Ano, dýchá.",
          ok: true,
          reply: "Dobře. Zůstaň u něj."
        },
        {
          text: "Ne, nedýchá.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Teď poslouchej přesně, co ti budu říkat."
        },
        {
          text: "Nevím, jak to poznám.",
          ok: false,
          reply: "Poslouchej u úst. Cítíš vzduch? Hýbe se hrudník?",
          tip: "Dýchání poznáš tak, že ucho dáš k ústům a sleduješ, jestli se hýbe hrudník."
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
      question: "Kolik lidí je ve vodě?",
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
          reply: "To nevadí. Rozhlédni se, kolik lidí je ve vodě.",
          tip: "Spočítej, kolik lidí je ve vodě."
        }
      ],
      skill: "overil-dech-vedomi",
      pendingReview: true
    },
    {
      question: "Jsi na břehu?",
      options: [
        {
          text: "Ano, jsem na břehu.",
          ok: true,
          reply: "Výborně. Zůstaň na břehu a mluv na něj."
        },
        {
          text: "Ne, jsem u vody.",
          ok: true,
          reply: "Dobře. Odejdi kousek od vody na břeh a zůstaň tam."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se pod sebe — stojíš na břehu?",
          tip: "Zůstaň na břehu a do vody nechoď."
        }
      ],
      skill: "sel-do-bezpeci"
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u něj na břehu, mluv na něj a nech telefon zapnutý. Tohle byl trénink."
};
