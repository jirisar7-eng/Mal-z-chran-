/**
 * Identita PWA (1.18.22): jedna aplikace, ikony se nekupí.
 * Od 1.20.0 jsou ikony PWA a APK odlišné (světlá „Se Samem Web"
 * s odznakem WEB vs tmavá „Se Samem APK" s odznakem APK), aby se
 * na ploše nepletly; id/start_url/scope PWA se tím nemění.
 * Příčina duplicit: do 1.18.7 běžela aplikace v kořenu (scope /),
 * od 1.18.8 je na /app/ a prezentační web měl vlastní manifest bez
 * id (id = start_url /) se stejným názvem — Chrome to bral jako
 * různé aplikace/zástupce. Teď mají aplikace i web stejnou identitu
 * id/start_url/scope "/app/" a ta se nesmí změnit.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("manifest aplikace: stabilní id, start_url i scope /app/", () => {
  const vite = read("vite.config.ts");
  if (vite.includes("VitePWA")) {
    assert.match(vite, /id: "\/app\/"/);
    assert.match(vite, /start_url: "\/app\/"/);
    assert.match(vite, /scope: "\/app\/"/);
    assert.match(vite, /name: "Bezpečně se Samem \(web\)"/);
    assert.match(vite, /short_name: "Se Samem Web"/);
    assert.match(vite, /related_applications/);
    if (process.env.MZ_CI_BEZ_BINAREK === "1") {
      console.log("POZNÁMKA CI: přeskočena kontrola existence binárních souborů (binárky mimo repo).");
    } else {
      for (const icon of ["public/icons/icon-192.png", "public/icons/icon-512.png", "public/icons/icon-512-maskable.png"]) {
        assert.ok(existsSync(join(root, icon)), icon);
      }
    }
  } else {
    // Plain web nemá service worker ani vlastní manifest — identitu
    // drží PWA strom, plain nesmí zavést druhou.
    assert.ok(!vite.includes("manifest"), "plain vite bez manifestu");
  }
});

test("manifest webu: stejná identita jako aplikace, ne druhá aplikace", () => {
  const candidates = [
    "prezentace/site.webmanifest",
    "../maly-zachranar-prezentace/site.webmanifest",
  ].filter((p) => existsSync(join(root, p)));
  assert.ok(candidates.length > 0, "manifest webu existuje");
  for (const p of candidates) {
    const m = JSON.parse(read(p));
    assert.equal(m.id, "/app/", p);
    assert.equal(m.start_url, "/app/", p);
    assert.equal(m.scope, "/app/", p);
    assert.equal(m.name, "Bezpečně se Samem (web)", p);
    assert.equal(m.short_name, "Se Samem Web", p);
    assert.equal(m.display, "standalone", p);
    assert.ok(Array.isArray(m.icons) && m.icons.length >= 2, p);
    assert.equal(m.related_applications?.[0]?.id, "/app/", p);
  }
});

test("instalační obrazovka pozná nainstalovanou aplikaci a radí s duplicitami", () => {
  const screen = read("src/components/InstallPwaScreen.tsx");
  assert.match(screen, /display-mode: standalone/);
  assert.match(screen, /mz_pwa_installed/);
  assert.match(screen, /Máte na ploše víc ikon/);
  assert.match(screen, /Odstranění ikony ani zástupce nemaže profily/);
  assert.match(screen, /Přidat na plochu" vytvoří jen zástupce/);
});

test("ikony PWA a APK jsou odlišné včetně názvů (1.20.0)", () => {
  // Návod k duplicitám popisuje obě ikony podle vzhledu i názvu.
  const screen = read("src/components/InstallPwaScreen.tsx");
  assert.match(screen, /Se Samem Web/);
  assert.match(screen, /Se Samem APK/);
  assert.match(screen, /světlá ikona s odznakem WEB/);
  assert.match(screen, /tmavá ikona\s+s odznakem APK/);
  if (process.env.MZ_CI_BEZ_BINAREK === "1") return;
  // PWA ikona existuje a liší se od APK launcher ikony (jiné bajty).
  const pwaIcon = join(root, "public/icons/icon-512.png");
  const apkIcon = join(root, "..", "bezpecne-se-samem-android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png");
  if (existsSync(pwaIcon) && existsSync(apkIcon)) {
    assert.notDeepEqual(readFileSync(pwaIcon), readFileSync(apkIcon),
      "PWA a APK ikona nesmí být stejný soubor");
    // Adaptive ikona APK + všechny hustoty launcheru.
    const res = join(root, "..", "bezpecne-se-samem-android/app/src/main/res");
    for (const density of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
      assert.ok(existsSync(join(res, `mipmap-${density}/ic_launcher.png`)), density);
      assert.ok(existsSync(join(res, `mipmap-${density}/ic_launcher_round.png`)), density);
    }
    assert.ok(existsSync(join(res, "mipmap-anydpi-v26/ic_launcher.xml")));
    assert.ok(existsSync(join(res, "mipmap-xxxhdpi/ic_launcher_foreground.png")));
    const manifest = readFileSync(
      join(root, "..", "bezpecne-se-samem-android/app/src/main/AndroidManifest.xml"), "utf8");
    assert.match(manifest, /android:label="Se Samem APK"/);
  }
});
