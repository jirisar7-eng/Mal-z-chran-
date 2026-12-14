import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Code-splitting + self-hostované písmo Nunito (menší hlavní bundle
 * a APK): sekundární obrazovky se načítají líně, písmo je lokální
 * woff2 subset s licencí OFL místo Google Fonts.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "package.json"))) ?? candidates[0];
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

test("písmo: žádné Google Fonts v index.html ani CSP, @font-face je lokální", () => {
  const html = read("index.html");
  assert.ok(!html.includes("fonts.googleapis.com"), "index.html: zůstal odkaz na Google Fonts CSS");
  assert.ok(!html.includes("fonts.gstatic.com"), "index.html: zůstal odkaz na Google Fonts soubory");
  const css = read("src/styles/fonts.css");
  assert.match(css, /@font-face \{\s*\n\s*font-family: "Nunito";/);
  assert.match(css, /@font-face \{\s*\n\s*font-family: "Nunito Sans";/);
  assert.match(css, /nunito\.woff2/);
  assert.match(css, /nunito-sans\.woff2/);
  assert.match(css, /font-display: swap/);
  assert.ok(read("src/main.tsx").includes('import "./styles/fonts.css";'));
});

test("písmo: woff2 subsety existují a jsou malé, licence OFL je přiložená", () => {
  for (const rel of ["src/assets/fonts/nunito.woff2", "src/assets/fonts/nunito-sans.woff2"]) {
    assert.ok(existsSync(join(root, rel)), `${rel} chybí`);
    const size = statSync(join(root, rel)).size;
    assert.ok(size > 10_000 && size < 100_000, `${rel}: ${size} B mimo očekávaný rozsah subsetu`);
  }
  const oflNunito = read("public/fonts/OFL-Nunito.txt");
  assert.match(oflNunito, /Copyright 2014 The Nunito Project Authors/);
  assert.match(oflNunito, /SIL Open Font License, Version 1\.1/);
  const oflSans = read("public/fonts/OFL-NunitoSans.txt");
  assert.match(oflSans, /Copyright 2016 The Nunito Sans Project Authors/);
  assert.match(oflSans, /SIL Open Font License, Version 1\.1/);
});

test("code-splitting: sekundární obrazovky a příběhová data jsou líné", () => {
  const app = read("src/App.tsx");
  for (const name of [
    "SettingsScreen", "HelpScreen", "LearningModules", "SongsScreen",
    "ColoringScreen", "ChangelogScreen", "FreeCallScreen", "ParentsGuide",
  ]) {
    assert.match(app, new RegExp(`const ${name} = lazy\\(`), `${name} není líná`);
    assert.ok(!app.includes(`import ${name} from`), `${name} je pořád statický import`);
  }
  // Příběhová data nesmí importovat přímo App (jsou v storyScreens obálkách).
  assert.ok(!app.includes("decisionStories185"), "App importuje decisionStories185");
  assert.ok(!app.includes("spotDanger185"), "App importuje spotDanger185");
  assert.ok(!app.includes("socialStories185"), "App importuje socialStories185");
  assert.match(app, /<Suspense fallback=\{<ScreenLoading/);
  const wrappers = read("src/components/learning/storyScreens.tsx");
  assert.match(wrappers, /DECISION_STORIES/);
  assert.match(wrappers, /visibleItems\(SPOT_DANGER_SCENES, topics\)/);
});

test("code-splitting: verze žije mimo changelog, jádro tréninku je statické", () => {
  const app = read("src/App.tsx");
  assert.match(app, /import \{ APP_VERSION \} from "\.\/data\/version";/);
  assert.ok(!app.includes('from "./data/changelog"'), "App importuje changelog");
  assert.match(read("src/data/version.ts"), /export const APP_VERSION = "/);
  assert.match(read("src/data/changelog.ts"), /export \{ APP_VERSION, APP_VERSION_LABEL \} from "\.\/version";/);
  // Domov a trénink zůstávají v hlavním bundlu (první obrazovka, offline jistota).
  for (const name of ["HomeScreen", "ScenarioList", "Dialer", "CallScreen", "ScoreScreen"]) {
    assert.match(app, new RegExp(`import ${name} from`), `${name} má zůstat statický`);
  }
});
