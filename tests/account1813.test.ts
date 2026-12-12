import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("1.18.13 účet rodiče je viditelný na domově i ve Více", () => {
  const home = readFileSync("src/components/HomeScreen.tsx", "utf8");
  assert.ok(home.includes("account-card"), "karta účtu na domově");
  assert.ok(home.includes("Účet rodiče — přihlášení a registrace"));
  assert.ok(home.includes("onAccount"));
  const more = readFileSync("src/components/MoreScreen.tsx", "utf8");
  assert.ok(more.includes("account-row"), "první položka ve Více");
  assert.ok(more.indexOf("account-row") < more.indexOf("Nastavení pro rodiče"), "účet je před nastavením");
  const app = readFileSync("src/App.tsx", "utf8");
  assert.ok(app.includes('onAccount={() => goParent({ name: "settings", section: "account" })}'), "účet přes PIN");
  assert.ok(app.includes("parseAccountDeepLink"), "přímý odkaz z webu /app/?ucet=1 (lib/deepLink)");
  const css = readFileSync("src/styles.css", "utf8");
  assert.ok(css.includes(".path-card.account-card"));
  assert.ok(css.includes(".menu-row.account-row"));
});
