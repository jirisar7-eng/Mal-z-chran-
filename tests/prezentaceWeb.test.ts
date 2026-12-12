import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Regrese prezentačního webu z auditu 1.18.17 (VIEW-031/103,
// seek písniček, WEB-CZ-059/WEB-SK-059, WEB-SK-747).
// Prezentace žije v PWA stromu (prezentace/) i jako sourozenec
// maly-zachranar-prezentace; obě kopie musí být shodné.
const root = process.cwd();
const inTree = join(root, "prezentace");
const sibling = join(root, "..", "maly-zachranar-prezentace");
const prez = existsSync(inTree) ? inTree : sibling;
const read = (rel: string) => readFileSync(join(prez, rel), "utf8");

test("prezentace: cookies lišta nepřekrývá CTA (VIEW-031/103)", () => {
  if (!existsSync(prez)) return;
  const css = read("styles.css");
  // Kompaktní web (12. 12. 2026): hlavní CTA a tlačítka lišty
  // 44 px, lišta na desktopu nižší.
  assert.ok(css.includes(".cta-row .btn { min-height: 44px; }"));
  assert.ok(css.includes(".cookie-banner-actions .btn { flex: 1; min-height: 44px; }"));
  assert.ok(css.includes(".cookie-banner { display: flex;"));
  // Odsazení obsahu pod lištou, aby šlo vše doscrollovat nad ni.
  const js = read("script.js");
  assert.ok(js.includes("reserveSpace"), "chybí odsazení obsahu pod lištou");
  assert.ok(js.includes("document.body.style.paddingBottom"));
  assert.ok(js.includes("closeBanner"), "zavření lišty musí odsazení zrušit");
  // CTA je v hero před ilustrací, tedy nad lištou i na mobilu.
  for (const rel of ["index.html", "sk/index.html"]) {
    const html = read(rel);
    const cta = html.indexOf('class="cta-row"');
    const img = html.indexOf('class="hero-img"');
    assert.ok(cta !== -1 && img !== -1 && cta < img, `${rel}: CTA není před ilustrací`);
  }
});

test("prezentace: kompaktní měřítko webu (12. 12. 2026)", () => {
  if (!existsSync(prez)) return;
  const css = read("styles.css");
  // Běžné webové měřítko pro rodiče: text 15 px, nadpisy 16–22 px,
  // hero 26 px, ovládací prvky min. 44 px, žádné 48/56px dlaždice.
  assert.ok(css.includes("--font-base: 15px;"));
  assert.ok(css.includes("h1 { font-size: 22px;"));
  assert.ok(css.includes("h2 { font-size: 19px;"));
  assert.ok(css.includes(".hero h1 { font-size: 26px; }"));
  assert.ok(!css.includes("48px"), "zůstal 48px prvek");
  assert.ok(!css.includes("56px"), "zůstal 56px prvek");
  for (const sel of [
    ".btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px;",
    ".mainnav a { display: flex; align-items: center; min-height: 44px;",
    ".account-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px;",
    ".lang-switch a { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px;",
    ".song-lyrics summary { font-weight: 700; cursor: pointer; min-height: 44px;",
  ]) {
    assert.ok(css.includes(sel), `chybí 44px cíl: ${sel.slice(0, 40)}`);
  }
  // Vánoční vzhled zůstává, jen kompaktnější.
  assert.ok(css.includes("body.christmas::before"));
  assert.ok(css.includes("sam-mascot-christmas.svg"));
  // Registrace z hlavičky na všech 38 stránkách CZ+SK.
  for (const rel of ["index.html", "sk/index.html", "podpora.html", "sk/podpora.html"]) {
    assert.ok(read(rel).includes('href="/app/?ucet=1"'), `${rel}: chybí /app/?ucet=1`);
  }
});

test("prezentace: seek písniček — širší přehrávač CZ+SK", () => {
  if (!existsSync(prez)) return;
  const css = read("styles.css");
  assert.ok(css.includes(".card audio { width: 100%;"));
  assert.ok(
    css.includes(".cards3.song-cards { grid-template-columns: repeat(2, 1fr); }"),
    "písničky nesmí být ve 3 sloupcích (přehrávač 181 px, seek nešel)",
  );
  for (const rel of ["pisnicky.html", "sk/pisnicky.html"]) {
    const html = read(rel);
    assert.equal(html.split("song-cards").length - 1, 2, `${rel}: song-cards 2×`);
    assert.ok(!html.includes('class="wrap narrow"'), `${rel}: úzký obal zužuje přehrávač`);
    assert.equal(html.split("<audio ").length - 1, 11, `${rel}: 11 přehrávačů`);
  }
});

test("prezentace: jazyková preference nepřepíše explicitní URL (WEB-CZ-059/WEB-SK-059)", () => {
  if (!existsSync(prez)) return;
  const js = read("script.js");
  assert.ok(js.includes("isHome"), "preference se smí uplatnit jen na úvodní stránce");
  assert.ok(
    js.includes('localStorage.setItem("mz-lang", current)'),
    "explicitní URL má aktualizovat uloženou preferenci",
  );
});

test("prezentace: SK tisková PDF jsou označená jako česká (WEB-SK-747)", () => {
  if (!existsSync(prez)) return;
  for (const rel of ["sk/tisk.html", "sk/pro-rodice.html", "sk/stahnout.html"]) {
    const html = read(rel);
    assert.equal(
      html.split(">Stiahnuť PDF (v češtine)</a>").length - 1,
      10,
      `${rel}: všech 10 PDF označených jako česká`,
    );
    assert.ok(!html.includes(">Stiahnuť PDF</a>"), `${rel}: neoznačené české PDF`);
  }
});

test("prezentace: obě kopie webu jsou shodné", () => {
  if (!existsSync(inTree) || !existsSync(sibling)) return;
  for (const rel of [
    "styles.css",
    "script.js",
    "index.html",
    "sk/index.html",
    "pisnicky.html",
    "sk/pisnicky.html",
    "sk/tisk.html",
    "sk/pro-rodice.html",
    "sk/stahnout.html",
  ]) {
    assert.equal(
      readFileSync(join(inTree, rel), "utf8"),
      readFileSync(join(sibling, rel), "utf8"),
      `${rel}: kopie se liší`,
    );
  }
});
