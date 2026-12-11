#!/usr/bin/env node
/**
 * jsdom kontrola kvízu na adresu nad skutečným buildem (1.18.6).
 *
 * Audit živého webu 1.18.6 tvrdil, že po kliknutí na „Jdu na to!"
 * stránka 3× spadne do úplně prázdné bílé stránky bez možnosti
 * návratu. V aktuálním kódu se pád NEPOTVRDIL (oprava 1.8.0: hooky
 * nad early returny) — tenhle skript to dokazuje nad sestaveným
 * dist/: projde celý kvíz (úvod → 3 otázky → hodnocení → znovu)
 * a na každém kroku ověří, že je stránka vykreslená a že se
 * neobjevila žádná JS chyba.
 *
 * Navíc ověří tři drobnosti z auditu nad buildem:
 * - 2d: v nastavení (oddíl Aplikace) je vidět „Verze aplikace"
 *   s „1.18.6 beta",
 * - 2c: u klidného režimu stojí, že na hlas nemá vliv,
 * - 2b: prázdný stav vlastních situací končí tečkou.
 *
 * Použití: npm run build && node scripts/jsdom-address-quiz.mjs
 * (stejný vzor jako scripts/jsdom-check.mjs: bundle se vloží
 * jako klasický inline skript, protože jsdom 31 nevykonává
 * <script type="module">).
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, extname, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

if (!existsSync(join(dist, "index.html"))) {
  console.error("✖ dist/ neexistuje — nejdřív spusť `npm run build`.");
  process.exit(2);
}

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

function rootText(dom) {
  return dom.window.document.getElementById("root")?.textContent ?? "";
}

async function waitForText(dom, text, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (rootText(dom).includes(text)) return true;
    await sleep(100);
  }
  return false;
}

const jsErrors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (e) => jsErrors.push(String(e?.message ?? e)));

function buildTestHtml() {
  const html = readFileSync(join(dist, "index.html"), "utf8");
  const jsFile = readdirSync(join(dist, "assets")).find(
    (f) => f.startsWith("index-") && f.endsWith(".js"),
  );
  const bundle = readFileSync(join(dist, "assets", jsFile), "utf8");
  // Plain web má v bundle 1× `import.meta.env` (VITE_API_BASE) — klasický
  // <script> by na něm padl (SyntaxError), modulový <script> jsdom
  // nespustí vůbec. Nahradí se prázdným objektem: výsledek je stejný
  // jako v prohlížeči bez Vite (undefined → ""), v PWA je výskytů 0.
  const bundleSafe = bundle.replaceAll("import.meta.env", "({})");
  return html
    .replace(/<link rel="preconnect"[^>]*>/g, "")
    .replace(/<link[^>]*fonts\.googleapis\.com[^>]*>/g, "")
    .replace(/<script type="module"[^>]*><\/script>/, "")
    .replace("</body>", () => `<script>${bundleSafe}</script></body>`);
}
const testHtml = buildTestHtml();

async function makeDom() {
  const dom = new JSDOM(testHtml, {
    url: base,
    resources: "usable",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      window.Element.prototype.scrollIntoView = function () {};
      window.localStorage.setItem("mz_intro_acknowledged", "1.18.0");
      window.localStorage.setItem("mz_parent_pin", JSON.stringify({ salt: "jsdom-test-salt", hash: "6424fdb0850430102a8b4026f0b4d144909bc509cb2a0fc4c9d4765bc439c020" }));
      window.sessionStorage.setItem("mz_pin_unlocked", "1");
      window.localStorage.setItem("mz_entry_choice", "web");
      window.localStorage.setItem(
        "mz_settings",
        JSON.stringify({
          street: "Javorová",
          houseNumber: "12",
          city: "Pardubice",
          tts: true,
          ttsMigrated182: true,
          calmMode: true,
        }),
      );
    },
  });
  await waitForText(dom, "Ahoj! Já jsem Sam.", 15000);
  return dom;
}

async function clickButton(dom, label) {
  const buttons = [...dom.window.document.querySelectorAll("button")];
  const btn = buttons.find((b) => b.textContent.trim().includes(label));
  if (!btn) return false;
  btn.click();
  // React překreslí až po macrotasku — bez čekání by další hledání
  // tlačítka běželo ještě nad starou obrazovkou.
  await sleep(400);
  return true;
}

function clickExactOption(dom, text) {
  const btns = [...dom.window.document.querySelectorAll("button.opt")];
  const btn = btns.find((b) => b.textContent.trim() === text);
  if (!btn) return false;
  btn.click();
  return true;
}

const dom = await makeDom();
const doc = dom.window.document;
try {
  // --- Domov (1.18.6) → seznam situací ---
  check("domov se vykreslí", rootText(dom).includes("Ahoj! Já jsem Sam."));
  check("kvíz: vstup „Trénovat podle scénáře“", await clickButton(dom, "Trénovat podle scénáře"));
  check("kvíz: seznam situací se vykreslil", await waitForText(dom, "Vyber, co se stalo:"));
  // --- Kvíz: vstup ze seznamu situací ---
  check("kvíz: seznam situací má vstup „Nauč se svou adresu“", await clickButton(dom, "Nauč se svou adresu"));
  check("kvíz: úvod se vykreslil", await waitForText(dom, "Přečti si adresu pozorně"));
  check("kvíz: úvod není prázdná stránka", rootText(dom).trim().length > 0);

  // --- THE audit claim: po „Jdu na to!" nesmí být bílá stránka ---
  check("kvíz: kliknutí na „Jdu na to!“", await clickButton(dom, "Jdu na to!"));
  check("kvíz: po startu je první otázka, ne bílá stránka", await waitForText(dom, "Jak se jmenuje tvoje ulice?"));
  check("kvíz: stránka po startu není prázdná", rootText(dom).trim().length > 0);

  // --- Celý průběh: 3 správné odpovědi ---
  check("kvíz: odpověď na 1. otázku (ulice)", clickExactOption(dom, "Javorová"));
  await sleep(1600);
  check("kvíz: po 1. otázce je 2. otázka (číslo domu)", await waitForText(dom, "Jaké je číslo tvého domu?"));
  check("kvíz: odpověď na 2. otázku (číslo domu)", clickExactOption(dom, "12"));
  await sleep(1600);
  check("kvíz: po 2. otázce je 3. otázka (město)", await waitForText(dom, "Ve kterém městě bydlíš?"));
  check("kvíz: odpověď na 3. otázku (město)", clickExactOption(dom, "Pardubice"));
  await sleep(1600);
  check("kvíz: po poslední otázce je hodnocení, ne bílá stránka", await waitForText(dom, "Umíš to celou!"));
  check("kvíz: hodnocení není prázdné", rootText(dom).trim().length > 0);

  // --- Zkusit znovu: návrat na úvod a druhý start ---
  check("kvíz: kliknutí na „Zkusit znovu“", await clickButton(dom, "Zkusit znovu"));
  check("kvíz: po „Zkusit znovu“ je zase úvod", await waitForText(dom, "Přečti si adresu pozorně"));
  check("kvíz: druhý start funguje", await clickButton(dom, "Jdu na to!"));
  check("kvíz: druhý průchod ukazuje 1. otázku", await waitForText(dom, "Jak se jmenuje tvoje ulice?"));

  // --- Zpět na domov → Více → Nastavení: 2d + 2c ---
  check("kvíz: návrat tlačítkem „← Zpět“", await clickButton(dom, "← Zpět"));
  check("hovor: návrat na domov", await waitForText(dom, "Ahoj! Já jsem Sam."));

  // --- Tréninkový hovor (Požár): živá regrese pro 2f (bublina vs nadpis)
  // a bod 1 (nadpis hodnocení bez dvojité čárky). ---
  check("hovor: vstup „Trénovat podle scénáře“", await clickButton(dom, "Trénovat podle scénáře"));
  check("hovor: seznam situací se vykreslil", await waitForText(dom, "Vyber, co se stalo:"));
  const firstScen = doc.querySelector("button.scen");
  check("hovor: karta situace existuje", firstScen !== null);
  firstScen?.click();
  await sleep(400);
  check("hovor: číselník se vykreslí", await waitForText(dom, "Vytoč číslo"));
  // Požár má bezpečnostní krok „Nejdřív bezpečí" — potvrdit ho.
  await clickButton(dom, "Jsem v bezpečí, chci volat");
  await waitForText(dom, "Vytoč číslo");
  const pressKey = async (digit) => {
    const key = [...doc.querySelectorAll("button.key")].find((b) => b.textContent.trim() === digit);
    key?.click();
    await sleep(150);
  };
  await pressKey("1");
  await pressKey("5");
  await pressKey("0");
  check("hovor: na displeji je 150", doc.querySelector(".phone-display")?.textContent?.includes("1 5 0") ?? false);
  check("hovor: klik Zavolat (číselník)", await clickButton(dom, "Zavolat"));
  check("hovor: hovor se vykreslí (Hasič Tom, 150)", await waitForText(dom, "Hasič Tom", 15000));
  await sleep(1000);
  // 2f: v kroku 0 ukazuje bublina jen představení dispečera, otázka je
  // jen v nadpisu (q-title) — před opravou byla otázka v obojím.
  const q0 = "Dobrý den, tísňová linka 150, hasiči. Co se stalo?";
  const bubbleText = doc.querySelector(".bubble.disp")?.textContent ?? "";
  check("2f: bublina ukazuje představení dispečera", bubbleText.includes("Tady Hasič Tom, dispečer hasičů."));
  check("2f: bublina neopakuje otázku", !bubbleText.includes(q0));
  check(
    "2f: otázka je na obrazovce právě jednou (nadpis)",
    rootText(dom).split(q0).length - 1 === 1,
    `výskytů: ${rootText(dom).split(q0).length - 1}`,
  );
  // Projít celý trénink až na hodnocení (první odpověď v každém kroku).
  let finished = false;
  for (let i = 0; i < 12 && !finished; i++) {
    const finishBtn = [...doc.querySelectorAll("button")].find((b) =>
      b.textContent.includes("Ukončit hovor a zobrazit hodnocení"),
    );
    if (finishBtn) {
      finishBtn.click();
      finished = true;
      break;
    }
    const opt = doc.querySelector("button.opt");
    if (opt) opt.click();
    await sleep(2000);
  }
  check("hovor: trénink se dohrál do konce", finished);
  check("hovor: hodnocení se vykreslí", await waitForText(dom, "Tipy k této situaci", 15000));
  check("bod 1: hodnocení bez dvojité čárky", rootText(dom).includes("Skvělá práce, Dítě!"));
  check("bod 1: žádná „Skvělá práce, ,“", !rootText(dom).includes("Skvělá práce, ,"));
  check("hovor: návrat domů po hodnocení", await clickButton(dom, "Vybrat jinou situaci"));
  check("hovor: domov po hodnocení", await waitForText(dom, "Ahoj! Já jsem Sam."));

  check("navigace: záložka „Více“", await clickButton(dom, "Více"));
  check("navigace: „Nastavení pro rodiče“", await clickButton(dom, "Nastavení pro rodiče"));
  check("2d: nastavení ukazuje „Verze aplikace“", await waitForText(dom, "Verze aplikace"));
  check("2d: verze je „1.18.6 beta“", rootText(dom).includes("1.18.6 beta"));
  check("2c: klidný režim „na hlas nemá vliv“", rootText(dom).includes("na hlas nemá vliv"));

  // --- Vlastní situace (jen PWA): 2b ---
  if (rootText(dom).includes("Vlastní situace")) {
    check("2b: vstup do „Vlastní situace“", await clickButton(dom, "Vlastní situace"));
    check("2b: prázdný stav se ukázal", await waitForText(dom, "Zatím tu žádná vlastní situace není"));
    check("2b: prázdný stav končí tečkou", rootText(dom).includes("vašeho dítěte."));
  } else {
    console.log("○ 2b: přeskočeno — tenhle strom vlastní situace nemá (plain web)");
  }

  check("žádná JS chyba během celého průchodu", jsErrors.length === 0, jsErrors.join(" | ").slice(0, 300));
} finally {
  dom.window.close();
  server.close();
}

console.log(failures === 0 ? "\n✔ jsdom-address-quiz: vše OK" : `\n✖ jsdom-address-quiz: ${failures} selhání`);
process.exit(failures === 0 ? 0 : 1);
