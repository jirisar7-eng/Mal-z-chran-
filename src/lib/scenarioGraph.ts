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
 *
 * Robustnost (P2-02): vstup může být libovolně poškozený
 * (localStorage, synchronizace z jiného zařízení, ruční zásah).
 * Každá funkce proto nejdřív ověří tvar (shape-first guardy),
 * drží limity velikosti a nikdy nevyhazuje výjimku — poškozený
 * graf vrátí chyby / prázdný výsledek, ne pád aplikace.
 * Procházení je iterativní (explicitní zásobník), takže ani
 * hluboký řetěz uzlů nepřeteče call stack, a výčet cest má strop.
 */

/** Id cíle, který uzavírá hovor (závěr v podmiňovacím způsobu). */
export const GRAPH_END = "konec";

/** Fáze hovoru 1–7; odbočky sdílí fázi hlavního kroku. */
export const GRAPH_STAGES = 7;

/** Limity grafu (vestavěné scénáře mají ~12 uzlů; strop je štědrý). */
export const MAX_GRAPH_NODES = 128;
export const MAX_GRAPH_NODE_ID = 128;
export const MAX_GRAPH_PATHS = 16_384;
const MAX_TEXT = 20_000;
const MAX_ERRORS = 100;

type RecordLike = Record<string, unknown>;

function isRecord(value: unknown): value is RecordLike {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Bezpečné čtení vlastnosti — getter, který hází, vrátí undefined. */
function get(obj: RecordLike, key: string): unknown {
  try {
    return obj[key];
  } catch {
    return undefined;
  }
}

function isNonEmptyString(value: unknown, max = MAX_TEXT): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

function isNodeId(value: unknown): value is string {
  return (
    typeof value === "string" && value.length > 0 && value.length <= MAX_GRAPH_NODE_ID
  );
}

/** Vlastní klíč objektu (ne zděděný z prototypu: „constructor" apod.). */
function hasOwn(obj: RecordLike, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/**
 * Uzel grafu podle id, nebo undefined (vlastní situace graf nemají).
 * Tvar se ověřuje: uzel musí být objekt s polem odpovědí, jinak
 * se chová jako neexistující (hovor pak spadne na hlavní cestu).
 */
export function graphNode(
  scenario: Scenario,
  nodeId: string | null | undefined,
): DialogueStep | undefined {
  try {
    if (!isRecord(scenario) || !isNodeId(nodeId)) return undefined;
    const nodes = get(scenario, "nodes");
    if (!isRecord(nodes) || !hasOwn(nodes, nodeId)) return undefined;
    const node = get(nodes, nodeId);
    if (!isRecord(node) || !Array.isArray(get(node, "options"))) return undefined;
    return node as unknown as DialogueStep;
  } catch {
    return undefined;
  }
}

/** Je scénář větvený (má graf a startovní uzel)? */
export function isBranched(scenario: Scenario): boolean {
  try {
    if (!isRecord(scenario)) return false;
    const startNode = get(scenario, "startNode");
    return isNodeId(startNode) && graphNode(scenario, startNode) !== undefined;
  } catch {
    return false;
  }
}

/**
 * Všechny cesty grafem od startu po „konec" jako seznamy id uzlů.
 * Iterativní DFS se stropem počtu cest: cyklický ani exponenciálně
 * větvený graf výčet nezasekne a hluboký řetěz nepřeteče zásobník.
 * Poškozený graf vrátí prázdný seznam.
 */
export function graphPaths(scenario: Scenario): string[][] {
  try {
    if (!isBranched(scenario)) return [];
    const nodes = get(scenario as unknown as RecordLike, "nodes") as RecordLike;
    if (Object.keys(nodes).length > MAX_GRAPH_NODES) return [];
    const startNode = get(scenario as unknown as RecordLike, "startNode") as string;
    const paths: string[][] = [];
    const trail: string[] = [];
    const inTrail = new Set<string>();
    interface Frame {
      nodeId: string;
      nextOption: number;
    }
    const stack: Frame[] = [{ nodeId: startNode, nextOption: 0 }];
    inTrail.add(startNode);
    trail.push(startNode);
    while (stack.length > 0 && paths.length < MAX_GRAPH_PATHS) {
      const frame = stack[stack.length - 1];
      const node = get(nodes, frame.nodeId);
      const options =
        isRecord(node) && Array.isArray(get(node, "options"))
          ? (get(node, "options") as unknown[])
          : [];
      if (frame.nextOption >= options.length) {
        stack.pop();
        inTrail.delete(frame.nodeId);
        trail.pop();
        continue;
      }
      const option = options[frame.nextOption];
      frame.nextOption += 1;
      if (!isRecord(option)) continue;
      const next = get(option, "next");
      if (next === GRAPH_END) {
        paths.push([...trail]);
      } else if (
        isNodeId(next) &&
        hasOwn(nodes, next) &&
        !inTrail.has(next) &&
        trail.length < MAX_GRAPH_NODES
      ) {
        inTrail.add(next);
        trail.push(next);
        stack.push({ nodeId: next, nextOption: 0 });
      }
    }
    return paths;
  } catch {
    return [];
  }
}

/**
 * Kontrola grafu jednoho scénáře. Vrací seznam chyb (prázdný =
 * v pořádku): start existuje, každý cíl existuje, žádný uzel
 * není nedosažitelný ani slepý (každá cesta dojde na „konec"),
 * žádný cyklus, fáze necouvají, max. 3 odpovědi na krok a
 * hlavní cesta `steps` odpovídá fázím 1–7.
 *
 * Shape-first: nejdřív se ověří tvar každého uzlu a odpovědi,
 * teprve pak se chodí po hranách — a jen po hranách, které tvar
 * prošly. Nikdy nevyhazuje výjimku.
 */
export function validateScenarioGraph(scenario: Scenario): string[] {
  const errors: string[] = [];
  const push = (message: string) => {
    if (errors.length < MAX_ERRORS) errors.push(message);
  };
  try {
    if (!isRecord(scenario)) return ["Scénář není objekt, graf nejde ověřit."];
    const rawId = get(scenario, "id");
    const id = isNonEmptyString(rawId, MAX_GRAPH_NODE_ID) ? rawId : "(bez id)";
    const nodes = get(scenario, "nodes");
    const startNode = get(scenario, "startNode");
    if (!isRecord(nodes) || !isNodeId(startNode)) {
      return [`Scénář ${id}: chybí graf (nodes/startNode).`];
    }
    const nodeIds = Object.keys(nodes);
    if (nodeIds.length === 0) {
      return [`Scénář ${id}: graf nemá žádné uzly.`];
    }
    if (nodeIds.length > MAX_GRAPH_NODES) {
      return [
        `Scénář ${id}: graf má příliš mnoho uzlů (${nodeIds.length}, strop ${MAX_GRAPH_NODES}).`,
      ];
    }
    if (!hasOwn(nodes, startNode)) {
      return [`Scénář ${id}: startovní uzel „${startNode}" neexistuje.`];
    }

    // Tvar uzlů a hran; platné hrany se sbírají pro další kontroly.
    const edges = new Map<string, string[]>();
    const exitsToEnd = new Set<string>();
    const stageOf = new Map<string, number>();
    for (const nodeId of nodeIds) {
      if (!isNodeId(nodeId)) {
        push(`Scénář ${id}: id uzlu je příliš dlouhé nebo prázdné.`);
        continue;
      }
      const node = get(nodes, nodeId);
      if (!isRecord(node)) {
        push(`Scénář ${id}, uzel ${nodeId}: uzel není objekt.`);
        continue;
      }
      if (get(node, "id") !== nodeId) {
        push(`Scénář ${id}, uzel ${nodeId}: id uzlu nesedí.`);
      }
      const stage = get(node, "stage");
      if (
        typeof stage !== "number" ||
        !Number.isInteger(stage) ||
        stage < 1 ||
        stage > GRAPH_STAGES
      ) {
        push(`Scénář ${id}, uzel ${nodeId}: fáze musí být 1–${GRAPH_STAGES}.`);
      } else {
        stageOf.set(nodeId, stage);
      }
      if (!isNonEmptyString(get(node, "question"))) {
        push(`Scénář ${id}, uzel ${nodeId}: chybí otázka.`);
      }
      const options = get(node, "options");
      if (!Array.isArray(options)) {
        push(`Scénář ${id}, uzel ${nodeId}: odpovědi nejsou pole.`);
        continue;
      }
      if (options.length < 2 || options.length > 3) {
        push(
          `Scénář ${id}, uzel ${nodeId}: musí mít 2–3 odpovědi (má ${options.length}).`,
        );
      }
      const targets: string[] = [];
      options.slice(0, 3).forEach((option, j) => {
        if (!isRecord(option)) {
          push(`Scénář ${id}, uzel ${nodeId}, odpověď ${j + 1}: odpověď není objekt.`);
          return;
        }
        if (!isNonEmptyString(get(option, "text"))) {
          push(`Scénář ${id}, uzel ${nodeId}, odpověď ${j + 1}: chybí text odpovědi.`);
        }
        if (!isNonEmptyString(get(option, "reply"))) {
          push(
            `Scénář ${id}, uzel ${nodeId}, odpověď ${j + 1}: chybí replika dispečera.`,
          );
        }
        const next = get(option, "next");
        if (!isNodeId(next)) {
          push(`Scénář ${id}, uzel ${nodeId}, odpověď ${j + 1}: nemá platný next.`);
        } else if (next === GRAPH_END) {
          exitsToEnd.add(nodeId);
        } else if (!hasOwn(nodes, next)) {
          push(
            `Scénář ${id}, uzel ${nodeId}, odpověď ${j + 1}: vede na neexistující uzel „${next}".`,
          );
        } else {
          targets.push(next);
        }
      });
      edges.set(nodeId, targets);
    }
    // Fáze necouvají (jen mezi uzly s platnou fází).
    for (const [nodeId, targets] of edges) {
      const from = stageOf.get(nodeId);
      if (from === undefined) continue;
      for (const target of targets) {
        const to = stageOf.get(target);
        if (to !== undefined && to < from) {
          push(`Scénář ${id}, uzel ${nodeId}: větev couvá z fáze ${from} na ${to}.`);
        }
      }
    }

    // Dosažitelnost od startu (iterativně).
    const reachable = new Set<string>();
    const stack = [startNode];
    while (stack.length > 0) {
      const current = stack.pop() as string;
      if (reachable.has(current)) continue;
      reachable.add(current);
      for (const target of edges.get(current) ?? []) stack.push(target);
    }
    for (const nodeId of nodeIds) {
      if (isNodeId(nodeId) && !reachable.has(nodeId)) {
        push(`Scénář ${id}, uzel ${nodeId}: nedosažitelný ze startu.`);
      }
    }
    // Slepé uzly: zpětné BFS od uzlů s východem na „konec"
    // po obrácených hranách (lineární, žádný opakovaný průchod).
    const reverse = new Map<string, string[]>();
    for (const [nodeId, targets] of edges) {
      for (const target of targets) {
        const list = reverse.get(target) ?? [];
        list.push(nodeId);
        reverse.set(target, list);
      }
    }
    const canEnd = new Set<string>(exitsToEnd);
    const queue = [...exitsToEnd];
    while (queue.length > 0) {
      const current = queue.pop() as string;
      for (const prev of reverse.get(current) ?? []) {
        if (!canEnd.has(prev)) {
          canEnd.add(prev);
          queue.push(prev);
        }
      }
    }
    for (const nodeId of nodeIds) {
      if (isNodeId(nodeId) && edges.has(nodeId) && !canEnd.has(nodeId)) {
        push(`Scénář ${id}, uzel ${nodeId}: slepý uzel, cesta nevede na závěr.`);
      }
    }
    // Cyklus: iterativní DFS s barvami (šedá = na aktuální cestě).
    const color = new Map<string, "gray" | "black">();
    const dfsStack: { nodeId: string; nextEdge: number }[] = [
      { nodeId: startNode, nextEdge: 0 },
    ];
    color.set(startNode, "gray");
    const cycleNodes = new Set<string>();
    while (dfsStack.length > 0) {
      const frame = dfsStack[dfsStack.length - 1];
      const targets = edges.get(frame.nodeId) ?? [];
      if (frame.nextEdge >= targets.length) {
        color.set(frame.nodeId, "black");
        dfsStack.pop();
        continue;
      }
      const target = targets[frame.nextEdge];
      frame.nextEdge += 1;
      const targetColor = color.get(target);
      if (targetColor === "gray") {
        if (!cycleNodes.has(target)) {
          cycleNodes.add(target);
          push(`Scénář ${id}, uzel ${target}: cyklus v grafu.`);
        }
      } else if (targetColor === undefined) {
        color.set(target, "gray");
        dfsStack.push({ nodeId: target, nextEdge: 0 });
      }
    }

    // Hlavní cesta: 7 kroků, fáze 1–7 v pořadí, uzly z grafu.
    const steps = get(scenario, "steps");
    if (!Array.isArray(steps)) {
      push(`Scénář ${id}: hlavní cesta (steps) není pole.`);
    } else {
      if (steps.length !== GRAPH_STAGES) {
        push(
          `Scénář ${id}: hlavní cesta musí mít ${GRAPH_STAGES} kroků (má ${steps.length}).`,
        );
      }
      steps.slice(0, GRAPH_STAGES).forEach((step, i) => {
        if (!isRecord(step)) {
          push(`Scénář ${id}: hlavní krok ${i + 1} není objekt.`);
          return;
        }
        if (get(step, "stage") !== i + 1) {
          push(`Scénář ${id}: hlavní krok ${i + 1} nemá fázi ${i + 1}.`);
        }
        const stepId = get(step, "id");
        if (!isNodeId(stepId) || !hasOwn(nodes, stepId) || get(nodes, stepId) !== step) {
          push(`Scénář ${id}: hlavní krok ${i + 1} není uzlem grafu.`);
        }
      });
    }
    if (errors.length >= MAX_ERRORS) {
      errors.push(`Scénář ${id}: další chyby grafu se už nevypisují (strop ${MAX_ERRORS}).`);
    }
    return errors;
  } catch {
    return errors.length > 0 ? errors : ["Graf scénáře nejde ověřit (poškozená data)."];
  }
}
