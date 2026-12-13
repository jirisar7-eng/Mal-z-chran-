import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { DECISION_STORIES } from "../src/data/decisionStories185";

/**
 * Rozhodovací příběhy — větvený model (1.18.24).
 * 30 příběhů R01–R30, 3 hlavní kroky, bezpečná volba vede dál,
 * riziková na odbočku s jemným návratem, žádný slepý uzel,
 * na konci výuková karta. Obsah čeká na odbornou revizi.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) =>
  existsSync(join(c, "src", "data", "changelog.ts")),
);
assert.ok(root, "kořen projektu nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).flatMap(allStrings);
  }
  return [];
}

const FORBIDDEN = /brášk|babičk|mamk|taťk|kamarád|sourozenec/i;
const ARRIVING = /už jede|už jedou|pomoc jede|sanitka jede|hasiči jedou/i;

test("1.18.24: 30 příběhů R01–R30 s ikonou, situací a výukovou kartou", () => {
  assert.equal(DECISION_STORIES.length, 30);
  assert.deepEqual(
    DECISION_STORIES.map((s) => s.id),
    Array.from({ length: 30 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`),
  );
  for (const s of DECISION_STORIES) {
    assert.ok(s.icon, `${s.id}: chybí ikona situace`);
    assert.ok(s.situation.trim(), `${s.id}: prázdná situace`);
    assert.equal(s.card.length, 3, `${s.id}: výuková karta nemá 3 body`);
    for (const point of s.card) assert.ok(point.trim(), `${s.id}: prázdný bod karty`);
  }
});

test("1.18.24: graf je úplný — každý next existuje, žádný slepý uzel, konec dosažitelný", () => {
  for (const s of DECISION_STORIES) {
    assert.ok(s.nodes[s.start], `${s.id}: start ${s.start} neexistuje`);
    const seen = new Set<string>();
    const queue = [s.start];
    let endReached = false;
    while (queue.length) {
      const id = queue.pop() as string;
      if (id === "end") {
        endReached = true;
        continue;
      }
      if (seen.has(id)) continue;
      seen.add(id);
      const node = s.nodes[id];
      assert.ok(node, `${s.id}: uzel ${id} neexistuje`);
      assert.ok(node.question.trim(), `${s.id}/${id}: bez otázky`);
      assert.ok(
        node.options.length >= 1 && node.options.length <= 3,
        `${s.id}/${id}: ${node.options.length} voleb`,
      );
      for (const o of node.options) {
        assert.ok(o.label.trim(), `${s.id}/${id}: volba bez textu`);
        assert.ok(o.result.trim(), `${s.id}/${id}: volba bez následku`);
        assert.ok(
          o.next === "end" || s.nodes[o.next],
          `${s.id}/${id}: next ${o.next} neexistuje`,
        );
        queue.push(o.next);
      }
    }
    assert.ok(endReached, `${s.id}: konec není dosažitelný`);
    assert.equal(
      seen.size,
      Object.keys(s.nodes).length,
      `${s.id}: nedosažitelné uzly ${Object.keys(s.nodes).filter((k) => !seen.has(k))}`,
    );
  }
});

test("1.18.24: 3 hlavní kroky, právě jedna bezpečná volba, odbočky se vracejí", () => {
  for (const s of DECISION_STORIES) {
    for (const stage of [1, 2, 3] as const) {
      const main = s.nodes[`n${stage}`];
      assert.ok(main, `${s.id}: chybí hlavní uzel n${stage}`);
      assert.equal(main.stage, stage, `${s.id}/n${stage}: špatný stage`);
      assert.equal(main.options.length, 3, `${s.id}/n${stage}: nemá 3 volby`);
      const safe = main.options.filter((o) => o.safe);
      assert.equal(safe.length, 1, `${s.id}/n${stage}: bezpečných voleb ${safe.length}`);
      assert.equal(
        safe[0].next,
        stage === 3 ? "end" : `n${stage + 1}`,
        `${s.id}/n${stage}: bezpečná volba nevede dál`,
      );
      for (const o of main.options.filter((x) => !x.safe)) {
        assert.ok(
          o.next.startsWith("d"),
          `${s.id}/n${stage}: riziková volba nevede na odbočku (${o.next})`,
        );
      }
    }
    // Každá odbočka umí dojít na další hlavní uzel nebo konec.
    for (const [id, node] of Object.entries(s.nodes)) {
      if (!id.startsWith("d")) continue;
      const seen = new Set<string>();
      const queue = node.options.map((o) => o.next);
      let returns = false;
      while (queue.length) {
        const cur = queue.pop() as string;
        if (cur === "end" || /^n[123]$/.test(cur)) {
          returns = true;
          break;
        }
        if (seen.has(cur)) continue;
        seen.add(cur);
        queue.push(...s.nodes[cur].options.map((o) => o.next));
      }
      assert.ok(returns, `${s.id}/${id}: odbočka se nevrací na hlavní cestu`);
    }
  }
});

test("1.18.24: obecné osoby, žádný slib příjezdu pomoci", () => {
  for (const s of DECISION_STORIES) {
    for (const text of allStrings(s)) {
      assert.ok(!FORBIDDEN.test(text), `${s.id}: zakázaná osoba v „${text}"`);
      assert.ok(!ARRIVING.test(text), `${s.id}: slib příjezdu v „${text}"`);
    }
  }
});

test("1.18.24: UI větvení, pokrok a výuková karta jsou napojené", () => {
  const detail = read("src/components/learning/DecisionStoryDetail.tsx");
  assert.match(detail, /story\.nodes\[nodeId\]/);
  assert.match(detail, /Krok \{stage\} ze 3/);
  assert.match(detail, /Pamatuj si/);
  assert.match(detail, /story\.card\.map/);
  assert.match(detail, /DecisionIcon/);
  const list = read("src/components/learning/DecisionStoriesList.tsx");
  assert.match(list, /DecisionIcon icon=\{s\.icon\}/);
  assert.match(list, /3 kroky/);
  const changelog = read("src/data/changelog.ts");
  assert.match(changelog, /Rozhodovací příběhy jsou přepracované/);
  const i18n = read("src/lib/i18n.ts");
  assert.match(i18n, /Rozhodovacie príbehy sú prepracované/);
});
