import test from "node:test";
import assert from "node:assert/strict";
import { redactForAI, redactHistory } from "../src/lib/privacyGuard";

const settings = {
  childName: "Tomášek",
  street: "Slunečná",
  houseNumber: "12",
  city: "Pardubice",
};

test("rediguje domácí adresu (celou i její části)", () => {
  assert.equal(
    redactForAI("Bydlím na Slunečná 12, Pardubice.", settings),
    "Bydlím na [ADRESA].",
  );
  assert.equal(
    redactForAI("Ulice Slunečná je hezká.", settings),
    "Ulice [ADRESA] je hezká.",
  );
  assert.equal(redactForAI("Jedu do Pardubice.", settings), "Jedu do [ADRESA].");
});

test("rediguje ukázkovou adresu, když rodič adresu nevyplnil", () => {
  assert.equal(
    redactForAI("Bydlím na Ulice Slunečná 12, Pardubice.", {}),
    "Bydlím na [ADRESA].",
  );
});

test("rediguje jméno dítěte", () => {
  assert.equal(
    redactForAI("Jmenuji se Tomášek.", settings),
    "Jmenuji se [JMÉNO].",
  );
});

test("rediguje telefonní čísla", () => {
  assert.equal(
    redactForAI("Volej mi na 602 123 456.", settings),
    "Volej mi na [TELEFON].",
  );
  assert.equal(
    redactForAI("Volej mi na +420602123456.", settings),
    "Volej mi na [TELEFON].",
  );
  assert.equal(
    redactForAI("Číslo je 602-123-456.", settings),
    "Číslo je [TELEFON].",
  );
  // Tísňová čísla nejsou telefonní čísla dítěte — zůstanou.
  assert.equal(redactForAI("Volej 155.", settings), "Volej 155.");
});

test("rediguje e-maily", () => {
  assert.equal(
    redactForAI("Napiš na jan.novak@example.cz.", settings),
    "Napiš na [E-MAIL].",
  );
});

test("běžný text zůstane beze změny", () => {
  const text = "Kočka sedí na střeše a venku prší.";
  assert.equal(redactForAI(text, settings), text);
});

test("redactHistory rediguje celou historii a nemění vstup", () => {
  const history = [
    { role: "model" as const, text: "Kde bydlíš?" },
    { role: "user" as const, text: "Na Slunečná 12, Pardubice." },
  ];
  const out = redactHistory(history, settings);
  assert.equal(out[1].text, "Na [ADRESA].");
  assert.equal(history[1].text, "Na Slunečná 12, Pardubice.");
});
