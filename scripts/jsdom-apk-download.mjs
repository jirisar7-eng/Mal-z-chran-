#!/usr/bin/env node
/**
 * jsdom kontrola stránky „Stáhnout aplikaci pro Android" nad skutečným
 * buildem (1.18.6, opravy textových chyb).
 *
 * Ověřuje dvě věci, které statický test nevidí:
 * - 7: popisek tlačítka „⬇️ Stáhnout APK (verze …)" je vidět — jeho
 *   vypočítaná barva textu se liší od barvy pozadí (dřív .help a
 *   přebylo .btn a text měl stejnou barvu jako pozadí .btn.blue).
 * - 8: věty o dostupnosti odpovídají skutečnému stavu souboru na
 *   webu — bez APK v dist/ stránka řekne, že se soubor objeví po
 *   nasazení, a tlačítko neukáže; s APK na webu tlačítko ukáže
 *   a řekne, že soubor je k dispozici.
 *
 * Server vrací 404 pro chybějící soubory (na rozdíl od SPA fallbacku
 * v jsdom-address-quiz.mjs) — jinak by HEAD na chybějící APK vracel
 * 200 za index.html a kontrola by lhala.
 *
 * Použití: npm run build && node scripts/jsdom-apk-download.mjs
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, readdirSync, mkdirSync, cpSync, writeFileSync, rmSync } from "node:fs";
import { join, extname, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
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
  ".apk": "application/vnd.android.package-archive",
  ".webmanifest": "application/manifest+json",
};

function serveDir(dir) {
  return createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html";
    const file = join(dir, urlPath);
    if (!existsSync(file) || file.endsWith("/")) {
      res.writeHead(404);
      res.end();
      return;
    }
    try {
      const body = readFileSync(file);
      res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" });
      // HEAD: jen hlavičky, bez těla (stejně jako statický server).
      res.end(req.method === "HEAD" ? undefined : body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
}

async function listen(server) {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return server.address().port;
}

function buildTestHtml(dir) {
  const html = readFileSync(join(dir, "index.html"), "utf8");
  const jsFile = readdirSync(join(dir, "assets")).find(
    (f) => f.startsWith("index-") && f.endsWith(".js"),
  );
  const bundle = readFileSync(join(dir, "assets", jsFile), "utf8");
  const bundleSafe = bundle.replaceAll("import.meta.env", "({})");
  return html
    .replace(/<link rel="preconnect"[^>]*>/g, "")
    .replace(/<link[^>]*fonts\.googleapis\.com[^>]*>/g, "")
    .replace(/<script type="module"[^>]*><\/script>/, "")
    .replace("</body>", () => `<script>${bundleSafe}</script></body>`);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

let failures = 0;
function check(name, ok, extra = "") {
  console.log(`${ok ? "✔" : "✖"} ${name}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures += 1;
}

const jsErrors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (e) => jsErrors.push(String(e?.message ?? e)));

async function makeDom(base, testHtml) {
  const dom = new JSDOM(testHtml, {
    url: base,
    resources: "usable",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      window.Element.prototype.scrollIntoView = function () {};
      // jsdom 31 nemá window.fetch — napojit na Node fetch (stejný
      // původ, relativní adresy se překládají proti location).
      window.fetch = (url, init) =>
        globalThis.fetch(new URL(url, window.location.href), init);
      window.localStorage.setItem("mz_intro_acknowledged", "1.18.0");
      window.localStorage.setItem("mz_parent_pin", JSON.stringify({ salt: "jsdom-test-salt", hash: "6424fdb0850430102a8b4026f0b4d144909bc509cb2a0fc4c9d4765bc439c020" }));
      window.sessionStorage.setItem("mz_pin_unlocked", "1");
      window.localStorage.setItem("mz_entry_choice", "web");
      window.localStorage.setItem(
        "mz_settings",
        JSON.stringify({ street: "Javorová", houseNumber: "12", city: "Pardubice", tts: true, ttsMigrated182: true, calmMode: true }),
      );
    },
  });
  return dom;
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

async function clickButton(dom, label) {
  const buttons = [...dom.window.document.querySelectorAll("button")];
  const btn = buttons.find((b) => b.textContent.trim().includes(label));
  if (!btn) return false;
  btn.click();
  await sleep(400);
  return true;
}

async function runCase(name, dir) {
  console.log(`\n--- ${name} ---`);
  const server = serveDir(dir);
  const port = await listen(server);
  const base = `http://127.0.0.1:${port}/`;
  const dom = await makeDom(base, buildTestHtml(dir));
  try {
    check("domov se vykreslí", await waitForText(dom, "Ahoj! Já jsem Sam.", 15000));
    check("navigace: záložka „Více\"", await clickButton(dom, "Více"));
    check("Více: položka „Stáhnout aplikaci (APK)\"", await clickButton(dom, "Stáhnout aplikaci (APK)"));
    check("stránka APK se vykreslí", await waitForText(dom, "Stáhnout aplikaci pro Android"));
    return dom;
  } finally {
    server.close();
  }
}

// --- Případ 1: APK v dist/ není (stav před nasazením) ---
const domMissing = await runCase("bez APK na webu", dist);
{
  const doc = domMissing.window.document;
  check(
    "bez APK: stránka říká, že soubor se objeví po nasazení",
    await waitForText(domMissing, "soubor APK se objeví po nasazení této verze na web."),
  );
  check(
    "bez APK: tlačítko ke stažení se neukazuje",
    doc.querySelector('a.btn.blue[href$=".apk"]') === null,
  );
  check(
    "bez APK: krok 1 návodu říká „Až bude soubor na webu\"",
    rootText(domMissing).includes("Až bude soubor na webu, stáhněte ho tlačítkem nahoře."),
  );
  check(
    "bez APK: stará rozporná věta tu není",
    !rootText(domMissing).includes("Stažení bude fungovat po nasazení"),
  );
  domMissing.window.close();
}

// --- Případ 2: APK na webu je (dummy soubor v kopii dist/) ---
const tmpDist = join(tmpdir(), `mz-apk-dist-${Date.now()}`);
cpSync(dist, tmpDist, { recursive: true });
writeFileSync(join(tmpDist, "maly-zachranar-1.18.6.apk"), "");
const domPresent = await runCase("s APK na webu", tmpDist);
{
  const doc = domPresent.window.document;
  check(
    "s APK: stránka říká, že soubor je k dispozici",
    await waitForText(domPresent, "soubor APK je k dispozici ke stažení."),
  );
  const link = doc.querySelector('a.btn.blue[href$=".apk"]');
  check("s APK: tlačítko ke stažení je na stránce", link !== null);
  if (link) {
    check(
      "s APK: popisek tlačítka je „⬇️ Stáhnout APK (verze 1.18.6)\"",
      link.textContent.includes("Stáhnout APK (verze 1.18.6)"),
    );
    check(
      "s APK: odkaz míří na /maly-zachranar-1.18.6.apk",
      link.getAttribute("href") === "/maly-zachranar-1.18.6.apk",
    );
    const style = domPresent.window.getComputedStyle(link);
    check(
      `s APK: barva textu (${style.color}) se liší od pozadí (${style.backgroundColor})`,
      style.color !== style.backgroundColor,
    );
    check(
      `s APK: popisek je uprostřed (text-align: ${style.textAlign})`,
      style.textAlign === "center",
    );
  }
  check(
    "s APK: krok 1 návodu říká „Stáhněte APK tlačítkem nahoře.\"",
    rootText(domPresent).includes("Stáhněte APK tlačítkem nahoře."),
  );
  domPresent.window.close();
}
rmSync(tmpDist, { recursive: true, force: true });

check("žádná JS chyba při běhu", jsErrors.length === 0, jsErrors.slice(0, 3).join(" | "));
if (failures > 0) {
  console.error(`\n✖ ${failures} kontrol selhalo.`);
  process.exit(1);
}
console.log("\n✔ Všechny kontroly stránky APK prošly.");
