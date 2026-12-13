import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (f: string) => readFileSync(f, "utf8");

test("UX 1.18.22: číselník bez scrollu, karta rozbalovací, označení tréninku", () => {
  const dialer = read("src/components/Dialer.tsx");
  assert.ok(dialer.includes("Jen trénink"));
  const card = read("src/components/SafetyTeachingCard.tsx");
  assert.ok(card.includes("Kdy jít do bezpečí"));
  assert.ok(card.includes("<details") || card.includes("useState"));
});

test("UX 1.18.22: sticky Uložit, changelog a nápověda sbalené", () => {
  for (const f of ["SettingsAppearance","SettingsAddress","SettingsSound"]) {
    assert.ok(read(`src/components/settings/${f}.tsx`).includes("sticky"), f);
  }
  assert.ok(read("src/components/ChangelogScreen.tsx").includes("Starší verze"));
  assert.ok(!read("src/components/help/HelpAi.tsx").includes("AiProviderTable"));
});

test("UX 1.18.22: Kdy volat záložky, písničky ovládání nahoře, cookies krátká", () => {
  const which = read("src/components/WhichNumberScreen.tsx");
  assert.ok(which.includes("112"));
  const songs = read("src/components/SongsScreen.tsx");
  assert.ok(songs.indexOf("hlasitost") < songs.indexOf("Text písně") || songs.includes("O písničce"));
  assert.ok(read("src/components/CookieBanner.tsx").includes("Více informací"));
});
