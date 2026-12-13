import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Přesun tréninku z „Více" (1.18.4): kvíz „Nauč se svou adresu"
 * a „Moje odznaky" jsou v Tréninku a jdou otevřít bez rodičovského
 * PINu. Ve Více zůstanou jen věci pro rodiče.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

test("1.18.4 trénink: kvíz ani odznaky nejsou ve Více", () => {
  const more = read("src/components/MoreScreen.tsx");
  assert.ok(!more.includes("Nauč se svou adresu"), "Více: kvíz „Nauč se svou adresu“ tu pořád je");
  assert.ok(!more.includes("Moje odznaky"), "Více: „Moje odznaky“ tu pořád jsou");
  assert.ok(more.includes("Adresa a tahák"), "Více: chybí Adresa a tahák (UX 1.18.23, název jako cílová stránka)");
  assert.ok(!more.includes("onBadges"), "Více: onBadges tu pořád je");
  // Ve Více zůstaly věci pro rodiče.
  for (const item of ["AI dispečer", "Přehled pokroku"]) {
    assert.ok(more.includes(item), `Více: chybí rodičovská položka „${item}“`);
  }
  // Stažení APK a podpora jsou jen na prezentačním webu (1.18.8).
  assert.ok(!more.includes("Stáhnout aplikaci (APK)"), "Více: stažení APK tu pořád je");
  assert.ok(!more.includes("Podpořit vývoj"), "Více: podpora vývoje tu pořád je");
  assert.ok(!more.includes("onDownloadApk"), "Více: onDownloadApk tu pořád je");
  assert.ok(!more.includes("onSupport"), "Více: onSupport tu pořád je");
  if (more.includes("onCustom")) {
    assert.ok(more.includes("Vlastní situace"), "Více: chybí vlastní situace (celá sekce je za PINem pro rodiče, P2 návrh)");
  }
});

test("1.18.4 trénink: karty kvízu a odznaků jsou v Tréninku (ScenarioList)", () => {
  const list = read("src/components/ScenarioList.tsx");
  assert.ok(list.includes("Nauč se svou adresu"), "Trénink: chybí karta kvízu");
  assert.ok(list.includes("Moje odznaky"), "Trénink: chybí karta odznaků");
  assert.ok(list.includes("onAddress: () => void"), "Trénink: ScenarioList nemá onAddress");
  assert.ok(list.includes("onBadges: () => void"), "Trénink: ScenarioList nemá onBadges");
  assert.ok(list.includes("onAddress"), "Trénink: karta kvízu není napojená");
  assert.ok(list.includes("onBadges"), "Trénink: karta odznaků není napojená");
  // SVG ikony místo emoji (design 1.18.0).
  assert.ok(list.includes("IconHome"), "Trénink: karta kvízu nemá SVG ikonu");
  assert.ok(list.includes("IconStar"), "Trénink: karta odznaků nemá SVG ikonu");
});

test("1.18.4 trénink: otevření kvízu a odznaků nevyžaduje PIN", () => {
  const app = read("src/App.tsx");
  assert.ok(
    app.includes('onAddress={() => setScreen({ name: "address" })}'),
    "App: kvíz z Tréninku nejde přímo (bez goParent/PINu)",
  );
  assert.ok(
    app.includes('onBadges={() => setScreen({ name: "badges" })}'),
    "App: odznaky z Tréninku nejdou přímo (bez goParent/PINu)",
  );
  assert.ok(app.includes('onAddress={() => goParent({ name: "settings", section: "address" })}'), "App: adresa z Více přes PIN (P2)");
  assert.ok(!app.includes('onBadges={() => goParent'), "App: odznaky pořád vedou přes PIN");
  // Spodní navigace: adresa ani odznaky už nejsou pod „Více" ani pod „Profily".
  assert.ok(!app.includes('screen.name === "address" ||'), "App: adresa je pořád v navTab pod Více");
  assert.ok(!app.includes('screen.name === "badges" ||'), "App: odznaky jsou pořád v navTab pod Profily");
});
