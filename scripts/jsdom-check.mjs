#!/usr/bin/env node
/**
 * jsdom kontrola nad skutečným buildem (1.14.0).
 *
 * Spustí se po `npm run build`: naservíruje `dist/` přes lokální HTTP
 * server, načte aplikaci do jsdom, prokliká landing → trénink →
 * tahák / profily / Více → nápověda → co je nového a ověří, že se
 * všechny obrazovky vykreslí a volba tří cest funguje.
 *
 * jsdom neumí skutečný layout — šířky, překryvy a vzhled na šířku
 * se ověřují jen staticky (tests/responsive.test.ts) a naživo
 * v reálném zařízení. Tohle ověřuje, že se aplikace vykreslí
 * a navigace funguje.
 *
 * Použití: npm run build && node scripts/jsdom-check.mjs
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, extname, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};

const server = createServer((req, res) => {
  const path = join(dist, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
  const file = existsSync(path) && !path.endsWith("/") ? path : join(dist, "index.html");
  try {
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404);
    res.end();
  }
});

await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
const port = server.address().port;
const base = `http://127.0.0.1:${port}/`;

let failures = 0;
function check(name, ok, extra = "") {
  console.log(`${ok ? "✔" : "✖"} ${name}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures += 1;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Text vykreslené aplikace — jen obsah #root, ne <script> v body.
 * (Inline bundle v body obsahuje tytéž řetězce jako texty aplikace,
 * takže `body.textContent` by všechny textové kontroly prošlo
 * naprázdno, i kdyby se aplikace vůbec nevykreslila.)
 */
function rootText(dom) {
  return dom.window.document.getElementById("root")?.textContent ?? "";
}

/** Čeká, až se v dokumentu objeví text, max. `timeout` ms. */
async function waitForText(dom, text, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (rootText(dom).includes(text)) return true;
    await sleep(100);
  }
  return false;
}

function clickButton(dom, label) {
  const buttons = [...dom.window.document.querySelectorAll("button")];
  const btn = buttons.find((b) => b.textContent.trim().includes(label));
  if (!btn) return false;
  btn.click();
  return true;
}

const jsErrors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (e) => jsErrors.push(String(e?.message ?? e)));

/**
 * jsdom (31) nevykonává `<script type="module">`, takže se sestavený
 * bundle vloží do stránky jako klasický inline skript. POZOR: modulový
 * skript v hlavičce je odložený (běží až po naparsování), klasický
 * nikoli — proto se inline skript vkládá až na konec <body>, jinak
 * by `document.getElementById("root")` v main.tsx vrátil null
 * (React error #299) a aplikace by se vůbec nespustila.
 * Bundle je jeden samostatný soubor bez statických importů (ověřeno:
 * žádný `import` ani `</script>` uvnitř); dynamický import workboxu
 * je až za kontrolou `"serviceWorker" in navigator`, kterou jsdom
 * nemá — nikdy se nespustí.
 */
function buildTestHtml() {
  const html = readFileSync(join(dist, "index.html"), "utf8");
  const jsFile = readdirSync(join(dist, "assets")).find(
    (f) => f.startsWith("index-") && f.endsWith(".js"),
  );
  const bundle = readFileSync(join(dist, "assets", jsFile), "utf8");
  return html
    .replace(/<script type="module"[^>]*><\/script>/, "")
    .replace("</body>", () => `<script>${bundle}</script></body>`);
}
const testHtml = buildTestHtml();

async function makeDom(presetChoice) {
  const dom = new JSDOM(testHtml, {
    url: base,
    resources: "usable",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      // jsdom neumí scrollIntoView (reálný prohlížeč ano) — CallScreen
      // ho volá po každé nové bublině; bez shim by hovor v jsdom spadl.
      window.Element.prototype.scrollIntoView = function () {};
      if (presetChoice) {
        window.localStorage.setItem("mz_entry_choice", presetChoice);
      }
    },
  });
  await waitForText(dom, "Malý záchranář", 15000);
  return dom;
}

try {
  // 1) První návštěva: landing s volbou tří cest.
  const dom = await makeDom(null);
  const doc = dom.window.document;
  check("landing se vykreslí", rootText(dom).includes("Jak chceš trénovat?"));
  check(
    "landing: volba tří cest",
    ["Učit se přímo na webu", "Nainstalovat jako aplikaci", "Stáhnout APK pro Android"].every((t) =>
      rootText(dom).includes(t),
    ),
  );
  check(
    "landing: zmínka Synthesis / Táta má právo",
    rootText(dom).includes("práce studia Synthesis"),
  );
  check(
    "landing: iOS poznámka",
    rootText(dom).includes("Aplikace pro iOS nebude"),
  );
  check("žádné tel: odkazy", doc.querySelectorAll('a[href^="tel:"]').length === 0);

  // 2) Volba „Učit se přímo na webu" → domov (trénink).
  check("klik na webovou cestu", clickButton(dom, "Učit se přímo na webu"));
  check("domov se vykreslí", await waitForText(dom, "Vyber, co se stalo:"));
  const scenButtons = doc.querySelectorAll("button.scen");
  check("10 situací na domově", scenButtons.length === 10, `nalezeno ${scenButtons.length}`);
  check(
    "volba se uložila (mz_entry_choice=web)",
    dom.window.localStorage.getItem("mz_entry_choice") === "web",
  );

  // 3) Spodní navigace: Můj tahák → Profily → Více → Trénink.
  check("nav: Můj tahák", clickButton(dom, "Můj tahák"));
  check("tahák se vykreslí", await waitForText(dom, "Můj tahák — co říct dispečerovi"));
  check("nav: Profily", clickButton(dom, "Profily"));
  check("profily se vykreslí", await waitForText(dom, "Profily dětí"));
  check("nav: Více", clickButton(dom, "Více"));
  check("Více se vykreslí", await waitForText(dom, "Nastavení pro rodiče"));
  check(
    "Více: verze 1.14.0 v patičce",
    rootText(dom).includes("verze 1.14.0"),
  );
  check(
    "Více: patička Synthesis / Táta má právo",
    rootText(dom).includes("Práce studia Synthesis"),
  );
  check("nav: Trénink", clickButton(dom, "Trénink"));
  check("návrat na domov", await waitForText(dom, "Vyber, co se stalo:"));

  // 4) Z Více do nápovědy a do „Co je nového".
  check("nav: Více (znovu)", clickButton(dom, "Více"));
  await waitForText(dom, "Nastavení pro rodiče");
  check("klik Nápověda", clickButton(dom, "Nápověda"));
  check("nápověda se vykreslí", await waitForText(dom, "O aplikaci"));
  check(
    "nápověda: kapitola O aplikaci + Synthesis",
    rootText(dom).includes("práce studia Synthesis"),
  );
  check("klik Co je nového", clickButton(dom, "Co je nového"));
  check("changelog se vykreslí", await waitForText(dom, "1.14.0"));

  // 5) Číselník: vybrat první situaci (Požár, 150) → bezpečnostní krok
  // → vytočit 150 → hovor s Hasičem Tomem.
  check("nav: Trénink (znovu)", clickButton(dom, "Trénink"));
  await waitForText(dom, "Vyber, co se stalo:");
  const firstScen = doc.querySelector("button.scen");
  check("karta situace existuje", firstScen !== null);
  firstScen?.click();
  check("číselník se vykreslí", await waitForText(dom, "Vytoč číslo"));
  // Požár má bezpečnostní krok „Nejdřív bezpečí" — potvrdit ho.
  clickButton(dom, "Jsem v bezpečí, chci volat");
  await waitForText(dom, "Vytoč číslo");
  // Vytočit 150 (tlačítko Zavolat je do té doby disabled).
  // Mezi stisky je malá prodleva, aby React stihl překreslit displej.
  const pressKey = async (digit) => {
    const key = [...doc.querySelectorAll("button.key")].find(
      (b) => b.textContent.trim() === digit,
    );
    key?.click();
    await sleep(150);
  };
  await pressKey("1");
  await pressKey("5");
  await pressKey("0");
  check(
    "na displeji je 150",
    doc.querySelector(".phone-display")?.textContent?.includes("1 5 0") ?? false,
  );
  check("klik Zavolat (číselník)", clickButton(dom, "Zavolat"));
  check(
    "hovor se vykreslí (Hasič Tom, 150)",
    await waitForText(dom, "Hasič Tom", 15000),
  );
  check("klik Ukončit test → domov", clickButton(dom, "Ukončit test"));
  check("návrat domů po ukončení", await waitForText(dom, "Vyber, co se stalo:"));

  // 6) Uložená volba „web" → při další návštěvě rovnou trénink.
  const dom2 = await makeDom("web");
  check(
    "uložená volba web otevře trénink rovnou",
    rootText(dom2).includes("Vyber, co se stalo:"),
  );

  // 7) PWA návod: z landingu přes volbu PWA.
  const dom3 = await makeDom(null);
  check("klik na PWA cestu", clickButton(dom3, "Nainstalovat jako aplikaci"));
  check("PWA návod se vykreslí", await waitForText(dom3, "Nainstalovat jako aplikaci"));
  check(
    "PWA návod: iOS poznámka",
    rootText(dom3).includes("Aplikace pro iOS nebude"),
  );

  check("žádné JS chyby při běhu", jsErrors.length === 0, jsErrors.slice(0, 3).join(" | "));
} catch (err) {
  console.error(`\n✖ jsdom-check spadl: ${err}`);
  failures += 1;
} finally {
  server.close();
}

if (failures > 0) {
  console.error(`\n✖ jsdom-check: ${failures} kontrol selhalo`);
  process.exit(1);
}
console.log("\n✔ jsdom-check: všechny kontroly prošly");
