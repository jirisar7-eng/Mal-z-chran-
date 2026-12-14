import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  COLOR_SCHEMES,
  DEFAULT_THEME,
  contrastRatio,
  normalizeTheme,
  resolveColors,
} from "../src/lib/theme";
import {
  THEMATIC_WORLDS,
  resolveThematicTheme,
  thematicColorScheme,
  thematicWorldFromModuleWorld,
} from "../src/lib/thematicTheme";
import type { LearningMode } from "../src/lib/learning";

const MODES: LearningMode[] = ["preschool", "school", "simple", "adult", "senior"];
const read = (p: string) => readFileSync(p, "utf8");

test("tematické vzhledy: každý svět a režim má existující provedení", () => {
  for (const world of THEMATIC_WORLDS) {
    for (const mode of MODES) {
      const id = thematicColorScheme(world, mode, null);
      assert.ok(COLOR_SCHEMES.some((scheme) => scheme.id === id), `${world}/${mode}: ${id}`);
      for (const resolved of ["light", "dark"] as const) {
        const colors = resolveColors({ ...DEFAULT_THEME, colorScheme: id }, resolved);
        assert.ok(contrastRatio(colors.ink, colors.bg) >= 4.5, `${id}/${resolved} ink/bg`);
        assert.ok(contrastRatio(colors.ink, colors.surface) >= 4.5, `${id}/${resolved} ink/surface`);
        assert.ok(contrastRatio(colors.muted, colors.surface) >= 4.5, `${id}/${resolved} muted/surface`);
      }
    }
  }
});

test("tematické vzhledy: OLED zůstává černé, automatika a vlastní barvy mají přednost", () => {
  for (const world of THEMATIC_WORLDS) {
    const theme = resolveThematicTheme(
      { ...DEFAULT_THEME, mode: "dark", colorScheme: "oled" },
      world,
      "senior",
    );
    assert.equal(resolveColors(theme, "dark").bg, "#000000", world);
  }
  const off = { ...DEFAULT_THEME, colorScheme: "cream" as const, autoThematic: false };
  assert.equal(resolveThematicTheme(off, "poznani", "school"), off);
  const custom = {
    ...DEFAULT_THEME,
    custom: { primary: "#12594A", accent: "#E9A820", bg: "#EEF6F3", surface: "#FFFFFF", ink: "#18332E" },
  };
  assert.equal(resolveThematicTheme(custom, "poznani", "school"), custom);
  assert.equal(normalizeTheme({}).autoThematic, true);
  assert.equal(normalizeTheme({ autoThematic: false }).autoThematic, false);
});

test("tematické vzhledy: mapování modulů, nastavení CZ+SK, žádné blikání", () => {
  assert.equal(thematicWorldFromModuleWorld("matematika-a-logika"), "poznani");
  assert.equal(thematicWorldFromModuleWorld("priroda"), "venku-doprava-a-priroda");
  assert.equal(thematicWorldFromModuleWorld("neznamy"), null);
  const settings = read("src/components/ThemeSettings.tsx");
  assert.ok(settings.includes("Automatický tematický vzhled"));
  assert.ok(settings.includes("autoThematic"));
  const i18n = read("src/lib/i18n.ts");
  assert.ok(i18n.includes("Automatický tematický vzhľad"));
  const css = read("src/styles.css");
  assert.ok(css.includes('data-learning-world'));
  assert.ok(css.includes('data-learning-mode="senior"'));
  assert.ok(!css.includes("animation: thematic"));
});
