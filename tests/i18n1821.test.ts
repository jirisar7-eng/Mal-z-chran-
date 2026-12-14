import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { translateSk } from "../src/lib/i18n";

const candidates = [process.cwd(), join(dirname(fileURLToPath(import.meta.url)), "..")];
const root = candidates.find((c) => existsSync(join(c, "src", "lib", "i18n.ts"))) as string;
const read = (p: string) => readFileSync(join(root, p), "utf8");

// 1.18.21 po auditu 1.18.20: doložené hybridy slovenštiny.
test("1.18.21 i18n: doložené hybridy jsou nativně slovenské", () => {
  const cases: [string, string][] = [
    ["Naučím tě, jak zavolat pomoc.", "Naučím ťa, ako zavolať pomoc."],
    ["Témata výuky", "Témy výučby"],
    ["Jméno (nepovinné, max. 100 znaků)", "Meno (nepovinné, max. 100 znakov)"],
    ["E-mail (povinný — jinak ti nemůžeme odpovědět)", "E-mail (povinný — inak ti nemôžeme odpovedať)"],
    ["Našel jsi chybu, máš dotaz, nebo nápad, co zlepšit? Napiš nám — odpovíme na e-mail, který zadáš.",
     "Našiel si chybu, máš otázku alebo nápad, čo zlepšiť? Napíš nám — odpovieme na e-mail, ktorý zadáš."],
    ["Verze 1.18.21 beta", "Verzia 1.18.21 beta"],
    ["📋 Co je nového", "📋 Čo je nové"],
    ["Přečtěte si prosím", "Prečítajte si prosím"],
    ["Zadej rodičovský PIN", "Zadaj rodičovský PIN"],
    ["Tahle část je jen pro rodiče. Trénink ani tahák zamčené nejsou — dítě se k nim dostane bez PINu.",
     "Táto časť je len pre rodičov. Tréning ani ťahák zamknuté nie sú — dieťa sa k nim dostane bez PINu."],
    ["Tohle není správný PIN, nic se neděje. Zbývají 4 pokusy do krátké pauzy.",
     "Toto nie je správny PIN, nič sa nedeje. Zostávajú 4 pokusy do krátkej prestávky."],
    ["Moje adresa a důležitá čísla", "Moja adresa a dôležité čísla"],
    ["Tohle si můžeš přečíst i při skutečném volání.", "Toto si môžeš prečítať aj pri skutočnom volaní."],
    ["Bezpečně se Samem — trénink volání pomoci", "Bezpečne so Samom — tréning volania pomoci"],
    ["Výchozí jazyk aplikace", "Predvolený jazyk aplikácie"],
    ["Tísňová čísla 112, 150, 155 a 158 jsou v obou jazycích stejná.",
     "Tiesňové čísla 112, 150, 155 a 158 sú v oboch jazykoch rovnaké."],
    ["Která témata se ukazují v Tréninku. Zapnutá témata dítě vidí, vypnutá zůstanou schovaná.",
     "Ktoré témy sa ukazujú v Tréningu. Zapnuté témy dieťa vidí, vypnuté zostanú skryté."],
  ];
  for (const [cs, sk] of cases) assert.equal(translateSk(cs), sk, cs);
  // Žádný český hybrid ve výstupech.
  for (const [cs] of cases) {
    assert.ok(!/Naučím te|znakú|nemúžeme|Zbývají|krátké pauzy|dúležitá|skutečném volanie/.test(translateSk(cs)), cs);
  }
});

test("1.18.21 i18n: Linka detskej istoty, česká Rodičovská linka, písně česky, titulek", () => {
  assert.equal(translateSk("Jak mluvit s Linkou bezpečí"), "Ako hovoriť s Linkou detskej istoty");
  assert.equal(translateSk("Konzultant Linky bezpečí"), "Konzultant Linky detskej istoty");
  assert.equal(translateSk("Pro dospělé: Rodičovská linka"), "Pre dospelých: česká Rodičovská linka");
  assert.equal(
    translateSk("Písničky se zpěvem jsou česky."),
    "Pesničky so spevom sú po česky — slovenská verzia zatiaľ nie je.",
  );
  const i18n = read("src/lib/i18n.ts");
  assert.ok(i18n.includes("document.title = translateSk(document.title)"), "titulek stránky se nepřekládá");
  assert.ok(i18n.includes('document.documentElement.lang = "sk"'), "lang dokumentu se nenastavuje");
  const linka = read("src/components/LinkaBezpeciScreen.tsx");
  assert.ok(linka.includes("Linka detskej istoty"), "SK Linka detskej istoty chybí");
  assert.ok(linka.includes("česká ${LINKA_BEZPECI_INFO.parentLine.name}"), "česká Rodičovská linka neoznačená");
  const songs = read("src/components/SongsScreen.tsx");
  assert.ok(songs.includes("Písničky se zpěvem jsou česky."), "přiznání českých písní chybí");
  const changelog = read("src/components/ChangelogScreen.tsx");
  assert.ok(changelog.includes("formatDate(entry.date)"), "datum changelogu není formátované");
});

test("1.18.21 klient předává jazyk e-mailu (registrace/resend/reset) a evidence souhlasu", () => {
  const serverAi = read("src/lib/serverAi.ts");
  assert.equal(serverAi.split('language === "sk" ? "sk" : "cs"').length - 1, 4);
  const login = read("src/components/settings/account/SettingsAccountLogin.tsx");
  assert.ok(login.includes("form.settings.language"), "jazyk se z nastavení nepředává");
});
