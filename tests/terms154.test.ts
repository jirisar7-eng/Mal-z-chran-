import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_VERSION, APP_VERSION_LABEL } from "../src/data/changelog";

/**
 * Podmínky užití v aplikaci + verze 1.15.5 (statické kontroly nad zdroji).
 * Vykreslení (obrazovka se otevře z nápovědy i z patičky menu Více)
 * ověřuje scripts/jsdom-check.mjs nad skutečným buildem.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("verze je 1.18.6 beta všude, kde se ukazuje", () => {
  assert.equal(APP_VERSION, "1.18.8");
  assert.equal(APP_VERSION_LABEL, "1.18.8 beta");
  assert.ok(read("package.json").includes('"version": "1.18.8"'));
  const changelog = read("src/data/changelog.ts");
  assert.ok(changelog.includes('version: "1.18.6 beta"'));
  assert.ok(changelog.includes('version: "1.18.5 beta"'), "historie 1.18.5 zůstává v changelogu");
  assert.ok(changelog.includes('version: "1.18.2 beta"'), "historie 1.18.2 zůstává v changelogu");
  assert.ok(read("CHANGELOG.md").includes("## 1.18.3 beta"));
  assert.ok(read("CHANGELOG.md").includes("## 1.18.2 beta"));
  assert.ok(changelog.includes('version: "1.17.0 beta"'), "historie 1.17.0 zůstává v changelogu");
});

test("podmínky užití v aplikaci obsahují klíčové body", () => {
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(terms.includes("Jiří Šár"), "poskytovatel");
  assert.ok(terms.includes("8.3"), "oddíl 8.3 o AI dispečerovi");
  assert.ok(
    terms.includes("Adresa dítěte z krizové karty může být službě předána"),
    "adresa k AI jen při zapnutém dispečerovi",
  );
  assert.ok(terms.includes("9.8"), "oddíl 9.8 o ukládání na server se souhlasem");
  assert.ok(terms.includes("Ukládání na server se souhlasem"), "9.8 nadpis");
  assert.ok(terms.includes("APP_VERSION_LABEL"), "verze podmínek");
  assert.ok(!terms.includes("tel:"), "žádné tel: odkazy");
});

test("podmínky jsou napojené z nápovědy, menu Více i patičky", () => {
  const app = read("src/App.tsx");
  assert.ok(app.includes('screen.name === "terms"'), "App routuje obrazovku terms");
  assert.ok(app.includes("TermsScreen"), "App importuje TermsScreen");
  assert.ok(app.includes('goParent({ name: "terms" })'), "odkazy vedou na terms (za PINem)");
  assert.ok(read("src/components/HelpScreen.tsx").includes("onTerms"), "nápověda má odkaz");
  assert.ok(read("src/components/MoreScreen.tsx").includes("Podmínky užití"), "menu Více má odkaz");
  assert.ok(read("src/types.ts").includes('{ name: "terms" }'), "Screen zná terms");
});

test("žádné absolutní tvrzení o datech v textech aplikace", () => {
  const forbidden = ["nic neodesílá", "žádná data, nic neodesílá", "bez jména a adresy"];
  const files = [
    "src/components/DownloadApkScreen.tsx",
    "src/components/LandingScreen.tsx",
    "src/components/HelpScreen.tsx",
    "src/components/SettingsScreen.tsx",
    "src/components/StatsScreen.tsx",
    "src/components/FeedbackScreen.tsx",
    "README.md",
  ];
  for (const file of files) {
    const text = read(file);
    for (const phrase of forbidden) {
      assert.ok(!text.includes(phrase), `${file} nesmí obsahovat „${phrase}"`);
    }
  }
});

test("APK_VERSION je 1.18.6 a původ APK je uvedený (SHA-256 až po buildu)", () => {
  const screen = read("src/components/DownloadApkScreen.tsx");
  assert.ok(screen.includes('APK_VERSION = "1.18.7"'));
  assert.ok(screen.includes("APK_PROVENANCE"), "původ APK je v kódu");
  assert.ok(screen.includes("5e9d6ffbef13341c63b192abe2d73e6cc0edbf2590d2634b5cf75a7e84104cef"), "SHA-256 certifikátu");
  assert.ok(screen.includes("versionCode: 23"), "versionCode");
  assert.ok(screen.includes('fileSha256: "904d5a9e0f3a90283dc979afa2cfc19740ab27a3be41a1ee7cbc080ba3c4ab9b"'), "SHA-256 APK 1.18.6 je doplněné");
  assert.ok(screen.includes("soubor APK se objeví po nasazení této verze na web."), "stránka APK nemá větu pro soubor po nasazení");
  assert.ok(screen.includes("soubor APK je k dispozici ke stažení."), "stránka APK nemá větu pro dostupný soubor");
});

test("přístupnost: aria-live v hovoru, fokus po změně obrazovky, reduced-motion", () => {
  const call = read("src/components/CallScreen.tsx");
  assert.ok(call.includes('aria-live="polite"'), "log hovoru má aria-live");
  const app = read("src/App.tsx");
  assert.ok(app.includes("mainRef"), "App přesouvá fokus po změně obrazovky");
  const css = read("src/styles.css");
  assert.ok(css.includes("prefers-reduced-motion"), "CSS respektuje redukci pohybu");
  assert.ok(css.includes(":focus-visible"), "viditelný fokus pro klávesnici");
});

test("nastavení AI říká pravdu o adrese a statistiky mají vypínač", () => {
  const ai = read("src/components/settings/ai/SettingsAiBehavior.tsx");
  assert.ok(
    ai.includes("Adresa z krizové karty se AI předat může, ale jen"),
    "text o soukromí v nastavení AI",
  );
  const privacy = read("src/components/settings/SettingsPrivacy.tsx");
  assert.ok(privacy.includes('aria-label="Anonymní statistiky"'), "přepínač statistik");
  assert.ok(privacy.includes("statsEnabled"), "statsEnabled se ukládá");
});
