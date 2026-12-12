/**
 * Pořadí odpovědí v hovoru (1.18.9, P1 z auditu): správná odpověď
 * nesmí být skoro vždy první a dítě se nesmí učit pozici místo
 * rozhodnutí. Pořadí je deterministické pro daný scénář a krok
 * (stejné při opakování i po reloadu, předvídatelné pro děti
 * s PAS), ale mezi kroky a scénáři se liší.
 */

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Permutace indexů 0..count-1 pro scénář a krok. */
export function optionOrder(scenarioId: string, stepIndex: number, count: number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  let seed = hashSeed(`${scenarioId}:${stepIndex}`);
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
