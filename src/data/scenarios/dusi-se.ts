/** Scénář „Dusí se“ (1.18.7, číslo 11 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const DUSI_SE: Scenario = {
  id: "dusi-se",
  seq: 11,
  icon: "😮‍💨",
  title: "Dusí se",
  description: "Někdo se dusí a kašle.",
  number: "155",
  numberName: "záchranka",
  illustration: "illustrations/choking.svg",
  safetyBefore: "Zůstaň u něj a mluv na něj.",
  safetyAfter: "Zůstaň u něj a nech telefon zapnutý — dispečer může volat zpátky.",
  category: "zdravi",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      options: [
        {
          text: "Někdo se dusí a kašle.",
          ok: true,
          reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Někdo kašle.",
          ok: false,
          reply: "Dobře. A co se mu stalo? Dusí se?",
          tip: "Řekni rovnou, co se stalo: „Někdo se dusí a kašle."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.",
          tip: "Zkus popsat, co vidíš — třeba že někdo kašle a drží se za krk."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Co mu zaskočilo? Co jedl?",
      options: [
        {
          text: "Zaskočilo mu jídlo.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Zaskočila mu voda.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.",
          tip: "Zkus říct, co mu zaskočilo — třeba jídlo."
        }
      ],
      skill: "popsal-situaci",
      pendingReview: true
    },
    {
      question: "Kde jste? Řekni mi adresu.",
      options: [
        {
          text: "{ADDR}",
          ok: true,
          reply: "Děkuji, adresu mám zapsanou."
        },
        {
          text: "Doma.",
          ok: false,
          reply: "Dobře. A jak se jmenuje ulice, kde jsi?",
          tip: "„Doma\" nestačí — dispečer potřebuje celou adresu: ulici, číslo a město."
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
      question: "Dýchá? Slyšíš, jak dýchá?",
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
      question: "Kašle?",
      options: [
        {
          text: "Ano, kašle.",
          ok: true,
          reply: "Dobře. Zůstaň u něj a mluv na něj."
        },
        {
          text: "Ne, nekašle.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Zůstaň u něj."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Poslouchej, jestli kašle.",
          tip: "Poslouchej, jestli ten člověk kašle."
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
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň u něj, mluv na něj a nech telefon zapnutý. Tohle byl trénink."
};
