import type { DialogueStep, Scenario } from "../types";

/**
 * Větvený graf scénářů (1.18.24).
 *
 * Jiří 13. 12. 2026: „taky přepracovat otázky a odpovědi".
 * Model podle návrhu 50 scénářů: situace → vlastní bezpečí →
 * volba čísla (číselník) → co se stalo → kde → stav s větvemi
 * podle pozorování dítěte včetně poctivého „Nevím" → pokyn
 * dispečera podle větve → uklidnění → závěr v podmiňovacím
 * způsobu → výuková karta.
 *
 * Zásady: žádná past pravdy (pozorování stavu je vždy správná
 * odpověď), špatná volba nekončí prohrou (dispečer jemně vrátí
 * dítě na bezpečnou cestu a hovor pokračuje), profesionální
 * dispečer, obecné osoby (někdo / někdo dospělý), žádný slib,
 * že pomoc jede, max. 3 odpovědi na krok, klid bez strachu.
 * Obsah čeká na odbornou revizi (pendingReview na uzlech).
 *
 * Čistá logika bez DOM — graf se testuje nad daty
 * (tests/scenarios1824.test.ts): žádný slepý ani nedosažitelný
 * uzel, každá větev se vrací na hlavní cestu a končí závěrem.
 */

/** Id cíle, který uzavírá hovor (závěr v podmiňovacím způsobu). */
export const GRAPH_END = "konec";

/** Fáze hovoru 1–7; odbočky sdílí fázi hlavního kroku. */
export const GRAPH_STAGES = 7;

/** Uzel grafu podle id, nebo undefined (vlastní situace graf nemají). */
export function graphNode(
  scenario: Scenario,
  nodeId: string | null | undefined,
): DialogueStep | undefined {
  if (!scenario.nodes || !nodeId) return undefined;
  return scenario.nodes[nodeId];
}

/** Je scénář větvený (má graf a startovní uzel)? */
export function isBranched(scenario: Scenario): boolean {
  return Boolean(
    scenario.nodes &&
      scenario.startNode &&
      scenario.nodes[scenario.startNode],
  );
}

/**
 * Všechny cesty grafem od startu po „konec" jako seznamy id uzlů.
 * Graf je bez cyklů (validace to hlídá), takže výčet skončí.
 */
export function graphPaths(scenario: Scenario): string[][] {
  if (!isBranched(scenario)) return [];
  const paths: string[][] = [];
  const walk = (nodeId: string, trail: string[]): void => {
    const node = scenario.nodes?.[nodeId];
    if (!node) return;
    for (const option of node.options) {
      if (option.next === GRAPH_END) {
        paths.push([...trail, nodeId]);
      } else if (option.next && !trail.includes(option.next)) {
        walk(option.next, [...trail, nodeId]);
      }
    }
  };
  walk(scenario.startNode as string, []);
  return paths;
}

/**
 * Kontrola grafu jednoho scénáře. Vrací seznam chyb (prázdný =
 * v pořádku): start existuje, každý cíl existuje, žádný uzel
 * není nedosažitelný ani slepý (každá cesta dojde na „konec"),
 * žádný cyklus, fáze necouvají, max. 3 odpovědi na krok a
 * hlavní cesta `steps` odpovídá fázím 1–7.
 */
export function validateScenarioGraph(scenario: Scenario): string[] {
  const errors: string[] = [];
  const id = scenario.id || "(bez id)";
  if (!scenario.nodes || !scenario.startNode) {
    return [`Scénář ${id}: chybí graf (nodes/startNode).`];
  }
  const nodes = scenario.nodes;
  if (!nodes[scenario.startNode]) {
    errors.push(`Scénář ${id}: startovní uzel „${scenario.startNode}" neexistuje.`);
    return errors;
  }

  for (const [nodeId, node] of Object.entries(nodes)) {
    if (node.id !== nodeId) {
      errors.push(`Scénář ${id}, uzel ${nodeId}: id uzlu nesedí (${node.id ?? "chybí"}).`);
    }
    if (!node.stage || node.stage < 1 || node.stage > GRAPH_STAGES) {
      errors.push(`Scénář ${id}, uzel ${nodeId}: fáze musí být 1–${GRAPH_STAGES}.`);
    }
    if (node.options.length < 2 || node.options.length > 3) {
      errors.push(
        `Scénář ${id}, uzel ${nodeId}: musí mít 2–3 odpovědi (má ${node.options.length}).`,
      );
    }
    for (const option of node.options) {
      if (!option.next) {
        errors.push(`Scénář ${id}, uzel ${nodeId}: odpověď „${option.text}" nemá next.`);
      } else if (option.next !== GRAPH_END && !nodes[option.next]) {
        errors.push(
          `Scénář ${id}, uzel ${nodeId}: odpověď „${option.text}" vede na neexistující uzel „${option.next}".`,
        );
      } else if (option.next !== GRAPH_END) {
        const targetStage = nodes[option.next].stage ?? 0;
        if (targetStage < (node.stage ?? 0)) {
          errors.push(
            `Scénář ${id}, uzel ${nodeId}: větev couvá z fáze ${node.stage} na ${targetStage}.`,
          );
        }
      }
    }
  }

  // Dosažitelnost od startu a slepé uzly (cesta na „konec").
  const reachable = new Set<string>();
  const stack = [scenario.startNode];
  while (stack.length > 0) {
    const current = stack.pop() as string;
    if (reachable.has(current) || !nodes[current]) continue;
    reachable.add(current);
    for (const option of nodes[current].options) {
      if (option.next && option.next !== GRAPH_END) stack.push(option.next);
    }
  }
  for (const nodeId of Object.keys(nodes)) {
    if (!reachable.has(nodeId)) {
      errors.push(`Scénář ${id}, uzel ${nodeId}: nedosažitelný ze startu.`);
    }
  }
  // Zpětná dosažitelnost závěru: uzel, ze kterého nejde dojít na
  // „konec", je slepý (včetně cyklu bez východu).
  const canEnd = new Set<string>();
  let grew = true;
  while (grew) {
    grew = false;
    for (const [nodeId, node] of Object.entries(nodes)) {
      if (canEnd.has(nodeId)) continue;
      const exits = node.options.some(
        (o) => o.next === GRAPH_END || (o.next !== undefined && canEnd.has(o.next)),
      );
      if (exits) {
        canEnd.add(nodeId);
        grew = true;
      }
    }
  }
  for (const nodeId of Object.keys(nodes)) {
    if (!canEnd.has(nodeId)) {
      errors.push(`Scénář ${id}, uzel ${nodeId}: slepý uzel, cesta nevede na závěr.`);
    }
  }
  // Cyklus: každá cesta musí být konečná — DFS s detekcí návratu.
  const visiting = new Set<string>();
  const done = new Set<string>();
  const dfs = (nodeId: string): void => {
    if (done.has(nodeId) || !nodes[nodeId]) return;
    if (visiting.has(nodeId)) {
      errors.push(`Scénář ${id}, uzel ${nodeId}: cyklus v grafu.`);
      return;
    }
    visiting.add(nodeId);
    for (const option of nodes[nodeId].options) {
      if (option.next && option.next !== GRAPH_END) dfs(option.next);
    }
    visiting.delete(nodeId);
    done.add(nodeId);
  };
  dfs(scenario.startNode);

  // Hlavní cesta: 7 kroků, fáze 1–7 v pořadí, uzly z grafu.
  if (scenario.steps.length !== GRAPH_STAGES) {
    errors.push(
      `Scénář ${id}: hlavní cesta musí mít ${GRAPH_STAGES} kroků (má ${scenario.steps.length}).`,
    );
  }
  scenario.steps.forEach((step, i) => {
    if (step.stage !== i + 1) {
      errors.push(`Scénář ${id}: hlavní krok ${i + 1} nemá fázi ${i + 1}.`);
    }
    if (!step.id || nodes[step.id] !== step) {
      errors.push(`Scénář ${id}: hlavní krok ${i + 1} není uzlem grafu.`);
    }
  });
  return errors;
}
