import type { Scenario } from "../types";
import { validateScenarioGraph } from "./scenarioGraph";

/**
 * Validace scénářů (1.10.1, nálezy 3, 4, 5, 6, 8 z auditu).
 *
 * - Každý scénář (vestavěný i vlastní od rodičů) musí mít platnou
 *   strukturu a nesmí obsahovat simulační sliby, které předstírají
 *   skutečné volání: „už jede/jedou" ani „zavolám/zavoláme".
 * - Zdravotnické scénáře vyžadují odbornou revizi (nález 6) — tu
 *   tento modul NEPROVÁDÍ, jen je vypíše (REVIEW_REQUIRED_IDS).
 * - Nikdy nevyhazuje výjimky: poškozený vstup vrátí chyby, ne pád.
 */

/** Povolená čísla tísňových linek. */
export const VALID_NUMBERS = ["112", "150", "155", "158"] as const;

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

/** Všechny texty scénáře, ve kterých se hledají zakázané sliby. */
function scenarioTexts(s: Scenario): { where: string; text: string }[] {
  const out: { where: string; text: string }[] = [];
  if (typeof s.title === "string") out.push({ where: "název", text: s.title });
  if (typeof s.description === "string") out.push({ where: "popis", text: s.description });
  if (typeof s.closing === "string") out.push({ where: "závěr", text: s.closing });
  if (typeof s.safetyBefore === "string") out.push({ where: "bezpečnostní krok před hovorem", text: s.safetyBefore });
  if (typeof s.safetyAfter === "string") out.push({ where: "bezpečnostní krok po hovoru", text: s.safetyAfter });
  if (Array.isArray(s.steps)) {
    s.steps.forEach((step, i) => {
      if (step && typeof step.question === "string") {
        out.push({ where: `krok ${i + 1} (otázka)`, text: step.question });
      }
      if (step && Array.isArray(step.options)) {
        step.options.forEach((opt, j) => {
          if (opt && typeof opt.text === "string") {
            out.push({ where: `krok ${i + 1}, odpověď ${j + 1}`, text: opt.text });
          }
          if (opt && typeof opt.reply === "string") {
            out.push({ where: `krok ${i + 1}, replika ${j + 1}`, text: opt.reply });
          }
          if (opt && typeof opt.tip === "string") {
            out.push({ where: `krok ${i + 1}, tip ${j + 1}`, text: opt.tip });
          }
        });
      }
    });
  }
  if (s.nodes && typeof s.nodes === "object") {
    for (const [nodeId, node] of Object.entries(s.nodes)) {
      if (node && typeof node.question === "string") {
        out.push({ where: `uzel ${nodeId} (otázka)`, text: node.question });
      }
      if (node && Array.isArray(node.options)) {
        node.options.forEach((opt, j) => {
          if (opt && typeof opt.text === "string") {
            out.push({ where: `uzel ${nodeId}, odpověď ${j + 1}`, text: opt.text });
          }
          if (opt && typeof opt.reply === "string") {
            out.push({ where: `uzel ${nodeId}, replika ${j + 1}`, text: opt.reply });
          }
          if (opt && typeof opt.tip === "string") {
            out.push({ where: `uzel ${nodeId}, tip ${j + 1}`, text: opt.tip });
          }
        });
      }
    }
  }
  return out;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Zkontroluje jeden scénář. Vrátí seznam chyb (prázdný = v pořádku).
 * Poškozený nebo neúplný vstup vrátí chybu, nikdy nevyhodí výjimku.
 */
export function validateScenario(scenario: unknown): string[] {
  const errors: string[] = [];
  if (!scenario || typeof scenario !== "object") {
    return ["Scénář není objekt."];
  }
  const s = scenario as Partial<Scenario>;
  const id = isNonEmptyString(s.id) ? `"${s.id}"` : "(bez id)";

  if (!isNonEmptyString(s.id)) errors.push(`Scénář ${id}: chybí id.`);
  if (!isNonEmptyString(s.title)) errors.push(`Scénář ${id}: chybí název.`);
  if (!isNonEmptyString(s.number) || !(VALID_NUMBERS as readonly string[]).includes(s.number)) {
    errors.push(
      `Scénář ${id}: číslo linky musí být jedno z ${VALID_NUMBERS.join(", ")} (je: ${JSON.stringify(s.number)}).`,
    );
  }
  if (!Array.isArray(s.steps)) {
    errors.push(`Scénář ${id}: musí mít aspoň 2 kroky (má: nepole).`);
  } else {
    if (s.steps.length < 2) {
      errors.push(`Scénář ${id}: musí mít aspoň 2 kroky (má: ${s.steps.length}).`);
    }
    s.steps.forEach((step, i) => {
      const where = `Scénář ${id}, krok ${i + 1}`;
      if (!step || typeof step !== "object") {
        errors.push(`${where}: krok není objekt.`);
        return;
      }
      if (!isNonEmptyString(step.question)) errors.push(`${where}: chybí otázka.`);
      if (!Array.isArray(step.options)) {
        errors.push(`${where}: musí mít aspoň 2 odpovědi (má: nepole).`);
      } else {
        if (step.options.length < 2) {
          errors.push(`${where}: musí mít aspoň 2 odpovědi (má: ${step.options.length}).`);
        }
        step.options.forEach((opt, j) => {
          if (!opt || typeof opt !== "object") {
            errors.push(`${where}, odpověď ${j + 1}: odpověď není objekt.`);
            return;
          }
          if (!isNonEmptyString(opt.text)) errors.push(`${where}, odpověď ${j + 1}: chybí text odpovědi.`);
          if (!isNonEmptyString(opt.reply)) errors.push(`${where}, odpověď ${j + 1}: chybí replika dispečera.`);
        });
      }
    });
  }

  // Větvený graf (1.18.24): dosažitelnost, slepé uzly, cykly,
  // fáze a hlavní cesta. Vlastní situace rodičů graf nemají.
  if (s.nodes !== undefined || s.startNode !== undefined) {
    errors.push(...validateScenarioGraph(s as Scenario));
  }

  for (const { where, text } of scenarioTexts(s as Scenario)) {
    for (const { pattern, label } of FORBIDDEN_PATTERNS) {
      if (pattern.test(text)) {
        errors.push(`Scénář ${id}, ${where}: zakázaný simulační slib — ${label}.`);
      }
    }
  }
  return errors;
}

/**
 * Zkontroluje seznam scénářů. Vrátí seznam všech chyb napříč scénáři
 * (prázdný = vše v pořádku). Neplatný vstup (nepole) je jedna chyba.
 */
export function validateScenarios(scenarios: unknown): string[] {
  if (!Array.isArray(scenarios)) return ["Seznam scénářů není pole."];
  const errors: string[] = [];
  scenarios.forEach((s) => errors.push(...validateScenario(s)));
  return errors;
}

/**
 * Id zdravotnických scénářů, které vyžadují odbornou revizi (nález 6).
 * Revizi tento modul NEPROVÁDÍ — jen určuje, které scénáře ji potřebují.
 */
export const REVIEW_REQUIRED_IDS = ["plyn", "bezvedomi", "krvaceni", "popalenina", "uraz"];

/** Vrátí ze seznamu scénáře vyžadující odbornou revizi (podle id). */
export function scenariosNeedingExpertReview(scenarios: unknown): Scenario[] {
  if (!Array.isArray(scenarios)) return [];
  return (scenarios as Scenario[]).filter(
    (s) => s && typeof s === "object" && REVIEW_REQUIRED_IDS.includes(s.id),
  );
}
