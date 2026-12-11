import type { Scenario } from "../../types";

export const POPALENINA: Scenario = {
  id: "popalenina",
  seq: 7,
  icon: "🔥",
  title: "Popálenina",
  description: "Někdo se opařil horkou vodou z konvice.",
  number: "155",
  numberName: "záchranka",
  illustration: "illustrations/burn.svg",
  safetyBefore: "Nesahej na horkou vodu ani na konvici. Jdi kousek dál a pak volej.",
  safetyAfter: "Nech telefon u sebe a zapnutý. Na popáleninu nic nedávej, jen ji chlaď studenou vodou, když ti to dispečer řekne.",
  category: "zdravi",
  steps: [
    {
      question: "Dobrý den, tísňová linka 155, záchranka. Co se stalo?",
      skill: "popsal-situaci",
      options: [
        { text: "Někdo se opařil horkou vodou z konvice.", ok: true, reply: "Dobře, rozumím. Zvládl/a jsi to — pomoc bys úspěšně přivolal/a. Tohle byl trénink, nikdo doopravdy nejel." },
        { text: "Někdo je nemocný.", ok: false, reply: "Dobře. A co se mu stalo — opařil se, nebo ho něco bolí?", tip: "Řekni rovnou, co se stalo: „Někdo se opařil horkou vodou." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se na něj a řekni mi, co vidíš.", tip: "Zkus popsat, co vidíš — kde je ten člověk a co ho bolí." },
      ],
    },
    {
      question: "Čím se opařil? Horkou vodou, nebo něčím jiným?",
      skill: "popsal-situaci",
      pendingReview: true,
      options: [
        { text: "Horkou vodou z konvice.", ok: true, reply: "Dobře. A kde jste?" },
        { text: "Horkým olejem.", ok: true, reply: "Dobře. A kde jste?" },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se, čím se opařil.", tip: "Zkus říct, čím se opařil — třeba horkou vodou." },
      ],
    },
    {
      question: "Kde jste? Řekni mi adresu.",
      skill: "uvedl-adresu",
      options: [
        { text: "{ADDR}", ok: true, reply: "Děkuji, adresu mám zapsanou." },
        { text: "Doma.", ok: false, reply: "Dobře. A jak se jmenuje tvoje ulice?", tip: "„Doma“ nestačí — dispečer potřebuje celou adresu: ulici, číslo a město." },
        { text: "Nevím, kde bydlím.", ok: false, reply: "Zkus si vzpomenout. Jak se jmenuje ulice, kde bydlíš?", tip: "Adresa je to nejdůležitější. Nauč se ji nazpaměť: ulice, číslo domu a město." },
      ],
    },
    {
      question: "Jak velká je ta popálenina? Jako dlaň, nebo větší?",
      skill: "overil-dech-vedomi",
      pendingReview: true,
      options: [
        { text: "Jako dlaň.", ok: true, reply: "Dobře. Zůstaň u něj." },
        { text: "Větší než dlaň.", ok: true, reply: "Dobře, že jsi to řekl/a. Zůstaň u něj." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Podívej se, jak velká je červená kůže.", tip: "Porovnej popáleninu se svojí dlaní." },
      ],
    },
    {
      question: "Kde ho to pálí? Je to na ruce, nebo jinde?",
      skill: "overil-dech-vedomi",
      options: [
        { text: "Na ruce.", ok: true, reply: "Dobře. Chlaď mu ruku studenou vodou a drž ji pod ní." },
        { text: "Na noze.", ok: true, reply: "Dobře. Chlaď mu nohu studenou vodou." },
        { text: "Nevím.", ok: false, reply: "Podívej se, kde má červenou kůži. Kde ho to pálí?", tip: "Podívej se, kde má ten člověk červenou kůži — tam ho to pálí." },
      ],
    },
    {
      question: "Je ten člověk při vědomí? Mluví s tebou?",
      skill: "overil-dech-vedomi",
      pendingReview: true,
      options: [
        { text: "Ano, mluví.", ok: true, reply: "Výborně. Zůstaň u něj a mluv na něj." },
        { text: "Ne, nereaguje.", ok: true, reply: "Dobře, že jsi to řekl/a. Zůstaň u něj a poslouchej, co ti budu říkat." },
        { text: "Nevím.", ok: false, reply: "To nevadí. Zkus na něj promluvit.", tip: "Zkus na něj promluvit — když odpoví, je při vědomí." },
      ],
    },
    {
      question: "Chlaď mu to studenou vodou a zůstaň u něj. Zvládneš to?",
      skill: "sel-do-bezpeci",
      options: [
        { text: "Ano, chladím mu to.", ok: true, reply: "Výborně. Drž ruku pod studenou vodou a nic na ni nedávej." },
        { text: "Bojím se.", ok: true, reply: "To je v pořádku, bát se můžeš. Jsi statečný/á, že jsi zavolal/a. Chlaď mu to vodou a zůstaň u něj." },
        { text: "Nevím, kde je voda.", ok: false, reply: "To nevadí. Voda je v koupelně nebo v kuchyni — jdi pro studenou vodu z kohoutku.", tip: "Studená voda je v koupelně nebo v kuchyni, z kohoutku." },
      ],
    },
  ],
  closing:
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a. Chlaď popáleninu studenou vodou, nic na ni nedávej a nech telefon zapnutý. Tohle byl trénink.",
};
