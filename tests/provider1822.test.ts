import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Poskytovatel a klíč (1.18.22): pole pro klíč hned pod výběrem
 * poskytovatele, potvrzení o trénování stručně nad polem, srovnávací
 * tabulka sbalená zvlášť dole.
 */
const src = readFileSync(
  join(process.cwd(), "src/components/settings/ai/SettingsAiProvider.tsx"),
  "utf8",
);

test("klíč je hned pod výběrem, tabulka až sbalená dole", () => {
  const vyber = src.indexOf("Volitelné — zapínáte sami");
  const klic = src.indexOf('id="set-apikey"');
  const ulozit = src.indexOf("onClick={save}");
  const tabulka = src.indexOf("<AiProviderTable />");
  const details = src.indexOf("<details");
  assert.ok(vyber > 0 && klic > vyber, "pole klíče musí být pod výběrem");
  assert.ok(tabulka > klic, "tabulka nesmí být před polem klíče");
  assert.ok(details > 0 && details < tabulka, "tabulka musí být v rozbalovací sekci");
  assert.ok(!src.includes("<details open"), "tabulka je výchozí sbalená");
  assert.ok(ulozit > klic, "Uložit až po zadání klíče");
});

test("potvrzení o trénování je nad polem klíče, akce u pole", () => {
  const ack = src.indexOf("Rozumím, že tento poskytovatel");
  const klic = src.indexOf('id="set-apikey"');
  assert.ok(ack > 0 && ack < klic, "potvrzení patří nad pole klíče");
  for (const t of ["Ukázat", "Otestovat připojení", "Smazat klíč", "Jak získat klíč zdarma"]) {
    assert.ok(src.indexOf(t) > klic - 400, `chybí ${t} u pole klíče`);
  }
  assert.ok(src.includes("jen v tomto zařízení"), "chybí BYOAI varování");
});
