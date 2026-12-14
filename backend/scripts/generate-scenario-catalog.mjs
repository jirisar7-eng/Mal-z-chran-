/**
 * Generátor serverového katalogu schválených odpovědí (P1-03).
 *
 * Server validuje význam odpovědi AI vůči schválené odpovědi
 * scénáře; text si bere z vlastního katalogu
 * (server/scenarioCatalog.mjs), ne od klienta. Katalog se
 * generuje z klientských dat scénářů, aby se nerozešel:
 *
 *   node backend/scripts/generate-scenario-catalog.mjs [cesta-k-src/data/scenarios]
 *
 * Výchozí cesta míří do klientských dat v tomto repozitáři.
 * Po každé změně textů scénářů katalog přegenerovat a zkopírovat
 * i do samostatné kopie backendu; shodu hlídá test
 * tests/p1p2opravy.test.ts (katalog vs. SCENARIOS).
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const scenariosDir = resolve(
  process.argv[2] ?? join(here, "..", "..", "src", "data", "scenarios"),
);
const outPath = join(here, "..", "server", "scenarioCatalog.mjs");

const catalog = {};
for (const file of readdirSync(scenariosDir).sort()) {
  if (!file.endsWith(".ts") || file === "index.ts") continue;
  const source = readFileSync(join(scenariosDir, file), "utf8");
  const scenarioId = source.match(/export const \w+: Scenario = \{\s*\n\s*id: "([^"]+)"/)?.[1];
  if (!scenarioId) throw new Error(`${file}: nenašel jsem id scénáře`);
  const nodes = {};
  // Uzly grafu: "klic": { id: "klic", ... options: [ { reply: "..." }, ... ] }
  const nodePattern = /"([a-z0-9-]+)": \{\s*\n\s*id: "\1"([\s\S]*?)(?=\n  "[a-z0-9-]+": \{|\n\};)/g;
  for (const node of source.matchAll(nodePattern)) {
    const replies = [...node[2].matchAll(/reply: "((?:[^"\\]|\\.)*)"/g)].map((m) =>
      JSON.parse(`"${m[1]}"`),
    );
    if (replies.length === 0) throw new Error(`${file}/${node[1]}: žádné reply`);
    nodes[node[1]] = replies;
  }
  if (Object.keys(nodes).length === 0) throw new Error(`${file}: žádné uzly`);
  catalog[scenarioId] = nodes;
}

const body = `/**
 * Katalog schválených odpovědí scénářů pro serverovou validaci
 * významu (P1-03) — GENEROVANÝ SOUBOR, needitovat ručně.
 * Zdroj: klientská data src/data/scenarios/*.ts; přegenerovat
 * skriptem backend/scripts/generate-scenario-catalog.mjs.
 * Klient posílá jen scenarioId/stepId/optionIndex, text
 * schválené odpovědi si server bere odsud.
 */
export const APPROVED_REPLIES = ${JSON.stringify(catalog, null, 2)};

/** Schválená odpověď pro krok scénáře, nebo null (neznámé ID). */
export function approvedReplyFor(scenarioId, stepId, optionIndex) {
  if (typeof scenarioId !== "string" || typeof stepId !== "string") return null;
  if (!Number.isInteger(optionIndex) || optionIndex < 0) return null;
  const replies = APPROVED_REPLIES[scenarioId]?.[stepId];
  if (!Array.isArray(replies) || optionIndex >= replies.length) return null;
  return replies[optionIndex];
}
`;
writeFileSync(outPath, body);
const total = Object.values(catalog).reduce(
  (n, nodes) => n + Object.values(nodes).reduce((m, r) => m + r.length, 0),
  0,
);
console.log(`katalog: ${Object.keys(catalog).length} scénářů, ${total} odpovědí -> ${outPath}`);
