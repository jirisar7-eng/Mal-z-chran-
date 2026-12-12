/**
 * Závěr hovoru (1.18.18, P2 z auditu 1.18.17 — 69 řádků,
 * všech 23 scénářů).
 *
 * Dřív se po poslední (7.) odpovědi reakce dispečera nikdy
 * nezobrazila: bublina ukázala jen „píše…" a hned nato závěr
 * hovoru, takže bezpečnostní věta ani uklidnění z reakce se
 * dítěti neukázaly. Reakce proto patří do závěrečné bubliny
 * PŘED závěr — dítě si obojí přečte vlastním tempem (žádné
 * časové limity) a teprve pak ťukne na hodnocení.
 *
 * Čistá funkce bez DOM, aby šla testovat nad všemi scénáři
 * (tests/audit1818.test.ts).
 */
export function closingBubbleText(
  lastReply: string,
  closing: string,
  safetyAfter?: string,
): string {
  const closingText = safetyAfter ? `${closing}\nPo hovoru: ${safetyAfter}` : closing;
  const reply = lastReply.trim();
  if (!reply) return closingText;
  return `${reply}\n\n${closingText}`;
}
