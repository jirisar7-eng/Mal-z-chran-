import { SKILL_LABELS } from "../types";
import type { Audience, SkillId } from "../types";

/**
 * Oslovení podle typu profilu (1.7.0).
 *
 * Všechny věty, které oslovují hráče, se generují tady — nikde jinde
 * v kódu nejsou tvrdě zapsané tvary „zvládl/a jsi". Scénáře samotné
 * (dialogy dispečera) se nemění, mění se jen oslovení hráče.
 *
 * - boy → mužské tvary („Zvládl jsi"), girl → ženské („Zvládla jsi"),
 *   adult → vykání bez zdrobnělin („Zvládli jste", „Trénink dokončen"),
 *   undefined → neutrální tvary se lomítkem („Zvládl/a jsi"), jako dřív.
 */

export type AudienceOrUnset = Audience | undefined;

/** „Řekl jsi / Řekla jsi / Řekli jste / Řekl/a jsi" — potvrzení přepisu STT. */
export function youSaid(audience: AudienceOrUnset): string {
  if (audience === "boy") return "Řekl jsi:";
  if (audience === "girl") return "Řekla jsi:";
  if (audience === "adult") return "Řekli jste:";
  return "Řekl/a jsi:";
}

/** Zpráva v číselníku, když hráč vytočí jiné tísňové číslo než to správné. */
export function dialedWrongNumber(
  audience: AudienceOrUnset,
  dialed: string,
  correctNumber: string,
  correctName: string,
): string {
  if (audience === "adult") {
    return `Na číslo ${dialed} jste se dovolali, ale pro tuto situaci je lepší ${correctNumber} (${correctName}) nebo 112 — to funguje vždycky. Zkuste to znovu.`;
  }
  if (audience === "boy") {
    return `Na číslo ${dialed} ses dovolal, ale pro tuto situaci je lepší ${correctNumber} (${correctName}) nebo 112 — to funguje vždycky. Zkus to znovu.`;
  }
  if (audience === "girl") {
    return `Na číslo ${dialed} ses dovolala, ale pro tuto situaci je lepší ${correctNumber} (${correctName}) nebo 112 — to funguje vždycky. Zkus to znovu.`;
  }
  return `Na číslo ${dialed} ses dovolal/a, ale pro tuto situaci je lepší ${correctNumber} (${correctName}) nebo 112 — to funguje vždycky. Zkus to znovu.`;
}

/** Čtyři kontrolní věty na obrazovce hodnocení.
 * Špatné číslo před správným se počítá jako chyba
 * (QA C-20261214-03, FAIL-3) — věta to říká poctivě a klidně. */
export function scoreChecks(
  audience: AudienceOrUnset,
  scenarioNumber: string,
  wrongNumberAttempts = 0,
): string[] {
  const wrong = wrongNumberAttempts > 0;
  if (audience === "adult") {
    return [
      wrong
        ? `Nejdřív jste vytočili jiné číslo, pak správné (${scenarioNumber} nebo 112).`
        : `Vytočili jste správné číslo (${scenarioNumber} nebo 112).`,
      "Řekli jste, co se stalo.",
      "Řekli jste, kde jste.",
      "Zůstali jste v klidu a poslouchali jste dispečera.",
    ];
  }
  if (audience === "boy") {
    return [
      wrong
        ? `Nejdřív jsi vytočil jiné číslo, pak správné (${scenarioNumber} nebo 112).`
        : `Vytočil jsi správné číslo (${scenarioNumber} nebo 112).`,
      "Řekl jsi, co se stalo.",
      "Řekl jsi, kde jsi.",
      "Zůstal jsi v klidu a poslouchal jsi dispečera.",
    ];
  }
  if (audience === "girl") {
    return [
      wrong
        ? `Nejdřív jsi vytočila jiné číslo, pak správné (${scenarioNumber} nebo 112).`
        : `Vytočila jsi správné číslo (${scenarioNumber} nebo 112).`,
      "Řekla jsi, co se stalo.",
      "Řekla jsi, kde jsi.",
      "Zůstala jsi v klidu a poslouchala jsi dispečera.",
    ];
  }
  return [
    wrong
      ? `Nejdřív jsi vytočil/a jiné číslo, pak správné (${scenarioNumber} nebo 112).`
      : `Vytočil/a jsi správné číslo (${scenarioNumber} nebo 112).`,
    "Řekl/a jsi, co se stalo.",
    "Řekl/a jsi, kde jsi.",
    "Zůstal/a jsi v klidu a poslouchal/a jsi dispečera.",
  ];
}

/** Věta od maskota na obrazovce hodnocení (u dospělých se nepoužije). */
export function scoreHeadline(audience: AudienceOrUnset, stars: number): string {
  if (audience === "adult") return "Trénink dokončen.";
  if (audience === "boy") {
    return stars === 3 ? "Skvělá práce! Zvládl jsi to celé." : "Zvládl jsi to, příště to bude ještě lepší.";
  }
  if (audience === "girl") {
    return stars === 3 ? "Skvělá práce! Zvládla jsi to celé." : "Zvládla jsi to, příště to bude ještě lepší.";
  }
  return stars === 3 ? "Skvělá práce! Zvládl/a jsi to celé." : "Zvládl/a jsi to, příště to bude ještě lepší.";
}

/** Nadpis obrazovky hodnocení. */
export function scoreTitle(audience: AudienceOrUnset, name: string, stars: number): string {
  const suffix = name ? `, ${name}` : "";
  if (audience === "adult") return `Trénink dokončen${suffix}`;
  return stars === 3 ? `Skvělá práce${suffix}! 🎉` : `Dobrá práce${suffix}! 👍`;
}

/**
 * Řádek s hvězdičkami. U dospělých se hvězdičky neudělují — vrátí null
 * a hodnocení ukáže jen souhrn dovedností.
 */
export function starsLine(audience: AudienceOrUnset, stars: number): string | null {
  if (audience === "adult") return null;
  if (audience === "boy") return `⭐ Získal jsi ${stars} ze 3 hvězdiček.`;
  if (audience === "girl") return `⭐ Získala jsi ${stars} ze 3 hvězdiček.`;
  return `⭐ Získal/a jsi ${stars} ze 3 hvězdiček.`;
}

/** Povzbuzení pod tipy, když žádný tip není. */
export function scoreEncouragement(audience: AudienceOrUnset): string {
  if (audience === "adult") {
    return "Všechno jste zvládli dobře. Zkuste si to ještě někdy zopakovat — třeba s jinou situací.";
  }
  if (audience === "boy") return "Všechno jsi zvládl skvěle. Zkus si to ještě někdy zopakovat — třeba s jinou situací.";
  if (audience === "girl") return "Všechno jsi zvládla skvěle. Zkus si to ještě někdy zopakovat — třeba s jinou situací.";
  return "Všechno jsi zvládl/a skvěle. Zkus si to ještě někdy zopakovat — třeba s jinou situací.";
}

/** Nadpis „Na příště si zapamatuj" v hodnocení. */
export function tipsHeading(audience: AudienceOrUnset): string {
  return audience === "adult" ? "Na příště si zapamatujte:" : "Na příště si zapamatuj:";
}

/** Úvodní věta na domově. Dospělí místo Sama dostanou klidné uvítání. */
export function homeGreeting(audience: AudienceOrUnset): string {
  if (audience === "adult") {
    return "Vítejte v tréninku tísňového volání. Vyberte situaci a zkuste si zavolat pomoc.";
  }
  return "Ahoj, jsem Sam. Co se stalo? Zkusíme si zavolat pomoc?";
}

/** Popisky dovedností podle typu profilu (jinak než neutrální SKILL_LABELS). */
const SKILL_LABELS_BY_AUDIENCE: Record<Audience, Record<SkillId, string>> = {
  boy: {
    "uvedl-adresu": "Řekl jsi, kde jsi (celou adresu).",
    "popsal-situaci": "Řekl jsi, co se stalo.",
    "overil-dech-vedomi": "Zjistil jsi, jak je na tom člověk.",
    "nezavesil-prvni": "Nepoložil jsi telefon jako první.",
    "rekl-jmeno-vek": "Řekl jsi jméno a věk.",
    "rekl-pristup": "Řekl jsi, jak se k vám dostanou dovnitř.",
    "sel-do-bezpeci": "Šel jsi do bezpečí.",
  },
  girl: {
    "uvedl-adresu": "Řekla jsi, kde jsi (celou adresu).",
    "popsal-situaci": "Řekla jsi, co se stalo.",
    "overil-dech-vedomi": "Zjistila jsi, jak je na tom člověk.",
    "nezavesil-prvni": "Nepoložila jsi telefon jako první.",
    "rekl-jmeno-vek": "Řekla jsi jméno a věk.",
    "rekl-pristup": "Řekla jsi, jak se k vám dostanou dovnitř.",
    "sel-do-bezpeci": "Šla jsi do bezpečí.",
  },
  adult: {
    "uvedl-adresu": "Řekli jste, kde jste (celou adresu).",
    "popsal-situaci": "Řekli jste, co se stalo.",
    "overil-dech-vedomi": "Zjistili jste, jak je na tom člověk.",
    "nezavesil-prvni": "Nepoložili jste telefon jako první.",
    "rekl-jmeno-vek": "Řekli jste jméno a věk.",
    "rekl-pristup": "Řekli jste, jak se k vám dostanou dovnitř.",
    "sel-do-bezpeci": "Šli jste do bezpečí.",
  },
};

/** Popisek dovednosti pro daný typ profilu (bez typu = neutrální SKILL_LABELS).
 * U požáru krok „stav" zjišťuje, jestli je v domě ještě někdo —
 * generické „jak je na tom člověk" tam nepatří
 * (QA C-20261214-03, P3 generický tip požáru). */
export function skillLabel(
  skill: SkillId,
  audience: AudienceOrUnset,
  scenarioId?: string,
): string {
  if (scenarioId === "pozar" && skill === "overil-dech-vedomi") {
    if (audience === "adult") return "Řekli jste, jestli je v domě ještě někdo.";
    if (audience === "boy") return "Řekl jsi, jestli je v domě ještě někdo.";
    if (audience === "girl") return "Řekla jsi, jestli je v domě ještě někdo.";
    return "Řekl/a jsi, jestli je v domě ještě někdo.";
  }
  if (!audience) return SKILL_LABELS[skill];
  return SKILL_LABELS_BY_AUDIENCE[audience][skill];
}

/** „Příště si zkusíme:" — u dospělých „Příště si procvičíme:". */
export function nextTimePrefix(audience: AudienceOrUnset): string {
  return audience === "adult" ? "Příště si procvičíme: " : "Příště si zkusíme: ";
}
