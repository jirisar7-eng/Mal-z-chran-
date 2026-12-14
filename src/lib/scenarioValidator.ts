import type { Scenario } from "../types";
import { MAX_GRAPH_NODES, validateScenarioGraph } from "./scenarioGraph";

/**
 * Validace scénářů (1.10.1, nálezy 3, 4, 5, 6, 8 z auditu).
 *
 * - Každý scénář (vestavěný i vlastní od rodičů) musí mít platnou
 *   strukturu a nesmí obsahovat simulační sliby, které předstírají
 *   skutečné volání: „už jede/jedou" ani „zavolám/zavoláme".
 * - Zdravotnické scénáře vyžadují odbornou revizi (nález 6) — tu
 *   tento modul NEPROVÁDÍ, jen je vypíše (REVIEW_REQUIRED_IDS).
 * - Nikdy nevyhazuje výjimky: poškozený vstup vrátí chyby, ne pád.
 *
 * Robustnost (P2-02): shape-first guardy před každým přístupem,
 * limity velikosti (počet kroků/odpovědí/uzlů, délka textů,
 * počet chyb) a izolace per záznam — jeden poškozený scénář,
 * krok nebo odpověď nesmí shodit validaci ostatních. Vstup
 * přichází z localStorage i ze synchronizace, takže tvaru dat
 * se nevěří vůbec (včetně getterů, které hází, a cyklických
 * struktur — chybové hlášky proto nikdy neserializují vstup).
 */

/** Povolená čísla tísňových linek. */
export const VALID_NUMBERS = ["112", "150", "155", "158"] as const;

/** Limity scénáře (editor vlastních situací: 2–4 kroky; stropy jsou štědré). */
export const MAX_SCENARIOS = 512;
export const MAX_SCENARIO_STEPS = 64;
export const MAX_STEP_OPTIONS = 16;
export const MAX_SCENARIO_TEXT = 20_000;
export const MAX_SCENARIO_ID = 200;
const MAX_ERRORS = 100;

/**
 * Zakázané simulační sliby: repliky, které dítěti tvrdí, že pomoc
 * už je na cestě, nebo že aplikace někomu zavolá. Nové znění místo
 * nich chválí v podmiňovacím způsobu („pomoc bys úspěšně přivolal/a")
 * a připomíná, že jde o trénink.
 */
export const FORBIDDEN_PATTERNS: { pattern: RegExp; label: string }[] = [
  {
    pattern: /už\s+jed(e|ou)/i,
    label: "„už jede/jedou“ — pomoc není na cestě, jde o trénink",
  },
  {
    pattern: /zavolá(m|me)\b/i,
    label: "„zavolám/zavoláme“ — aplikace nikomu nevolá",
  },
];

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

function isNonEmptyString(value: unknown, max = MAX_SCENARIO_TEXT): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

/** Popis hodnoty do chybové hlášky bez serializace vstupu (cykly, BigInt). */
function describe(value: unknown): string {
  if (typeof value === "string") return `„${value.slice(0, 40)}"`;
  if (value === null) return "null";
  if (Array.isArray(value)) return "pole";
  return typeof value;
}

/** Volitelné textové pole: když je přítomné, musí to být rozumný řetězec. */
function checkOptionalText(
  s: RecordLike,
  field: string,
  label: string,
  id: string,
  push: (message: string) => void,
): void {
  const value = get(s, field);
  if (value === undefined || value === null) return;
  if (typeof value !== "string" || value.length > MAX_SCENARIO_TEXT) {
    push(`Scénář ${id}: ${label} musí být text do ${MAX_SCENARIO_TEXT} znaků.`);
  }
}

/** Texty jednoho kroku/uzlu pro kontrolu zakázaných slibů (s limity). */
function stepTexts(
  step: RecordLike,
  where: string,
  out: { where: string; text: string }[],
): void {
  const question = get(step, "question");
  if (typeof question === "string") {
    out.push({ where: `${where} (otázka)`, text: question.slice(0, MAX_SCENARIO_TEXT) });
  }
  const options = get(step, "options");
  if (!Array.isArray(options)) return;
  options.slice(0, MAX_STEP_OPTIONS).forEach((opt, j) => {
    if (!isRecord(opt)) return;
    for (const field of ["text", "reply", "tip"] as const) {
      const value = get(opt, field);
      if (typeof value === "string") {
        out.push({
          where: `${where}, ${field === "text" ? "odpověď" : field === "reply" ? "replika" : "tip"} ${j + 1}`,
          text: value.slice(0, MAX_SCENARIO_TEXT),
        });
      }
    }
  });
}

/** Všechny texty scénáře, ve kterých se hledají zakázané sliby. */
function scenarioTexts(s: RecordLike): { where: string; text: string }[] {
  const out: { where: string; text: string }[] = [];
  const fields: [string, string][] = [
    ["title", "název"],
    ["description", "popis"],
    ["closing", "závěr"],
    ["safetyBefore", "bezpečnostní krok před hovorem"],
    ["safetyAfter", "bezpečnostní krok po hovoru"],
  ];
  for (const [field, label] of fields) {
    const value = get(s, field);
    if (typeof value === "string") {
      out.push({ where: label, text: value.slice(0, MAX_SCENARIO_TEXT) });
    }
  }
  const steps = get(s, "steps");
  if (Array.isArray(steps)) {
    steps.slice(0, MAX_SCENARIO_STEPS).forEach((step, i) => {
      if (isRecord(step)) stepTexts(step, `krok ${i + 1}`, out);
    });
  }
  const nodes = get(s, "nodes");
  if (isRecord(nodes)) {
    for (const nodeId of Object.keys(nodes).slice(0, MAX_GRAPH_NODES)) {
      const node = get(nodes, nodeId);
      if (isRecord(node)) stepTexts(node, `uzel ${nodeId.slice(0, 40)}`, out);
    }
  }
  return out;
}

function validateStep(
  step: unknown,
  where: string,
  push: (message: string) => void,
): void {
  if (!isRecord(step)) {
    push(`${where}: krok není objekt.`);
    return;
  }
  if (!isNonEmptyString(get(step, "question"))) push(`${where}: chybí otázka.`);
  const options = get(step, "options");
  if (!Array.isArray(options)) {
    push(`${where}: musí mít aspoň 2 odpovědi (má: nepole).`);
    return;
  }
  if (options.length < 2) {
    push(`${where}: musí mít aspoň 2 odpovědi (má: ${options.length}).`);
  }
  if (options.length > MAX_STEP_OPTIONS) {
    push(
      `${where}: příliš mnoho odpovědí (${options.length}, strop ${MAX_STEP_OPTIONS}).`,
    );
  }
  options.slice(0, MAX_STEP_OPTIONS).forEach((opt, j) => {
    const optWhere = `${where}, odpověď ${j + 1}`;
    try {
      if (!isRecord(opt)) {
        push(`${optWhere}: odpověď není objekt.`);
        return;
      }
      if (!isNonEmptyString(get(opt, "text"))) {
        push(`${optWhere}: chybí text odpovědi.`);
      }
      if (!isNonEmptyString(get(opt, "reply"))) {
        push(`${optWhere}: chybí replika dispečera.`);
      }
      const tip = get(opt, "tip");
      if (tip !== undefined && tip !== null && !isNonEmptyString(tip)) {
        push(`${optWhere}: tip musí být text.`);
      }
      const ok = get(opt, "ok");
      if (ok !== undefined && typeof ok !== "boolean") {
        push(`${optWhere}: ok musí být pravdivostní hodnota.`);
      }
      const next = get(opt, "next");
      if (next !== undefined && (typeof next !== "string" || next.length > MAX_SCENARIO_ID)) {
        push(`${optWhere}: next musí být id uzlu.`);
      }
    } catch {
      push(`${optWhere}: odpověď nejde přečíst (poškozená data).`);
    }
  });
}

/**
 * Zkontroluje jeden scénář. Vrátí seznam chyb (prázdný = v pořádku).
 * Poškozený nebo neúplný vstup vrátí chybu, nikdy nevyhodí výjimku.
 */
export function validateScenario(scenario: unknown): string[] {
  const errors: string[] = [];
  const push = (message: string) => {
    if (errors.length < MAX_ERRORS) errors.push(message);
  };
  try {
    if (!isRecord(scenario)) return ["Scénář není objekt."];
    const rawId = get(scenario, "id");
    const id = isNonEmptyString(rawId, MAX_SCENARIO_ID) ? `"${rawId}"` : "(bez id)";

    if (!isNonEmptyString(rawId, MAX_SCENARIO_ID)) push(`Scénář ${id}: chybí id.`);
    if (!isNonEmptyString(get(scenario, "title"))) {
      push(`Scénář ${id}: chybí název.`);
    }
    const number = get(scenario, "number");
    if (
      typeof number !== "string" ||
      !(VALID_NUMBERS as readonly string[]).includes(number)
    ) {
      push(
        `Scénář ${id}: číslo linky musí být jedno z ${VALID_NUMBERS.join(", ")} (je: ${describe(number)}).`,
      );
    }
    // Volitelná textová pole: špatný typ by UI mohlo shodit při renderu.
    checkOptionalText(scenario, "description", "popis", id, push);
    checkOptionalText(scenario, "closing", "závěr", id, push);
    checkOptionalText(scenario, "safetyBefore", "bezpečnostní krok před hovorem", id, push);
    checkOptionalText(scenario, "safetyAfter", "bezpečnostní krok po hovoru", id, push);
    checkOptionalText(scenario, "icon", "ikona", id, push);
    checkOptionalText(scenario, "illustration", "ilustrace", id, push);
    checkOptionalText(scenario, "category", "kategorie", id, push);
    checkOptionalText(scenario, "numberName", "název linky", id, push);

    const steps = get(scenario, "steps");
    if (!Array.isArray(steps)) {
      push(`Scénář ${id}: musí mít aspoň 2 kroky (má: nepole).`);
    } else {
      if (steps.length < 2) {
        push(`Scénář ${id}: musí mít aspoň 2 kroky (má: ${steps.length}).`);
      }
      if (steps.length > MAX_SCENARIO_STEPS) {
        push(
          `Scénář ${id}: příliš mnoho kroků (${steps.length}, strop ${MAX_SCENARIO_STEPS}).`,
        );
      }
      steps.slice(0, MAX_SCENARIO_STEPS).forEach((step, i) => {
        try {
          validateStep(step, `Scénář ${id}, krok ${i + 1}`, push);
        } catch {
          push(`Scénář ${id}, krok ${i + 1}: krok nejde přečíst (poškozená data).`);
        }
      });
    }

    // Větvený graf (1.18.24): dosažitelnost, slepé uzly, cykly,
    // fáze a hlavní cesta. Vlastní situace rodičů graf nemají.
    if (get(scenario, "nodes") !== undefined || get(scenario, "startNode") !== undefined) {
      for (const error of validateScenarioGraph(scenario as unknown as Scenario)) {
        push(error);
      }
    }

    for (const { where, text } of scenarioTexts(scenario)) {
      for (const { pattern, label } of FORBIDDEN_PATTERNS) {
        if (pattern.test(text)) {
          push(`Scénář ${id}, ${where}: zakázaný simulační slib — ${label}.`);
        }
      }
    }
    if (errors.length >= MAX_ERRORS) {
      errors.push(`Scénář ${id}: další chyby se už nevypisují (strop ${MAX_ERRORS}).`);
    }
    return errors;
  } catch {
    return errors.length > 0 ? errors : ["Scénář nejde ověřit (poškozená data)."];
  }
}

/**
 * Zkontroluje seznam scénářů. Vrátí seznam všech chyb napříč scénáři
 * (prázdný = vše v pořádku). Neplatný vstup (nepole) je jedna chyba.
 * Izolace per záznam: poškozený scénář nebrání kontrole ostatních,
 * duplicitní id se hlásí (pokrok by se jinak míchal mezi scénáři).
 */
export function validateScenarios(scenarios: unknown): string[] {
  try {
    if (!Array.isArray(scenarios)) return ["Seznam scénářů není pole."];
    const errors: string[] = [];
    if (scenarios.length > MAX_SCENARIOS) {
      errors.push(
        `Seznam scénářů je příliš dlouhý (${scenarios.length}, strop ${MAX_SCENARIOS}).`,
      );
    }
    const seenIds = new Set<string>();
    scenarios.slice(0, MAX_SCENARIOS).forEach((s, i) => {
      try {
        errors.push(...validateScenario(s));
        if (isRecord(s)) {
          const rawId = get(s, "id");
          if (isNonEmptyString(rawId, MAX_SCENARIO_ID)) {
            if (seenIds.has(rawId)) {
              errors.push(`Scénář "${rawId}": duplicitní id (záznam ${i + 1}).`);
            }
            seenIds.add(rawId);
          }
        }
      } catch {
        errors.push(`Scénář na pozici ${i + 1} nejde ověřit (poškozená data).`);
      }
    });
    return errors.slice(0, MAX_ERRORS + 1);
  } catch {
    return ["Seznam scénářů nejde ověřit (poškozená data)."];
  }
}

/**
 * Id zdravotnických scénářů, které vyžadují odbornou revizi (nález 6).
 * Revizi tento modul NEPROVÁDÍ — jen určuje, které scénáře ji potřebují.
 */
export const REVIEW_REQUIRED_IDS = ["plyn", "bezvedomi", "krvaceni", "popalenina", "uraz"];

/** Vrátí ze seznamu scénáře vyžadující odbornou revizi (podle id). */
export function scenariosNeedingExpertReview(scenarios: unknown): Scenario[] {
  try {
    if (!Array.isArray(scenarios)) return [];
    const out: Scenario[] = [];
    for (const s of scenarios.slice(0, MAX_SCENARIOS)) {
      try {
        if (isRecord(s) && REVIEW_REQUIRED_IDS.includes(get(s, "id") as string)) {
          out.push(s as unknown as Scenario);
        }
      } catch {
        // Poškozený záznam se přeskočí, ostatní se vrátí.
      }
    }
    return out;
  } catch {
    return [];
  }
}
