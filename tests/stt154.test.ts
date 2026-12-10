import test from "node:test";
import assert from "node:assert/strict";
import { matchSpokenToOption, normalizeSpeech } from "../src/lib/stt";

/**
 * Hlasové rozpoznávání (1.15.4, nález P2): nerozpoznaná věta se nikdy
 * nepovažuje za spolehlivou odpověď dítěte. Přepis se musí shodovat
 * s nabízenou odpovědí aspoň z třetiny klíčových slov, jinak dispečer
 * požádá o zopakování nebo kliknutí.
 */

const OPTIONS = ["Ano, hoří kuchyň", "Ne, nic nehoří", "Nevím, co se stalo"];

test("jasná odpověď se pozná", () => {
  assert.equal(matchSpokenToOption("Ano, hoří kuchyň", OPTIONS), 0);
  assert.equal(matchSpokenToOption("Ne, nic nehoří", OPTIONS), 1);
  assert.equal(matchSpokenToOption("Nevím, co se stalo", OPTIONS), 2);
});

test("přeformulovaná odpověď se pozná (klíčová slova stačí)", () => {
  assert.equal(matchSpokenToOption("Jo, v kuchyni hoří", OPTIONS), 0);
  assert.equal(matchSpokenToOption("Vůbec nic nehoří", OPTIONS), 1);
});

test("nesmysl, mumlání a prázdný přepis se nikdy neberou jako odpověď", () => {
  assert.equal(matchSpokenToOption("blablabla bum bác", OPTIONS), null);
  assert.equal(matchSpokenToOption("hm eee", OPTIONS), null);
  assert.equal(matchSpokenToOption("", OPTIONS), null);
  assert.equal(matchSpokenToOption("   ", OPTIONS), null);
});

test("nejasná věta pod prahem se nebere jako odpověď", () => {
  // Jen jedno klíčové slovo ze tří („hoří" z „Ano, hoří kuchyň" je 1/2,
  // ale „kuchyň" chybí — skóre 1/2 = 0,5 projde; proto věta bez
  // žádného klíčového slova z dané odpovědi a s náhodným slovem).
  assert.equal(matchSpokenToOption("Možná prší venku", OPTIONS), null);
  // Samotné „Nevím" se pozná — slovo „nevím" je pro danou odpověď
  // distinctive (skóre 1/2). To je v pořádku: dítě řeklo jasnou odpověď.
  assert.equal(matchSpokenToOption("Nevím", OPTIONS), 2);
});

test("normalizace: diakritika a interpunkce nevadí", () => {
  assert.equal(normalizeSpeech("Ano, hoří kuchyň!"), "ano hori kuchyn");
  assert.equal(matchSpokenToOption("ANO, HORÍ KUCHYN.", OPTIONS), 0);
});
