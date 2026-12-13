/**
 * SAFETY_EXIT „Je to skutečné" (1.19.0) — PŘIPRAVENO, NEAKTIVNÍ.
 *
 * Rozhodnutí Jiřího 13. 12. 2026 19:31 a 19:33: volat tísňovou
 * linku z aplikace smí jít jen s povolením rodiče v nastavení za
 * PINem, výchozí vypnuté, potvrzení před vytočením vždy — a zatím
 * funkce nebude aktivní vůbec. Proto je příznak trvale vypnutý:
 * dítě tlačítko neuvidí, rodič ho nemůže zapnout a nic nevytočí
 * ani neotevře dialer. Aktivace až po právní a speciálně-
 * pedagogické revizi a výslovném schválení Jiřího.
 */
export const SAFETY_EXIT_ACTIVE: boolean = false;

export type SafetyExitCountry = "cz" | "sk";

export interface SafetyExitSettings {
  /** Povolení rodiče (za PINem); dokud je funkce neaktivní, vždy false. */
  parentEnabled: boolean;
  /** Zemi volí rodič v nastavení, ne jazyk ani poloha. */
  country: SafetyExitCountry;
}

export const DEFAULT_SAFETY_EXIT: SafetyExitSettings = {
  parentEnabled: false,
  country: "cz",
};

export interface SafetyExitNumber {
  number: string;
  service: string;
  hint: string;
  /** Jen informace, nikdy volatelná z aplikace (Linka bezpečí). */
  infoOnly?: boolean;
}

export const SAFETY_EXIT_NUMBERS: Record<SafetyExitCountry, SafetyExitNumber[]> = {
  cz: [
    { number: "112", service: "Tísňová linka", hint: "když nevíš, koho volat" },
    { number: "150", service: "Hasiči", hint: "když hoří nebo je cítit plyn" },
    { number: "155", service: "Zdravotníci", hint: "když je někdo zraněný nebo nemocný" },
    { number: "158", service: "Policie", hint: "když hrozí nebezpečí právě teď" },
    { number: "116111", service: "Linka bezpečí", hint: "rada a povídání, jen informace", infoOnly: true },
  ],
  sk: [
    { number: "112", service: "Tiesňová linka", hint: "keď nevieš, koho volať" },
    { number: "150", service: "Hasiči", hint: "keď horí alebo cítiť plyn" },
    { number: "155", service: "Zdravotníci", hint: "keď je niekto zranený alebo chorý" },
    { number: "158", service: "Polícia", hint: "keď hrozí nebezpečenstvo práve teraz" },
    { number: "159", service: "Mestská polícia", hint: "poriadok v meste" },
    { number: "18300", service: "Horská záchranná služba", hint: "pomoc v horách" },
    { number: "116000", service: "Linka pre nezvestné deti", hint: "keď sa stratí dieťa" },
    { number: "116111", service: "Linka detskej istoty", hint: "rada a rozprávanie, len informácia", infoOnly: true },
  ],
};

/** Normalizace uloženého nastavení; neaktivní funkce povolení vždy zruší. */
export function normalizeSafetyExit(value: unknown): SafetyExitSettings {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    parentEnabled: SAFETY_EXIT_ACTIVE && v.parentEnabled === true,
    country: v.country === "sk" ? "sk" : "cz",
  };
}

/** Smí aplikace nabídnout volání? Jen aktivní funkce + povolení rodiče. */
export function safetyExitCanCall(settings: SafetyExitSettings | undefined): boolean {
  return SAFETY_EXIT_ACTIVE && settings?.parentEnabled === true;
}

/**
 * Odkaz do systémového dialeru. Dokud je funkce neaktivní nebo
 * rodič volání nepovolil, vrací vždy null — nic se nevytočí.
 * I po aktivaci vede jen do dialeru s předvyplněným číslem,
 * hovor potvrzuje uživatel ještě tam.
 */
export function safetyExitTelHref(
  settings: SafetyExitSettings | undefined,
  entry: SafetyExitNumber,
): string | null {
  if (!safetyExitCanCall(settings) || entry.infoOnly) return null;
  if (!SAFETY_EXIT_NUMBERS[settings?.country ?? "cz"].some((n) => n.number === entry.number)) return null;
  return `tel:${entry.number}`;
}
