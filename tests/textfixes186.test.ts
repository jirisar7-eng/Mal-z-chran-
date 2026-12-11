import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkApkAvailable } from "../src/lib/updateManager";

/**
 * Opravy textových chyb 1.18.6 (třetí průchod auditu) — statické
 * ověření proti kódu + jednotkové testy nového helperu pro
 * dostupnost APK. Běží přes `npm test` (run-tests.mjs).
 *
 * Chování v prohlížeči nad skutečným buildem ověřuje
 * `scripts/jsdom-apk-download.mjs` (tlačítko Stáhnout APK je
 * vidět, věty o dostupnosti odpovídají stavu souboru na webu).
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) =>
  existsSync(join(c, "src", "data", "changelog.ts")),
);
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

function allSrcFiles(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(join(root as string, dir), {
    withFileTypes: true,
  })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) allSrcFiles(p, out);
    else if (/\.(ts|tsx|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

test("textfix 1.18.6 (1): §1.4 odkazuje na oddíl 5, ne na oddíl 4", () => {
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(
    terms.includes("(viz oddíl 5)"),
    "TermsScreen: §1.4 nemá (viz oddíl 5)",
  );
  assert.ok(
    !terms.includes("(viz oddíl 4)"),
    "TermsScreen: zůstal (viz oddíl 4)",
  );
  assert.ok(
    terms.includes("křížové odkazy („viz oddíl 5\") platí dál."),
    "TermsScreen: hlavičkový komentář pořád odkazuje na oddíl 4",
  );
  // Prezenční web: stejná oprava v podminky.html (sourozenec stromu).
  const prezentace = join(
    root as string,
    "..",
    "maly-zachranar-prezentace",
    "podminky.html",
  );
  if (!existsSync(prezentace)) return;
  const html = readFileSync(prezentace, "utf8");
  assert.ok(html.includes("(viz oddíl 5)"), "podminky.html: §1.4 nemá (viz oddíl 5)");
  assert.ok(!html.includes("(viz oddíl 4)"), "podminky.html: zůstal (viz oddíl 4)");
});

test("textfix 1.18.6 (2): §7.2 se renderuje jako „škody vzniklé\"", () => {
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(
    terms.includes(
      "<strong>nenese odpovědnost za škody</strong>{\" \"}",
    ),
    "TermsScreen: §7.2 nemá {\" \"} za </strong>",
  );
  assert.ok(!terms.includes("škodyvzniklé"), "TermsScreen: „škodyvzniklé\" pořád v kódu");
  // Stejný vzor (</strong> na konci řádku + text na dalším) už nikde
  // jinde v souboru neslepuje slova: jediný další výskyt končí čárkou.
  const glued = terms
    .split("\n")
    .filter((line, i, arr) => {
      if (!line.trimEnd().endsWith("</strong>")) return false;
      const next = (arr[i + 1] ?? "").trim();
      return next !== "" && !next.startsWith(",") && !next.startsWith(".");
    });
  assert.deepEqual(glued, [], `TermsScreen: další slepené </strong>: ${glued.join(" | ")}`);
});

test("textfix 1.18.6 (3): poznámka pod tabulkou modelů je jen v §8.8", () => {
  const table = read("src/components/AiProviderTable.tsx");
  assert.ok(
    !table.includes("Některé modely můžou číst data z hovoru"),
    "AiProviderTable: poznámka pod tabulkou pořád duplikuje §8.8",
  );
  assert.ok(
    !table.includes("NO_FREE_TIER_NOTE"),
    "AiProviderTable: zůstal nepoužitý import NO_FREE_TIER_NOTE",
  );
  // Právní text §8.8 v Podmínkách zůstal beze změny znění.
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(terms.includes("8.8. <strong>Některé modely můžou číst data z hovoru</strong>"), "TermsScreen: §8.8 chybí");
  assert.ok(
    terms.includes("Tam, kde trénování není ověřené,"),
    "TermsScreen: §8.8 má jiné znění než čekáno",
  );
  assert.ok(
    terms.includes("Aplikace\n        je nikdy neoznačuje za zdarma."),
    "TermsScreen: §8.8 přišel o větu o free tieru",
  );
  // Nápověda ani nastavení AI duplicitu neopakují.
  for (const f of [
    "src/components/help/HelpAi.tsx",
    "src/components/settings/ai/SettingsAiProvider.tsx",
  ]) {
    const src = read(f);
    assert.ok(
      !src.includes("Některé modely můžou číst data z hovoru"),
      `${f}: duplicita poznámky pod tabulkou pořád je`,
    );
    assert.ok(
      !src.includes("berte to, jako by trénovat mohl"),
      `${f}: duplicita věty o neověřeném trénování pořád je`,
    );
  }
  const help = read("src/components/help/HelpAi.tsx");
  assert.ok(!help.includes("NO_FREE_TIER_NOTE"), "HelpAi: zůstal NO_FREE_TIER_NOTE");
  assert.ok(
    help.includes("Stejná tabulka je i v nastavení AI a v podmínkách užití."),
    "HelpAi: úvod k tabulce zmizel celý",
  );
});

test("textfix 1.18.6 (4): vlastní endpoint je „— zadává rodič\"", () => {
  const table = read("src/components/AiProviderTable.tsx");
  assert.ok(
    table.includes('{" "}\n                    <span className="hint-text">zadává rodič</span>'),
    "AiProviderTable: mezi „—\" a „zadává rodič\" chybí mezera",
  );
  assert.ok(!table.includes("—zadává rodič"), "AiProviderTable: „—zadává rodič\" pořád v kódu");
});

test("textfix 1.18.6 (5): věta o ukládání motivu je na stránce Vzhled právě jednou", () => {
  const appearance = read("src/components/settings/SettingsAppearance.tsx");
  const panel = read("src/components/ThemeSettings.tsx");
  const sentence = "Motiv a velikost textu se ukládají pro toto dítě.";
  const count =
    appearance.split(sentence).length - 1 + panel.split(sentence).length - 1;
  assert.equal(count, 1, `Vzhled: věta je na stránce ${count}×, má být 1×`);
  assert.ok(
    appearance.includes(sentence),
    "SettingsAppearance: věta zmizela ze stránky",
  );
  assert.ok(
    appearance.includes('import ThemeSettingsPanel from "../ThemeSettings"'),
    "SettingsAppearance: panel motivu se přestal renderovat",
  );
  assert.ok(
    panel.includes("Rozložení a chování aplikace zůstává v obou režimech stejné."),
    "ThemeSettings: druhá věta odstavce zmizela s tou duplicitní",
  );
});

test("textfix 1.18.6 (6): odznak za 3 tréninky oslovuje dítě „Zvládl/a jsi\"", () => {
  const badges = read("src/lib/badges.ts");
  assert.ok(
    badges.includes('title: "Zvládl/a jsi 3 tréninky",'),
    "badges.ts: titul odznaku není „Zvládl/a jsi 3 tréninky\"",
  );
  const hits = allSrcFiles("src").filter((f) =>
    read(f).includes("Zvládl jsem 3 tréninky"),
  );
  assert.deepEqual(hits, [], `„Zvládl jsem 3 tréninky\" pořád v: ${hits.join(", ")}`);
});

test("textfix 1.18.6 (7): popisek tlačítka Stáhnout APK je vidět", () => {
  const css = read("src/styles.css");
  // Příčina: .help a (0,1,1) přebylo .btn (0,1,0) a obarvilo text
  // odkazu na --blue-dark — stejnou barvu, jakou má pozadí .btn.blue.
  assert.ok(
    css.includes(".help a:not(.btn)"),
    "styles.css: .help a pořád sahá i na tlačítka",
  );
  assert.ok(
    !/\.help a \{/.test(css),
    "styles.css: zůstal původní .help a { color: ... }",
  );
  assert.ok(
    css.includes(".btn.blue { background: var(--blue-dark); color: var(--surface); }"),
    "styles.css: .btn.blue nemá výslovnou barvu textu",
  );
  assert.ok(css.includes("text-align: center;"), "styles.css: .btn nemá text-align: center");
  assert.ok(css.includes("text-decoration: none;"), "styles.css: .btn nemá text-decoration: none");
  const apk = read("src/components/DownloadApkScreen.tsx");
  assert.ok(
    apk.includes('className="btn blue"'),
    "DownloadApkScreen: tlačítko není .btn.blue",
  );
  assert.ok(
    apk.includes("⬇️ Stáhnout APK (verze {APK_VERSION})"),
    "DownloadApkScreen: popisek tlačítka zmizel",
  );
});

test("textfix 1.18.6 (8a): checkApkAvailable — HEAD, ok / 404 / chyba sítě", async () => {
  const seen: { url: string; init: unknown }[] = [];
  const okFetch = (async (url: string, init?: unknown) => {
    seen.push({ url, init });
    return { ok: true };
  }) as unknown as typeof fetch;
  assert.equal(
    await checkApkAvailable(okFetch, "/maly-zachranar-1.18.6.apk"),
    true,
    "HEAD 200 má být dostupné",
  );
  assert.equal(seen[0].url, "/maly-zachranar-1.18.6.apk", "kontroluje se relativní adresa APK");
  assert.equal(
    (seen[0].init as { method?: string }).method,
    "HEAD",
    "kontrola stahuje jen hlavičky, ne 10MB soubor",
  );
  assert.equal(
    (seen[0].init as { cache?: string }).cache,
    "no-store",
    "kontrola nesmí číst cache",
  );
  const notFoundFetch = (async () => ({ ok: false })) as unknown as typeof fetch;
  assert.equal(
    await checkApkAvailable(notFoundFetch, "/maly-zachranar-1.18.6.apk"),
    false,
    "HEAD 404 má být nedostupné",
  );
  const throwingFetch = (async () => {
    throw new Error("síť nedostupná");
  }) as unknown as typeof fetch;
  assert.equal(
    await checkApkAvailable(throwingFetch, "/maly-zachranar-1.18.6.apk"),
    false,
    "chyba sítě má být nedostupné, ne pád",
  );
});

test("textfix 1.18.6 (8b): stránka APK renderuje větu podle skutečné dostupnosti", () => {
  const apk = read("src/components/DownloadApkScreen.tsx");
  assert.ok(
    apk.includes("checkApkAvailable(fetch, `/maly-zachranar-${APK_VERSION}.apk`)"),
    "DownloadApkScreen: dostupnost se nekontroluje fetchem",
  );
  assert.ok(
    apk.includes('"soubor APK je k dispozici ke stažení."'),
    "DownloadApkScreen: chybí věta pro dostupný soubor",
  );
  assert.ok(
    apk.includes('"soubor APK se objeví po nasazení této verze na web."'),
    "DownloadApkScreen: chybí věta pro soubor po nasazení",
  );
  assert.ok(
    apk.includes('"zjišťuji, jestli je soubor APK už na webu…"'),
    "DownloadApkScreen: chybí věta pro stav zjišťování",
  );
  assert.ok(
    apk.includes("Až bude soubor na webu, stáhněte ho tlačítkem nahoře."),
    "DownloadApkScreen: krok 1 návodu není podmíněný",
  );
  assert.ok(
    !apk.includes("Stažení bude fungovat po nasazení této verze na web"),
    "DownloadApkScreen: stará rozporná věta o stažení pořád je",
  );
  assert.ok(
    !apk.includes("APK\n        této verze je postavená, soubor se objeví"),
    "DownloadApkScreen: stará rozporná věta o postavené APK pořád je",
  );
  // Tlačítko je jen ve větvi pro dostupný soubor.
  const btnIdx = apk.indexOf('className="btn blue"');
  const availIdx = apk.indexOf("{apkAvailable ? (");
  const falseIdx = apk.indexOf("apkAvailable === false");
  assert.ok(
    availIdx >= 0 && btnIdx > availIdx && btnIdx < falseIdx,
    "DownloadApkScreen: tlačítko není jen ve větvi pro dostupný soubor",
  );
  // Původ APK se neměnil (SHA doplňuje koordinátor po rebuildu).
  assert.ok(apk.includes('APK_VERSION = "1.18.6"'), "DownloadApkScreen: APK_VERSION se změnila");
  assert.ok(apk.includes("versionCode: 22"), "DownloadApkScreen: versionCode se změnil");
});

test("textfix 1.18.6 (9): odznaky zvýrazňují v menu Trénink, ne Profily", () => {
  const app = read("src/App.tsx");
  const navStart = app.indexOf("const navTab: NavTab =");
  assert.ok(navStart >= 0, "App: chybí navTab");
  const navBlock = app.slice(navStart, app.indexOf(";", app.indexOf(": \"training\";", navStart)));
  assert.match(
    navBlock,
    /screen\.name === "badges"[\s\S]{0,40}\? "training"/,
    "App: navTab nemá výslovnou větev badges → training",
  );
  assert.ok(
    !navBlock.includes('screen.name === "badges" ||'),
    "App: odznaky jsou v navTab ve větvi s || (Profily/Více)",
  );
});

test("textfix 1.18.6 (10): „VPS\" není v src/ ani v jednom stromě", () => {
  const hits = allSrcFiles("src").filter((f) => read(f).includes("VPS"));
  assert.deepEqual(hits, [], `„VPS\" pořád v src/: ${hits.join(", ")}`);
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(!terms.includes("(viz oddíl 4)"), "TermsScreen: zůstal (viz oddíl 4)");
});
