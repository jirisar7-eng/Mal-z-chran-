import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { translateSk } from "../src/lib/i18n";
const here = dirname(fileURLToPath(import.meta.url));
const candidates = [join(here, ".."), process.cwd(), join(process.cwd(), "maly-zachranar-pwa"), join(process.cwd(), "maly-zachranar")];
const root = candidates.find((c) => existsSync(join(c, "src", "components", "CallScreen.tsx"))) as string;
const read = (p: string) => readFileSync(join(root, p), "utf8");

// Obrazovka hovoru scénáře varianta B „Bublina" (1.18.24, Jiří
// 13. 12. 2026 18:46 vybral „Něco jako b"): avatar vlevo, odznak
// linky, otázka v řečové bublině s Přečíst otázku, odpovědi
// s piktogramem a předčítáním, brzdy, tečky pokroku, jméno jednou.
test("hovor B: hlavička s avatarem, odznakem linky a časem hovoru", () => {
  const call = read("src/components/CallScreen.tsx");
  assert.ok(call.includes('className="card call-card"'), "chybí call-card");
  // Jméno viditelně jednou (v hlavičce); podruhé jen v alt textu avatara.
  assert.equal(call.split('<div className="name">{persona.name}</div>').length - 1, 1, "jméno dispečera je víckrát než jednou");
  assert.ok(!call.includes("{persona.name} píše"), "psaní opakuje jméno dispečera");
  assert.ok(call.includes("call-line-badge"), "chybí odznak linky");
  assert.ok(call.includes("LINE_COLORS[lineNumber"), "odznak nemá stálou barvu linky");
  assert.ok(call.includes("Hovor běží"), "chybí Hovor běží");
  assert.ok(call.includes("elapsedLabel"), "chybí doba hovoru");
  assert.ok(call.includes("Jen trénink"), "chybí Jen trénink");
  assert.ok(call.includes("✕ Ukončit trénink"), "chybí Ukončit trénink");
  assert.ok(call.includes("Dispečer píše…"), "psaní opakuje jméno dispečera");
});
test("hovor B: jedna bublina s otázkou, odpovědi s piktogramem, brzdy a tečky", () => {
  const call = read("src/components/CallScreen.tsx");
  assert.ok(call.includes("bubble disp call-bubble"), "chybí řečová bublina");
  assert.ok(call.includes("Přečíst otázku"), "chybí Přečíst otázku v bublině");
  assert.ok(call.includes("showReply"), "reakce dispečera není v téže bublině");
  assert.ok(call.includes("opt-pic"), "odpovědi nemají piktogram v dlaždici");
  assert.ok(!call.includes("opt-key"), "písmena A/B/C ve variantě B nejsou");
  assert.ok(call.includes("Přečíst odpověď:"), "chybí předčítání odpovědí");
  assert.ok(call.includes("Nevím, co říct") && call.includes("Bojím se"), "chybí brzdy");
  assert.ok(call.includes("Můj tahák"), "chybí tahák");
  assert.ok(call.includes("call-dots-row"), "chybí tečky pokroku");
  assert.ok(call.includes("Nezavěšuj první"), "chybí pravidlo nezavěšovat první");
  const app = read("src/App.tsx");
  assert.ok(
    app.includes('screen.name === "dial" || screen.name === "freeCall" || screen.name === "score"'),
    "StepsBar nad hovorem scénáře duplikuje krok a tečky varianty B",
  );
});
test("hovor B: dětská minima, responzivita a slovenské fráze", () => {
  const css = read("src/styles.css");
  assert.ok(css.includes(".card.call-card { padding: 14px;"), "chybí kompaktní karta hovoru");
  assert.ok(css.includes(".call-persona .avatar-img { width: 76px; height: 76px;"), "avatar není velký vlevo");
  assert.ok(css.includes(".call-read-btn {"), "chybí tlačítko Přečíst otázku");
  assert.ok(css.includes("min-height: 56px; padding: 0 20px;"), "Přečíst otázku je pod 56 px");
  assert.ok(css.includes(".call-card .opt { display: flex;"), "odpovědi nejsou řádek s piktogramem");
  assert.ok(css.includes(".brake-row { display: grid; grid-template-columns: 1fr 1fr 1fr;"), "brzdy nejsou v jedné řadě");
  assert.ok(css.includes(".wrap-training { padding-bottom: 64px; }"), "mezera pod tréninkem způsobuje scroll");
  assert.ok(css.includes("padding-top: calc(48px + env(safe-area-inset-top"), "vánoční girlanda můžou překrýt text");
  assert.ok(!css.includes("body.christmas::before {\n  content: \"\"; position: fixed"), "girlanda nesmí být fixed přes obsah");
  const responsive = read("src/styles/responsive.css");
  assert.ok(responsive.includes("@media (max-width: 359px)"), "chybí malé telefony");
  assert.ok(responsive.includes(".call-persona .avatar-img { width: 96px;"), "chybí tablet/desktop avatar");
  assert.ok(responsive.includes("orientation: landscape"), "chybí telefon na šířku");
  assert.equal(translateSk("Hovor běží"), "Hovor beží");
  assert.equal(translateSk("Přečíst otázku"), "Prečítať otázku");
  assert.equal(
    translateSk("Odpověz v klidu. Nezavěšuj první."),
    "Odpovedz v pokoji. Nezavesuj prvý.",
  );
});
