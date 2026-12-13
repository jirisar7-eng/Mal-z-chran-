import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Poskytovatel a klíč (1.18.23): stav jednou větou nahoře,
 * kompaktní rozbalovací výběr, klíč a test hned pod ním, detaily
 * a limity sbalené dole. Fajfka jen u vybraného poskytovatele,
 * uložený klíč u ostatních popsaný textem.
 */
const src = readFileSync(
  join(process.cwd(), "src/components/settings/ai/SettingsAiProvider.tsx"),
  "utf8",
);
const i18n = readFileSync(join(process.cwd(), "src/lib/i18n.ts"), "utf8");
const changelog = readFileSync(
  join(process.cwd(), "src/data/changelog.ts"),
  "utf8",
);

test("stav nahoře, rozbalovací výběr, klíč hned pod ním", () => {
  const status = src.indexOf("{statusText}");
  const select = src.indexOf('id="set-provider"');
  const klic = src.indexOf('id="set-apikey"');
  const ulozit = src.indexOf("onClick={save}");
  assert.ok(status > 0 && status < select, "stav musí být nad výběrem");
  assert.ok(select > 0 && klic > select, "klíč musí být pod výběrem");
  assert.ok(ulozit > klic, "Uložit až po zadání klíče");
  assert.ok(src.includes("<optgroup"), "výběr je rozbalovací seznam se skupinami");
  assert.ok(!src.includes("providerButton"), "mřížka tlačítek poskytovatelů je pryč");
  assert.ok(src.includes("Vybraný poskytovatel:"), "stav jednou větou chybí");
});

test("fajfka jen u vybraného, uložený klíč textem", () => {
  assert.ok(
    src.includes('{provider === p ? "✓ " : ""}'),
    "fajfka patří jen vybranému poskytovateli",
  );
  assert.ok(src.includes('" · klíč uložený"'), "uložený klíč je popsaný textem");
  assert.ok(src.includes('" · endpoint uložený"'), "uložený endpoint je popsaný textem");
  assert.ok(
    !src.includes("hasProviderKey"),
    "OVHcloud bez klíče nesmí dostat označení uloženého klíče",
  );
  assert.ok(src.includes("savedKeys"), "uložený klíč se bere z nastavení, ne z formuláře");
});

test("detaily a limity sbalené, varování krátké", () => {
  const klic = src.indexOf('id="set-apikey"');
  const details = src.indexOf("<details");
  const limity = src.indexOf("Limity zdarma:");
  const tabulka = src.indexOf("<AiProviderTable />");
  assert.ok(details > klic, "detaily patří až pod klíč a akce");
  assert.ok(limity > details, "limity jsou pod rozbalením");
  assert.ok(tabulka > details, "tabulka je pod rozbalením");
  assert.ok(!src.includes("<details open"), "rozbalení je výchozí sbalené");
  assert.ok(
    src.includes("vlastní AI klíč je uložený v tomto zařízení, ne v trezoru"),
    "krátké varování chybí",
  );
  assert.ok(
    !src.includes("Kdo získá přístup k odemčenému zařízení"),
    "dlouhý odstavec varování je pryč",
  );
});

test("potvrzení o trénování nad klíčem, SK fráze a changelog", () => {
  const ack = src.indexOf("Rozumím, že tento poskytovatel");
  const klic = src.indexOf('id="set-apikey"');
  assert.ok(ack > 0 && ack < klic, "potvrzení patří nad pole klíče");
  for (const t of ["Ukázat", "Otestovat připojení", "Smazat klíč", "Jak získat klíč zdarma"]) {
    assert.ok(src.indexOf(t) > klic - 400, `chybí ${t} u pole klíče`);
  }
  for (const t of [
    "Vybraný poskytovateľ",
    "kľúč uložený",
    "Detaily, limity a prehľad poskytovateľov",
  ]) {
    assert.ok(i18n.includes(t), `chybí SK fráze ${t}`);
  }
  assert.ok(
    changelog.includes("Stránka Poskytovatel a klíč je kompaktní"),
    "chybí záznam v changelogu 1.18.23",
  );
});
