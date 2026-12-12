import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isChristmasSeason, resolveChristmasTheme } from "../src/lib/christmas";

test("vánoční vzhled: prosinec automaticky, volba rodiče platí vždy", () => {
  assert.equal(isChristmasSeason(new Date(2026, 11, 12)), true);
  assert.equal(isChristmasSeason(new Date(2026, 0, 12)), false);
  assert.equal(resolveChristmasTheme(undefined, new Date(2026, 11, 1)), true);
  assert.equal(resolveChristmasTheme(undefined, new Date(2026, 5, 1)), false);
  assert.equal(resolveChristmasTheme(false, new Date(2026, 11, 24)), false);
  assert.equal(resolveChristmasTheme(true, new Date(2026, 5, 1)), true);
});

test("vánoční vzhled: statický, bez animací, přepínač ve Vzhledu", () => {
  const css = readFileSync("src/styles.css", "utf8");
  const xmas = css.slice(css.indexOf("body.christmas"));
  assert.ok(xmas.includes("sam-snow 15s"), "sníh jen 15 vteřin");
  assert.ok(xmas.includes("body.calm.christmas::after"), "klidný režim sníh vypíná");
  assert.ok(!/animation:[^;]*infinite/.test(xmas), "žádná nekonečná animace");
  const settings = readFileSync("src/components/settings/SettingsAppearance.tsx", "utf8");
  assert.ok(settings.includes("Vánoční vzhled"));
  assert.ok(settings.includes('role="switch"'));
  const sam = readFileSync("src/components/SamMascot.tsx", "utf8");
  assert.ok(sam.includes("sam-hat"));
});

test("čepice sedí na hlavě: kreslí se až nad hlavou a vejde se do viewBoxu", () => {
  const sam = readFileSync("src/components/SamMascot.tsx", "utf8");
  const head = sam.indexOf('<circle cx="100" cy="92" r="62"');
  const hat = sam.indexOf("sam-hat");
  assert.ok(head >= 0 && hat > head, "čepice musí být až za hlavou, jinak ji hlava překryje");
  const hatSvg = sam.slice(hat, sam.indexOf("</g>", hat));
  assert.ok(!/\s-\d/.test(hatSvg), "žádné záporné souřadnice (ořez viewBoxem)");
  assert.ok(hatSvg.includes('cx="175" cy="49" r="12"'), "bambule uvnitř viewBoxu");
});
