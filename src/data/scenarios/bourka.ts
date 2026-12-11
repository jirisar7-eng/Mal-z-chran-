/** Scénář „Bouřka / povodeň“ (1.18.7, číslo 22 z 23) — obsah podle návrhu nových scénářů; zdravotnické kroky čekají na odborné schválení. */
import type { Scenario } from "../../types";

export const BOURKA: Scenario = {
  id: "bourka",
  seq: 22,
  icon: "⛈️",
  title: "Bouřka / povodeň",
  description: "Je tu velká bouřka a stoupá voda.",
  number: "150",
  numberName: "hasiči",
  illustration: "illustrations/bourka.svg",
  safetyBefore: "Jdi dovnitř nebo dál od vody. Nechoď do vody a nechoď pod stromy.",
  safetyAfter: "Zůstaň na suchém místě, dál od vody, a nech telefon zapnutý.",
  category: "bezpecnost",
  steps: [
    {
      question: "Dobrý den, tísňová linka 150, hasiči. Co se stalo?",
      options: [
        {
          text: "Je tu velká bouřka a stoupá voda.",
          ok: true,
          reply: "Dobře, rozumím. Jdi dovnitř nebo dál od vody. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel."
        },
        {
          text: "Prší.",
          ok: false,
          reply: "Dobře. A je to velká bouřka? Stoupá někde voda?",
          tip: "Řekni, co se děje — bouřka, vítr, nebo stoupající voda."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Rozhlédni se — prší hodně? Je někde voda?",
          tip: "Zkus říct, co vidíš — bouřku, vítr, nebo vodu."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Kde jsi? Jsi venku, nebo uvnitř?",
      options: [
        {
          text: "Jsem venku.",
          ok: true,
          reply: "Dobře. Jdi dovnitř nebo dál od vody."
        },
        {
          text: "Jsem doma.",
          ok: true,
          reply: "Dobře. Zůstaň uvnitř."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Jsi pod střechou, nebo venku?",
          tip: "Zkus říct, jestli jsi venku, nebo uvnitř."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Kde jsi? Řekni mi adresu nebo místo.",
      options: [
        {
          text: "{ADDR}",
          ok: true,
          reply: "Děkuji, adresu mám zapsanou."
        },
        {
          text: "U parku.",
          ok: true,
          reply: "Děkuji, místo mám zapsané."
        },
        {
          text: "Nevím, kde jsem.",
          ok: false,
          reply: "To nevadí. Rozhlédni se — vidíš domy, stromy, nebo nějaký obchod?",
          tip: "Popiš, co vidíš kolem sebe — domy, stromy, obchod. Cokoli pomůže."
        }
      ],
      skill: "uvedl-adresu"
    },
    {
      question: "Je u tebe voda? Stoupá voda?",
      options: [
        {
          text: "Ano, voda stoupá.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Nechoď do vody."
        },
        {
          text: "Ne, voda tu není.",
          ok: true,
          reply: "Dobře. I tak zůstaň dál od vody."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se kolem sebe, jestli je někde voda.",
          tip: "Podívej se kolem sebe, jestli je někde voda."
        }
      ],
      skill: "popsal-situaci"
    },
    {
      question: "Jsi na suchém místě? Jdi na suché místo, dál od vody.",
      options: [
        {
          text: "Ano, jsem na suchém místě.",
          ok: true,
          reply: "Výborně. Zůstaň tam."
        },
        {
          text: "Ne, stojím ve vodě.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Odejdi z vody na suché místo."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Podívej se pod sebe — stojíš ve vodě?",
          tip: "Jdi na suché místo, dál od vody."
        }
      ],
      skill: "sel-do-bezpeci"
    },
    {
      question: "Stojíš pod stromem?",
      options: [
        {
          text: "Ne, nejsem pod stromem.",
          ok: true,
          reply: "Výborně."
        },
        {
          text: "Ano, stojím pod stromem.",
          ok: true,
          reply: "Dobře, že jsi to řekl/a. Odejdi od stromu pryč."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Rozhlédni se — je nad tebou strom?",
          tip: "Nezůstávej pod stromem — jdi pryč od něj."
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
          reply: "Výborně. Zůstaňte spolu na suchém místě."
        },
        {
          text: "Ne, jsem tu sám/sama.",
          ok: true,
          reply: "Jsi statečný/á. Zůstaň na suchém místě a nech telefon zapnutý."
        },
        {
          text: "Nevím.",
          ok: false,
          reply: "To nevadí. Zůstaň na suchém místě a rozhlédni se, jestli je někdo u tebe.",
          tip: "Rozhlédni se, jestli je u tebe někdo dospělý."
        }
      ],
      skill: "sel-do-bezpeci"
    }
  ],
  closing: "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Zůstaň na suchém místě a nechoď do vody. Tohle byl trénink."
};
