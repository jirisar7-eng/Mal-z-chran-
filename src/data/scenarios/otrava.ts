/** Scénář „Otrava“ (1.18.7, číslo 16 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const OTRAVA: Scenario = {
  id: "otrava",
  seq: 16,
  icon: "🤢",
  title: "Otrava",
  description: "Někdo něco snědl nebo vypil a je mu špatně.",
  number: "155",
  numberName: "záchranka",
  illustration: "illustrations/poisoning.svg",
  safetyBefore: "Nic mu nedávej jíst ani pít.",
  safetyAfter: "Zůstaň u něj a nech telefon zapnutý — dispečer může volat zpátky.",
  category: "zdravi",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      options: [
        {
          text: "Někdo něco snědl a je mu špatně.",
          ok: true,
          reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Někomu je špatně.",
          ok: false,
          reply: "Dobře. A co se stalo? Snědl nebo vypil něco?",
          tip: "Řekni rovnou, co se stalo: „Někdo něco snědl a je mu špatně."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.",
          tip: "Zkus popsat, co vidíš — třeba že je někomu špatně."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Co snědl nebo vypil?",
      options: [
        {
          text: "Napil se čisticího prostředku.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Snědl něco, co našel venku.",
          ok: true,
          reply: "Dobře. A kde jste?"
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se, co je vedle něj — láhev, nebo miska?",
          tip: "Zkus říct, co ten člověk snědl nebo vypil."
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
      question: "Zvrací?",
      options: [
        {
          text: "Ano, zvrací.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Zůstaň u něj."
        },
        {
          text: "Ne, nezvrací.",
          ok: true,
          reply: "Dobře. Zůstaň u něj a mluv na něj."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se na něj — zvrací?",
          tip: "Podívej se, jestli ten člověk zvrací."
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
