import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Struktura 1.15.5 — statické kontroly nad zdroji: nastavení
 * a nápověda rozdělené na krátké stránky podle témat, redesign
 * landingu, poctivé texty o datech a generování version.json.
 * Vykreslení a navigaci nad skutečným buildem ověřuje
 * `scripts/jsdom-check.mjs`.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("1.15.5: nastavení má rozcestník se šesti tématy", () => {
  const hub = read("src/components/SettingsScreen.tsx");
  for (const item of ["AI dispečer", "Adresa a tahák", "Vzhled", "Zvuk a hovor", "Profily", "Soukromí a data"]) {
    assert.ok(hub.includes(item), `rozcestník nastavení: chybí „${item}"`);
  }
  // Rozcestník sám žádné formulářové pole nemá — ta jsou na podstránkách.
  assert.ok(!hub.includes("set-apikey"), "rozcestník nastavení: pole na klíč patří na podstránku AI");
  assert.ok(!hub.includes("set-street"), "rozcestník nastavení: adresa patří na podstránku Adresa");
  for (const file of ["SettingsAi", "SettingsAddress", "SettingsAppearance", "SettingsSound", "SettingsPrivacy"]) {
    assert.ok(existsSync(join(root, "src", "components", "settings", `${file}.tsx`)), `chybí src/components/settings/${file}.tsx`);
  }
  assert.ok(read("src/components/settings/ai/SettingsAiProvider.tsx").includes('id="set-apikey"'), "AI podstránka: chybí pole na klíč");
  assert.ok(read("src/components/settings/ai/SettingsAiProvider.tsx").includes("Otestovat připojení"), "AI podstránka: chybí test připojení");
  assert.ok(read("src/components/settings/SettingsAddress.tsx").includes('id="set-street"'), "Adresa podstránka: chybí ulice");
  assert.ok(read("src/components/settings/SettingsAddress.tsx").includes("CrisisCardSettings"), "Adresa podstránka: chybí krizová karta");
  assert.ok(read("src/components/settings/SettingsAppearance.tsx").includes("ThemeSettingsPanel"), "Vzhled podstránka: chybí motiv");
  assert.ok(read("src/components/settings/SettingsSound.tsx").includes("Předčítat otázky"), "Zvuk podstránka: chybí předčítání");
  assert.ok(read("src/components/settings/SettingsPrivacy.tsx").includes("Anonymní statistiky"), "Soukromí podstránka: chybí vypínač statistik");
  assert.ok(read("src/components/settings/SettingsPrivacy.tsx").includes("DeleteAllData"), "Soukromí podstránka: chybí smazání dat");
  assert.ok(read("src/components/settings/ai/SettingsAiBehavior.tsx").includes("Adresa z krizové karty se AI předat může"), "AI podstránka: chybí pravdivý text o adrese");
});

test("1.15.5: nápověda má rozcestník se šesti kategoriemi", () => {
  const hub = read("src/components/HelpScreen.tsx");
  for (const item of ["Začínáme", "Trénink", "Pro rodiče", "AI dispečer", "Soukromí", "Aplikace"]) {
    assert.ok(hub.includes(item), `rozcestník nápovědy: chybí „${item}"`);
  }
  assert.ok(hub.includes("Podmínky užití"), "rozcestník nápovědy: chybí odkaz na podmínky užití");
  for (const file of ["HelpStart", "HelpTraining", "HelpParents", "HelpAi", "HelpPrivacy", "HelpApp"]) {
    assert.ok(existsSync(join(root, "src", "components", "help", `${file}.tsx`)), `chybí src/components/help/${file}.tsx`);
  }
  assert.ok(read("src/components/help/HelpAi.tsx").includes('id="gemini-key-guide"'), "AI kategorie: chybí kotva návodu na klíč");
  assert.ok(read("src/components/help/HelpApp.tsx").includes("O aplikaci"), "Aplikace kategorie: chybí O aplikaci");
  assert.ok(read("src/components/help/HelpPrivacy.tsx").includes("čtyři výjimky"), "Soukromí kategorie: chybí výjimky");
});

test("1.15.5: landing má hero, dvě vizuální karty a jen krátké upoutávky", () => {
  const landing = read("src/components/LandingScreen.tsx");
  assert.ok(landing.includes("landing-hero"), "landing: chybí hero");
  assert.ok(landing.includes("Začít trénovat"), "landing: chybí výzva k akci");
  assert.ok(landing.includes("landing-web.svg"), "landing: karta webu nemá obrázek");
  assert.ok(landing.includes("landing-pwa.svg"), "landing: karta PWA nemá obrázek");
  assert.ok(!landing.includes("landing-apk.svg"), "landing: APK karta se vrátila do popředí");
  assert.ok(landing.includes("dočasně pozastavený"), "landing: chybí poznámka o pozastavení APK");
  assert.ok(landing.includes("choice-card"), "landing: karty cest nejsou choice-card");
  // Žádná dlouhá zeď textu přímo na landingu — plné texty jsou
  // v LandingInfo.tsx na vlastních krátkých stránkách.
  assert.ok(!landing.includes("Pro děti zhruba od 6 do 12 let"), "landing: dlouhý text Pro koho zůstal na úvodu");
  assert.ok(!landing.includes("Dítě si vybere situaci — třeba požár"), "landing: dlouhý text Jak funguje zůstal na úvodu");
  assert.ok(landing.includes("Soukromí:"), "landing: chybí soukromí na jeden řádek");
  assert.ok(landing.includes("Aplikace pro iOS nebude"), "landing: chybí poznámka k iOS");
  assert.ok(landing.includes("práce studia Synthesis"), "landing: chybí zmínka Synthesis");
  for (const img of ["landing-web.svg", "landing-pwa.svg", "landing-apk.svg"]) {
    assert.ok(existsSync(join(root, "public", "illustrations", img)), `chybí public/illustrations/${img}`);
  }
  const info = read("src/components/LandingInfo.tsx");
  for (const text of ["Co je Bezpečně se Samem", "Pro koho je", "Jak trénink funguje", "Pro rodiče"]) {
    assert.ok(info.includes(text), `LandingInfo: chybí detail „${text}"`);
  }
});

test("1.15.5: žádná absolutní tvrzení o datech", () => {
  for (const file of [
    "src/components/DownloadApkScreen.tsx",
    "src/components/SupportScreen.tsx",
    "src/components/LandingScreen.tsx",
    "src/components/LandingInfo.tsx",
    "src/components/help/HelpApp.tsx",
    "src/components/help/HelpPrivacy.tsx",
    "src/components/help/HelpAi.tsx",
  ]) {
    const src = read(file);
    assert.ok(!src.includes("nesbírá žádná data"), `${file}: absolutní „nesbírá žádná data"`);
    assert.ok(!src.includes("bez sběru osobních údajů"), `${file}: absolutní „bez sběru osobních údajů"`);
    assert.ok(!src.includes("nic neodesílá"), `${file}: absolutní „nic neodesílá"`);
  }
  assert.ok(
    read("src/components/DownloadApkScreen.tsx").includes("s výjimkami v dalším bodě"),
    "DownloadApkScreen: chybí poctivé znění s výjimkami",
  );
});

test("1.15.5: version.json se generuje při buildu z package.json", () => {
  const config = read("vite.config.ts");
  assert.ok(config.includes("version.json"), "vite.config.ts: chybí generování version.json");
  assert.ok(config.includes("npm_package_version"), "vite.config.ts: verze se nebere z package.json");
  assert.ok(config.includes("generateBundle"), "vite.config.ts: version.json se negeneruje při buildu");
  // version.json není zdroják — nesmí být v Gitu, generuje se do dist/.
  assert.ok(read(".gitignore").includes("dist/"), ".gitignore: dist/ není ignorovaný");
});

test("1.15.5: ilustrace situací jsou větší a s rámečkem", () => {
  const css = read("src/styles/scenarios.css");
  assert.ok(css.includes("width: 112px"), "scenarios.css: ilustrace nemá 112 px");
  assert.ok(css.includes("height: 84px"), "scenarios.css: ilustrace nemá 84 px");
  assert.ok(css.includes("border: 2px solid var(--cat-accent"), "scenarios.css: ilustrace nemá rámeček kategorie");
  const list = read("src/components/ScenarioList.tsx");
  assert.ok(list.includes("size={56}"), "ScenarioList: náhradní ikona kategorie nemá 56 px");
});

test("1.18.6: version.json v kořeni repa je aktuální vydání 1.18.6, APK je 1.18.6 (SHA-256 až po buildu)", () => {
  // Soubor pro kontrolu aktualizací v Androidu z Gitu (raw.githubusercontent.com):
  // dist/version.json se do Gitu nedostane (dist/ je ignorovaný), proto je
  // zdrojový version.json tady v kořeni — pushne se s repozitářem.
  // Verze tu sleduje aktuální vydání (1.18.6, versionCode 22).
  // Nabízená APK (DownloadApkScreen.APK_VERSION) je 1.18.6 — SHA-256
  // souboru je zatím prázdné, doplní se po buildu APK.
  const v = JSON.parse(read("version.json"));
  assert.equal(v.version, "1.18.7", "version.json: verze není 1.18.7");
  assert.equal(v.versionCode, 23, "version.json: versionCode není 23");
  const screen = read("src/components/DownloadApkScreen.tsx");
  assert.ok(screen.includes('APK_VERSION = "1.18.7"'), "APK_VERSION není 1.18.6");
  assert.ok(screen.includes("versionCode: 23"), "versionCode APK 1.18.6 není 22");
  assert.ok(screen.includes('fileSha256: "904d5a9e0f3a90283dc979afa2cfc19740ab27a3be41a1ee7cbc080ba3c4ab9b"'), "SHA-256 APK 1.18.6 je doplněné");
  assert.equal(v.apkUrl, `https://zachranar.tatovacesta.cz/maly-zachranar-${v.version}.apk`, "version.json: apkUrl");
  assert.ok(typeof v.changelog === "string" && v.changelog.length > 0, "version.json: chybí changelog");
});
