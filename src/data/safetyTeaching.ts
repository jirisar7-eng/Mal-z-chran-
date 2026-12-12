/**
 * Výuková karta „Kdy jít do bezpečí" (1.18.8) — nahrazuje dřívější
 * bezpečnostní bránu „Jsem v bezpečí, chci volat" (rozhodnutí Jiřího
 * 11. 12. 2026): dítě jde z detailu scénáře rovnou na číselník a místo
 * potvrzení dostane výukovou informaci, kam se v které situaci jde.
 *
 * Obsah podle výzkumu z oficiálních zdrojů HZS ČR / KRIZPORT
 * (vyzkum-kdy-kam-jit.md, 11. 12. 2026). Čeká na odbornou revizi
 * (sekce B — požární bezpečnost), v UI označené stejně jako jinde.
 */

export interface SafetyGroup {
  id: "ven" | "dovnitr" | "nahoru";
  icon: string;
  title: string;
  text: string;
}

/** Tři skupiny karty: Ven / Dovnitř / Nahoru. */
export const SAFETY_GROUPS: SafetyGroup[] = [
  {
    id: "ven",
    icon: "→",
    title: "Ven",
    text: "Požár nebo zápach plynu — jdi ven z budovy a volej až zvenku. Nikdy nejezdi výtahem a nevracej se pro věci.",
  },
  {
    id: "dovnitr",
    icon: "⌂",
    title: "Dovnitř",
    text: "Bouřka — zůstaň uvnitř, zavři okna a drž se dál od oken, zásuvek a vody.",
  },
  {
    id: "nahoru",
    icon: "↑",
    title: "Nahoru",
    text: "Povodeň — jdi nahoru a pryč od vody. Nechoď do zaplavených míst ani do sklepa.",
  },
];

/** Věta pod skupinami: u zraněného se zůstává. */
export const SAFETY_STAY_LINE = "Když někdo potřebuje pomoc, zůstaň u něj a volej 155.";

/** Nadpis karty. */
export const SAFETY_CARD_TITLE = "Kdy jít do bezpečí";

/**
 * Tip na konci scénáře (hodnocení) podle skupiny situace.
 * Scénáře mimo tři skupiny používají svůj safetyAfter text.
 */
const GROUP_TIP_BY_SCENARIO: Record<string, string> = {
  pozar:
    "Pamatuj: při požáru jdi ven, zavři za sebou dveře, nikdy nejezdi výtahem a volej 150 až zvenku.",
  plyn:
    "Pamatuj: při zápachu plynu nic elektrického nezapínej ani nevypínej, jdi ven a volej 150 až zvenku.",
  bourka:
    "Pamatuj: při bouřce zůstaň uvnitř, zavři okna a drž se dál od zásuvek a vody. Při povodni jdi nahoru a pryč od vody.",
  kousnuti:
    "Pamatuj: od zvířete, které kouslo, odejdi dál na bezpečné místo a volej 155. Ke zvířeti se nevracej.",
  cizinec:
    "Pamatuj: cizím lidem neotvírej a řekni to někomu dospělému. Když je to vážné, volej 158 nebo 112.",
  "cizinec-odvoz":
    "Pamatuj: k cizím autům nechoď a nikdy si nesedej. Jdi k lidem a řekni to někomu dospělému; volej 158 nebo 112.",
  vloupani:
    "Pamatuj: zůstaň, kde jsi, nechoď k němu a volej 158 nebo 112.",
  sikana:
    "Pamatuj: řekni to hned někomu dospělému. Při bezprostředním nebezpečí volej 158 nebo 112.",
  ztraceny:
    "Pamatuj: zůstaň, kde jsi, nikam nechoď a volej 158 nebo 112.",
};

/** Tip do hodnocení pro daný scénář, nebo null (pak se použije safetyAfter). */
export function safetyTipForScenario(scenarioId: string): string | null {
  return GROUP_TIP_BY_SCENARIO[scenarioId] ?? null;
}
