/**
 * QA tablet C-20261214-03 (1.20.0) — opravy v 1.20.1.
 * FAIL-1 prázdná ikona APK (adaptive foreground jen xxxhdpi),
 * FAIL-2 Další v modulu pod spodní navigací + neobnovený krok,
 * FAIL-3 odznak „Bez chyby" i po špatném čísle, P3 drobnosti.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  clearLearningResume,
  loadLearningResume,
  saveLearningResume,
  type LearningStorageLike,
} from "../src/lib/learning";
import { scoreChecks, skillLabel } from "../src/lib/addressing";
import { evaluateBadges } from "../src/lib/badges";
import { translateSk } from "../src/lib/i18n";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");

function pngSize(path: string): [number, number] {
  const buf = readFileSync(path);
  assert.equal(buf.subarray(1, 4).toString("ascii"), "PNG", path);
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

test("QA FAIL-1: adaptive foreground APK ve všech hustotách (108dp)", () => {
  const res = join(root, "..", "bezpecne-se-samem-android/app/src/main/res");
  if (!existsSync(res) || process.env.MZ_CI_BEZ_BINAREK === "1") return;
  const expected: Record<string, number> = {
    mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432,
  };
  for (const [density, size] of Object.entries(expected)) {
    const fg = join(res, `mipmap-${density}/ic_launcher_foreground.png`);
    assert.ok(existsSync(fg), `chybí foreground ${density}`);
    assert.deepEqual(pngSize(fg), [size, size], density);
  }
  const build = readFileSync(
    join(root, "..", "bezpecne-se-samem-android/scripts/build-apk.sh"), "utf8");
  assert.match(build, /mipmap-\$density\/ic_launcher_foreground\.png/);
  const gen = existsSync(join(root, "scripts/gen-icons.py"))
    ? read("scripts/gen-icons.py")
    : "";
  if (gen) assert.match(gen, /"mdpi", 108/);
});

test("QA FAIL-1: manifest PWA drží název Se Samem Web, stará ikona má návod", () => {
  const vite = read("vite.config.ts");
  if (vite.includes("VitePWA")) assert.match(vite, /short_name: "Se Samem Web"/);
  const site = JSON.parse(read("prezentace/site.webmanifest")) as {
    short_name: string; id: string;
  };
  assert.equal(site.short_name, "Se Samem Web");
  assert.equal(site.id, "/app/");
  const install = read("src/components/InstallPwaScreen.tsx");
  assert.match(install, /Stará ikona jen s názvem „Se Samem“/);
  assert.match(install, /sám nepřejmenuje ani nepřekreslí/);
});

test("QA FAIL-2: rozpracovaný krok modulu se uloží, obnoví a smaže", () => {
  const store = new Map<string, string>();
  const storage: LearningStorageLike = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => void store.set(key, value),
  };
  saveLearningResume("profil-a", "prvni-veta",
    { step: 4, selected: "opt-1", hintShown: true }, storage);
  assert.deepEqual(loadLearningResume("profil-a", "prvni-veta", storage),
    { step: 4, selected: "opt-1", hintShown: true });
  // Jiný profil ani jiný modul resume nevidí.
  assert.equal(loadLearningResume("profil-b", "prvni-veta", storage), null);
  assert.equal(loadLearningResume("profil-a", "bezpecny-domov", storage), null);
  clearLearningResume("profil-a", "prvni-veta", storage);
  assert.equal(loadLearningResume("profil-a", "prvni-veta", storage), null);
  // Poškozená data se ignorují, nepadají.
  store.set("mz_learning_resume", JSON.stringify({
    "profil-a": { "prvni-veta": { step: -2, selected: 5 } },
  }));
  assert.equal(loadLearningResume("profil-a", "prvni-veta", storage), null);
  store.set("mz_learning_resume", "{rozbite");
  assert.equal(loadLearningResume("profil-a", "prvni-veta", storage), null);
});

test("QA FAIL-2: modul obnovuje krok a Další drží nad spodní navigací", () => {
  const modules = read("src/components/LearningModules.tsx");
  assert.match(modules, /loadLearningResume\(profileId, moduleId\)/);
  assert.match(modules, /saveLearningResume/);
  assert.match(modules, /clearLearningResume/);
  assert.match(modules, /className="module-actions" ref=\{nextActionRef\}/);
  assert.match(modules, /scrollIntoView\(\{ block: "nearest" \}\)/);
  assert.match(modules, /Rozpracováno — pokračovat krokem/);
  const css = read("src/styles.css");
  assert.match(css, /\.module-actions \{ position: sticky; bottom: calc\(var\(--bottom-nav-clearance, 78px\) \+ 12px/);
  assert.match(css, /html \{ scroll-padding-bottom: calc\(var\(--bottom-nav-clearance, 78px\) \+ 24px/);
});

test("QA FAIL-3: špatné číslo ruší Bez chyby i plný checklist", () => {
  const progress = { pozar: { stars: 2, count: 1, skills: {} } };
  const clean = evaluateBadges(progress, [], {
    badCount: 0, usedRescue: false, builtInIds: ["pozar"],
  });
  assert.ok(clean.includes("no-mistakes"));
  // App počítá špatné číslo jako jednu chybu (badCount >= 1).
  const afterWrong = evaluateBadges(progress, [], {
    badCount: 1, usedRescue: false, builtInIds: ["pozar"],
  });
  assert.ok(!afterWrong.includes("no-mistakes"));
  assert.match(scoreChecks(undefined, "150", 0)[0], /Vytočil\/a jsi správné číslo/);
  assert.match(scoreChecks(undefined, "150", 1)[0],
    /Nejdřív jsi vytočil\/a jiné číslo, pak správné \(150 nebo 112\)/);
  assert.match(scoreChecks("adult", "150", 2)[0], /Nejdřív jste vytočili jiné číslo/);
  const dialer = read("src/components/Dialer.tsx");
  assert.match(dialer, /setWrongNumberAttempts\(\(n\) => n \+ 1\)/);
  assert.match(dialer, /onCall\(dialed, wrongNumberAttempts\)/);
  const app = read("src/App.tsx");
  assert.match(app, /wrongNumberAttempts > 0 \? 1 : 0/);
  const score = read("src/components/ScoreScreen.tsx");
  assert.match(score, /wrongNumberAttempts === 0/);
});

test("QA P3: požár má vlastní popisek dovednosti, ne generický", () => {
  assert.equal(skillLabel("overil-dech-vedomi", undefined, "pozar"),
    "Řekl/a jsi, jestli je v domě ještě někdo.");
  assert.equal(skillLabel("overil-dech-vedomi", "adult", "pozar"),
    "Řekli jste, jestli je v domě ještě někdo.");
  assert.equal(skillLabel("overil-dech-vedomi", undefined, "bezvedomi"),
    "Zjistil/a jsi, jak je na tom člověk.");
  assert.equal(translateSk("Řekl/a jsi, jestli je v domě ještě někdo."),
    "Povedal/a si, či je v dome ešte niekto.");
});

test("QA P3: karta Režim vede za PIN, hero bez ořezu, landing v APK bez voleb", () => {
  const app = read("src/App.tsx");
  // Domov: onProfiles karty Režim míří do rodičovských profilů.
  const homeWiring = app.slice(app.indexOf("<HomeScreen"), app.indexOf("<HomeScreen") + 1600);
  assert.match(homeWiring, /onProfiles=\{\(\) => goParent\(\{ name: "profiles", mode: "parent" \}\)\}/);
  const home = read("src/components/HomeScreen.tsx");
  assert.ok(!home.includes("height: 88"), "hero nesmí mít inline ořez 88px");
  assert.match(home, /Změna je v úpravě profilu za PINem rodiče/);
  const css = read("src/styles.css");
  assert.match(css, /\.home-banner \{ width: min\(100%, 480px\)/);
  const landing = read("src/components/LandingScreen.tsx");
  assert.match(landing, /isAndroidShell\(\)/);
  assert.match(landing, /Právě používáš Android aplikaci/);
  // Volby web/PWA zůstávají pro web, jen se v APK nevykreslí.
  assert.match(landing, /inApk \? \(/);
  assert.match(landing, /Učit se přímo na webu/);
});

test("QA P3: školní režim učení vs školní správa v textech CZ+SK", () => {
  const intro = read("src/components/IntroScreen.tsx");
  assert.match(intro, /Režim učení „Školní“ v profilech existuje; školní správa tříd a žáků zatím neexistuje/);
  assert.ok(!intro.includes("Školní režim zatím neexistuje"));
  for (const page of ["prezentace/pro-rodice.html", "prezentace/index.html",
                      "prezentace/podminky.html"]) {
    const html = read(page);
    assert.match(html, /školní správ/, page);
    assert.ok(!html.includes("Školní režim zatím neexistuje"), page);
  }
  for (const page of ["prezentace/sk/pro-rodice.html", "prezentace/sk/index.html",
                      "prezentace/sk/podminky.html"]) {
    const html = read(page);
    assert.match(html, /školsk[áú] správ/, page);
    assert.ok(!html.includes("Školský režim zatiaľ neexistuje"), page);
  }
  assert.equal(
    translateSk("Režim učení „Školní“ v profilech existuje; školní správa tříd a žáků zatím neexistuje — bezplatná partnerská licence ji jen připravuje a opravňuje"),
    "Režim učenia „Školský“ v profiloch existuje; školská správa tried a žiakov zatiaľ neexistuje — bezplatná partnerská licencia ju len pripravuje a oprávňuje",
  );
});
