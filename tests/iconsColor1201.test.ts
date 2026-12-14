import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COLOR_SCHEMES, contrastRatio, DEFAULT_THEME, resolveColors } from "../src/lib/theme";
import { SCENARIO_ICON_IDS, SCENARIO_ICON_TONES } from "../src/components/ScenarioIcon";
import { DECISION_TOPIC_ICON_IDS, DECISION_ICON_TONES } from "../src/components/learning/DecisionTopicIcon";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const TOKENS = ["iconFire","iconWater","iconHealth","iconDanger","iconWarning","iconNature","iconSafety","iconPeople","iconHome","iconTech","iconNeutral"];

test("barevné ikony: všech 23 scénářů a 30 témat má tematický token", () => {
  assert.equal(SCENARIO_ICON_IDS.length, 23);
  assert.equal(DECISION_TOPIC_ICON_IDS.length, 30);
  for (const id of SCENARIO_ICON_IDS) assert.match(SCENARIO_ICON_TONES[id], /^var\(--icon-[a-z]+\)$/, id);
  for (const id of DECISION_TOPIC_ICON_IDS) assert.match(DECISION_ICON_TONES[id], /^var\(--icon-[a-z]+\)$/, id);
  assert.ok(new Set(Object.values(SCENARIO_ICON_TONES)).size >= 8);
  assert.ok(new Set(Object.values(DECISION_ICON_TONES)).size >= 8);
  for (const file of ["src/components/ScenarioIcon.tsx", "src/components/learning/DecisionTopicIcon.tsx"]) {
    const src = read(file);
    assert.ok(src.includes('className="thematic-icon"'));
    assert.ok(!/#[0-9A-Fa-f]{6}/.test(src), `${file}: hardcoded barva mimo tokeny`);
  }
});

for (const scheme of [null, ...COLOR_SCHEMES.map((s) => s.id)]) {
  for (const mode of ["light", "dark"] as const) {
    test(`barevné ikony kontrast ${scheme ?? "původní"} ${mode} >= 3:1`, () => {
      const c = resolveColors({ ...DEFAULT_THEME, mode, colorScheme: scheme }, mode);
      for (const token of TOKENS) {
        for (const surface of ["bg", "surface", "surfaceSoft"]) {
          const ratio = contrastRatio(c[token], c[surface]);
          assert.ok(ratio >= 3, `${scheme} ${mode} ${token} ${c[token]} na ${surface} ${c[surface]} = ${ratio.toFixed(2)}:1`);
        }
      }
      if (scheme?.startsWith("oled") && mode === "dark") assert.equal(c.bg, "#000000");
    });
  }
}

test("barevné ikony: vlastní barvy i CSS tokeny světlý/tmavý/OLED", () => {
  const custom = resolveColors({ ...DEFAULT_THEME, mode: "dark", custom: { primary: "#123456", accent: "#E9A820", bg: "#101010", surface: "#202020", ink: "#FFFFFF" } }, "dark");
  for (const token of TOKENS) assert.ok(contrastRatio(custom[token], custom.surface) >= 3, token);
  const css = read("src/styles.css");
  for (const token of TOKENS) {
    const name = "--" + token.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
    assert.ok(css.split(name + ":").length >= 3, `${name} chybí ve světlé nebo tmavé paletě`);
  }
  assert.ok(css.includes("@media (forced-colors: active)"));
});
