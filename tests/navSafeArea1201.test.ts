/**
 * QA 1.20.1 (landscape/split-screen + drobnosti z tabletu):
 * 1) spodní navigace nesmí překrývat Nastavení — odsazení obsahu,
 *    scroll-padding i sticky lišty Zpět/Uložit se odvozují od
 *    skutečné výšky navigace vč. safe-area (--bottom-nav-clearance),
 *    ne od --ui-nav (56–60 px < skutečných ~73 px + safe-area);
 * 2) „Celá aplikácia po po slovensky" — zdvojené „po" z překladu;
 * 3) „Odemknout zapamatovaný" disabled při vypnutém trezoru;
 * 4) TTS bez českého hlasu — hláška + fallback návod CZ i SK.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { translateSk } from "../src/lib/i18n";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const css = read("src/styles.css");
const responsive = read("src/styles/responsive.css");

test("1.20.1 QA: --bottom-nav-clearance kryje skutečnou výšku navigace + safe-area", () => {
  assert.match(
    css,
    /--bottom-nav-clearance: calc\(max\(var\(--ui-nav\), 76px\) \+ env\(safe-area-inset-bottom, 0px\) \+ 2px\);/,
  );
  // Obsah i doscrollování (scrollIntoView) míří nad navigaci.
  assert.match(css, /\.wrap \{[^}]*padding-bottom: calc\(var\(--bottom-nav-clearance, 78px\) \+ 16px\)/);
  assert.match(css, /html \{ scroll-padding-bottom: calc\(var\(--bottom-nav-clearance, 78px\) \+ 24px\); \}/);
  assert.match(css, /\.module-actions \{ position: sticky; bottom: calc\(var\(--bottom-nav-clearance, 78px\) \+ 12px\)/);
  // Popisek navigace se v úzkém split-screenu nezalomí (výška neroste).
  assert.match(css, /\.bottom-nav button span \{ white-space: nowrap;/);
  // Nikde už odsazení od samotného --ui-nav (bylo menší než navigace).
  assert.ok(!css.includes("calc(var(--ui-nav, 60px) +"), "styles.css pořád odsazuje od --ui-nav");
});

test("1.20.1 QA: landscape/split-screen má větší spodní odsazení, trénink beze změny", () => {
  assert.match(responsive, /@media \(orientation: landscape\), \(max-height: 560px\) \{/);
  assert.match(
    responsive,
    /\.wrap:not\(\.wrap-training\) \{ padding-bottom: calc\(var\(--bottom-nav-clearance, 78px\) \+ 32px\); \}/,
  );
  assert.match(
    responsive,
    /html \{ scroll-padding-bottom: calc\(var\(--bottom-nav-clearance, 78px\) \+ 32px\); \}/,
  );
  assert.ok(css.includes(".wrap-training { padding-bottom: 64px; }"), "mezera tréninku se nemění");
});

test("1.20.1 QA: sticky lišty Zpět/Uložit drží nad navigací ve všech obrazovkách", () => {
  const walk = (dir: string): string[] =>
    readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : [],
    );
  let sticky = 0;
  for (const f of walk("src")) {
    const src = read(f);
    assert.ok(
      !src.includes("calc(var(--ui-nav, 60px) + 8px)"),
      `${f}: sticky lišta pořád odsazená jen od --ui-nav`,
    );
    sticky += src.split("calc(var(--bottom-nav-clearance, 78px) + 8px)").length - 1;
  }
  assert.ok(sticky >= 12, // 14. 12. 2026: dokumenty jen na webu, o jednu sticky lištu míň
     `sticky lišt s clearance je jen ${sticky}`);
  for (const f of [
    "src/components/settings/SettingsLanguage.tsx",
    "src/components/settings/SettingsAppearance.tsx",
    "src/components/settings/SettingsSound.tsx",
  ]) {
    assert.ok(
      read(f).includes("calc(var(--bottom-nav-clearance, 78px) + 8px)"),
      `${f}: Zpět/Uložit bez clearance`,
    );
  }
});

test("1.20.1 QA: slovensky bez zdvojeného „po po“", () => {
  assert.equal(translateSk("Celá aplikácia po slovensky"), "Celá aplikácia po slovensky");
  assert.equal(translateSk("Celá aplikace po slovensky"), "Celá aplikácia po slovensky");
  assert.equal(translateSk("Listy jsou po slovensky"), "Listy sú po slovensky");
  assert.ok(!translateSk("Celá aplikácia po slovensky").includes("po po"));
  const lang = read("src/components/settings/SettingsLanguage.tsx");
  assert.ok(lang.includes('"Celá aplikácia po slovensky"'), "popisek volby slovenštiny");
});

test("1.20.1 QA: Odemknout zapamatovaný je disabled při vypnutém trezoru, s vysvětlením CZ+SK", () => {
  const vault = read("src/components/settings/account/SettingsAccountVault.tsx");
  assert.match(
    vault,
    /featureDisabledClassName\(vaultEnabled\)[^>]*disabled=\{accountBusy \|\| !vaultEnabled\}[^>]*aria-describedby=\{!vaultEnabled \? "vault-disabled-note" : undefined\}[^>]*onClick=\{\(\) => void unlockRemembered\(\)\}/s,
  );
  const note =
    "Odemknout zapamatovaný trezor zatím nejde — trezor je dočasně vypnutý. Zapamatované údaje v tomto zařízení se tím nemažou; po zapnutí trezoru půjde odemknout jako dřív.";
  assert.ok(vault.includes(note), "chybí vysvětlení u tlačítka");
  const sk = translateSk(note);
  assert.ok(sk.startsWith("Odomknúť zapamätaný trezor zatiaľ nejde"), sk);
  assert.ok(sk.includes("sa tým nemažú"), sk);
  assert.equal(translateSk("Odemknout zapamatovaný"), "Odomknúť zapamätaný");
  // Export/odvolání souhlasu/smazání zůstávají dostupné i bez trezoru.
  assert.ok(vault.includes("Odvolat souhlas a smazat trezor ze serveru"));
});

test("1.20.1 QA: TTS bez českého hlasu — hláška i fallback návod CZ+SK", () => {
  const sound = read("src/components/settings/SettingsSound.tsx");
  assert.ok(sound.includes("watchCzechVoiceAvailability"), "hláška se řídí skutečnou dostupností hlasu");
  assert.ok(sound.includes("czechVoiceAvailable === false"), "hláška jen bez českého hlasu");
  const msg =
    "V tomto zařízení není český hlas pro předčítání k dispozici, takže dispečer mluvit nebude — text zůstane vidět a trénink funguje dál.";
  const guide =
    "Jak hlas zapnout: nainstalujte český hlas v nastavení zařízení (Android: Nastavení → Systém → Jazyky a zadávání → Převod textu na řeč, tam stáhnout český hlas; iPhone/iPad: Nastavení → Zpřístupnění → Mluvený obsah → Hlasy) a pak se sem vraťte. Nebo v Nastavení → Hlas předčítání zapněte AI hlas (Gemini), který hlas zařízení nepotřebuje — potřebuje ale Gemini klíč z Nastavení → AI dispečer.";
  assert.ok(sound.includes(msg), "chybí hláška o chybějícím hlasu");
  assert.ok(sound.includes(guide), "chybí fallback návod (instalace hlasu / AI hlas)");
  const skMsg = translateSk(msg);
  assert.ok(skMsg.includes("nie je český hlas na predčítanie"), skMsg);
  const skGuide = translateSk(guide);
  assert.ok(skGuide.startsWith("Ako hlas zapnúť: nainštalujte český hlas"), skGuide);
  assert.ok(skGuide.includes("AI hlas (Gemini)"), skGuide);
  assert.ok(skGuide.includes("Nastavenia → Hlas predčítania"), skGuide);
});
