#!/usr/bin/env node
// Vizuální matice Bezpečně se Samem. Vyžaduje Playwright (není v dependencies aplikace):
//   npm i -D playwright && npx playwright install chromium
// Použití: BASE_URL=http://127.0.0.1:4173/app/ node visual-matrix/run.mjs [--smoke] [--update-baseline]
// Produkci nikdy nemění; BASE_URL má mířit na lokální preview.
import { readFileSync, mkdirSync, writeFileSync, existsSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const matrix = JSON.parse(readFileSync(join(here, "matrix.json"), "utf8"));
const smoke = process.argv.includes("--smoke");
const updateBaseline = process.argv.includes("--update-baseline");
const baseUrl = process.env.BASE_URL || "http://127.0.0.1:4173/app/";
let chromium;
try { ({ chromium } = await import("playwright")); }
catch { console.error("Chybí Playwright: npm i -D playwright && npx playwright install chromium"); process.exit(2); }
const viewports = smoke ? matrix.viewports.filter(v => ["mobil-portrait","tablet-portrait","desktop"].includes(v.id)) : matrix.viewports;
const languages = smoke ? ["cs"] : matrix.languages;
const themes = smoke ? matrix.themes.filter(t => ["svetly","oled"].includes(t.id)) : matrix.themes;
const textSizes = smoke ? ["normal"] : matrix.textSizes;
const imageSources = smoke ? ["generated"] : matrix.imageSources;
const outDir = join(here, "results", new Date().toISOString().replace(/[:.]/g, "-"));
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const report = [];
let index = 0;
for (const vp of viewports) for (const lang of languages) for (const theme of themes)
for (const textSize of textSizes) for (const imageSource of imageSources) {
  const uiScale = matrix.uiScales[index++ % matrix.uiScales.length];
  const ctx = await browser.newContext({ viewport: vp, isMobile: vp.isMobile, hasTouch: vp.isMobile, locale: lang === "sk" ? "sk-SK" : "cs-CZ", reducedMotion: "reduce" });
  await ctx.addInitScript(({ lang, theme, textSize, uiScale, imageSource }) => {
    localStorage.setItem("mz_settings", JSON.stringify({ language: lang, activityImageSource: imageSource, christmasTheme: false }));
    localStorage.setItem("mz_profiles", JSON.stringify({ profiles: [{ id: "visual-test", name: "Test", theme: { mode: theme.mode, colorScheme: theme.colorScheme, uiScale, custom: null, textSize, autoThematic: false } }], activeId: "visual-test" }));
  }, { lang, theme, textSize, uiScale, imageSource });
  const page = await ctx.newPage();
  // ARASAAC: v testu blokovat síť ven, ověřit fallback; povolit jen BASE_URL.
  await page.route("**/*", route => route.request().url().startsWith(baseUrl) ? route.continue() : route.abort());
  for (const screen of matrix.screens) {
    await page.goto(baseUrl, { waitUntil: "networkidle" }).catch(() => page.goto(baseUrl));
    const beta = page.getByRole("button", { name: /Rozumím|Rozumiem/ });
    if (await beta.count()) await beta.first().click().catch(() => {});
    let navError = null;
    for (const label of screen.clicks) {
      try { await page.getByText(label, { exact: false }).first().click({ timeout: 3000 }); await page.waitForTimeout(250); }
      catch (e) { navError = `klik „${label}“: ${e.message.split("\n")[0]}`; break; }
    }
    const name = `${screen.id}__${vp.id}__${lang}__${theme.id}__${textSize}__ui${uiScale}__${imageSource}.png`;
    const file = join(outDir, name);
    await page.screenshot({ path: file, fullPage: false });
    const checks = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > innerWidth + 1;
      const smallTargets = [...document.querySelectorAll("button,a,input,select,[role=button]")]
        .filter(el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && (r.height < 44 || r.width < 44); })
        .slice(0, 20).map(el => ({ text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 60),
          w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }));
      const rgb = c => c.match(/\d+(\.\d+)?/g)?.slice(0, 3).map(Number) || [0,0,0];
      const lum = ([r,g,b]) => [r,g,b].map(v => { v/=255; return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4; })
        .reduce((a,v,i)=>a+v*[0.2126,0.7152,0.0722][i],0);
      const lowContrast = [...document.querySelectorAll("p,span,button,a,h1,h2,h3,li,label")]
        .filter(el => el.textContent.trim() && el.getBoundingClientRect().height > 0)
        .map(el => { const s=getComputedStyle(el); let bg=s.backgroundColor, n=el;
          while ((bg==="rgba(0, 0, 0, 0)"||bg==="transparent") && n.parentElement){n=n.parentElement;bg=getComputedStyle(n).backgroundColor;}
          const l1=lum(rgb(s.color)),l2=lum(rgb(bg)); const ratio=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
          return { text: el.textContent.trim().slice(0,60), ratio: Math.round(ratio*100)/100, fontPx: parseFloat(s.fontSize) }; })
        .filter(x => x.ratio < (x.fontPx >= 24 ? 3 : 4.5)).slice(0,20);
      return { overflow, smallTargets, lowContrast, title: document.title };
    });
    const baseline = join(here, "baseline", name);
    let diff = existsSync(baseline) ? "baseline-exists-compare-externally" : "no-baseline";
    if (updateBaseline) { copyFileSync(file, baseline); diff = "baseline-updated"; }
    report.push({ screen: screen.id, viewport: vp.id, lang, theme: theme.id, textSize, uiScale, imageSource, file: name, navError, diff, ...checks,
      status: navError || checks.overflow || checks.lowContrast.length ? "FAIL" : "PASS" });
  }
  await ctx.close();
}
await browser.close();
writeFileSync(join(outDir, "report.json"), JSON.stringify({ baseUrl, smoke, generatedAt: new Date().toISOString(), report }, null, 2));
const fails = report.filter(r => r.status === "FAIL").length;
console.log(`Hotovo: ${report.length} snímků, FAIL ${fails}, výstup ${outDir}`);
process.exit(fails ? 1 : 0);
