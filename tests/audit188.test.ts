import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SAFETY_GROUPS, SAFETY_STAY_LINE, safetyTipForScenario } from "../src/data/safetyTeaching";
import { SCENARIOS } from "../src/data/scenarios";
import { migrateStoredModel, validateProgress } from "../src/lib/storageValidator";
import { providerInfo } from "../src/lib/aiProviderCatalog";
import { translateSk } from "../src/lib/i18n";
import { badgeDef, evaluateBadges } from "../src/lib/badges";
import { APP_VERSION, APP_VERSION_LABEL, CHANGELOG } from "../src/data/changelog";

/**
 * Verze 1.18.8 — opravy z kompletního auditu 1.18.7 na tabletu
 * (Notion §72): volný hovor jako telefonní hovor, výuková karta
 * místo bezpečnostní brány, migrace uloženého AI modelu,
 * slovenština cache, drobnosti.
 */

const candidates = [process.cwd(), join(dirname(fileURLToPath(import.meta.url)), "..")];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

test("1.18.8 verze", () => {
  assert.equal(APP_VERSION, "1.18.8");
  assert.equal(APP_VERSION_LABEL, "1.18.8 beta");
  assert.ok(CHANGELOG[0].version.startsWith("1.18.8"));
  const pkg = JSON.parse(read("package.json")) as { version: string };
  assert.equal(pkg.version, "1.18.8");
  // Verze v podmínkách z jedné konstanty, ne natvrdo.
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(terms.includes("Verze aplikace: {APP_VERSION_LABEL}"));
  assert.ok(!/Verze aplikace: 1\.18\.\d/.test(terms), "verze v podmínkách je natvrdo");
});

test("1.18.8 bezpečnostní brána je pryč, výuková karta místo ní", () => {
  assert.ok(!existsSync(join(root as string, "src/components/SafetyCard.tsx")), "SafetyCard pořád existuje");
  const dialer = read("src/components/Dialer.tsx");
  assert.ok(!dialer.includes("Jsem v bezpečí"), "brána zůstala v číselníku");
  assert.ok(!dialer.includes("safetyConfirmed"), "stav brány zůstal v číselníku");
  assert.ok(dialer.includes("SafetyTeachingCard"), "výuková karta není v detailu");
  // Číselník se ukazuje hned (žádná podmínka před ním).
  assert.ok(dialer.indexOf("SafetyTeachingCard") < dialer.indexOf("phone-display"));
  // Nikde v UI textech brána nezůstala (komentáře/changelog smí historii zmínit).
  const uiFiles = readdirSync(join(root as string, "src/components"), { recursive: true })
    .filter((f) => String(f).endsWith(".tsx"));
  for (const f of uiFiles) {
    const content = read(join("src/components", String(f)));
    const withoutComments = content.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    assert.ok(!withoutComments.includes("Jsem v bezpečí, chci volat"), `${f}: brána v UI`);
  }
});

test("1.18.8 výuková karta: Ven / Dovnitř / Nahoru + zůstat u zraněného", () => {
  assert.deepEqual(SAFETY_GROUPS.map((g) => g.id), ["ven", "dovnitr", "nahoru"]);
  assert.deepEqual(SAFETY_GROUPS.map((g) => g.title), ["Ven", "Dovnitř", "Nahoru"]);
  const ven = SAFETY_GROUPS[0].text;
  assert.ok(ven.includes("ven") && ven.includes("zvenku") && ven.includes("výtahem"));
  const dovnitr = SAFETY_GROUPS[1].text;
  assert.ok(dovnitr.includes("Bouřka") && dovnitr.includes("uvnitř") && dovnitr.includes("zásuvek"));
  const nahoru = SAFETY_GROUPS[2].text;
  assert.ok(nahoru.includes("Povodeň") && nahoru.includes("nahoru") && nahoru.includes("sklepa"));
  assert.ok(SAFETY_STAY_LINE.includes("zůstaň u něj") && SAFETY_STAY_LINE.includes("155"));
  const all = JSON.stringify(SAFETY_GROUPS) + SAFETY_STAY_LINE;
  assert.ok(!/už jede|už jedou|na cestě/i.test(all), "karta nesmí slibovat příjezd pomoci");
  // Tip na konci scénáře pro požár/plyn/bouřku, ostatní přes safetyAfter.
  assert.ok(safetyTipForScenario("pozar")?.includes("150"));
  assert.ok(safetyTipForScenario("plyn")?.includes("150"));
  assert.ok(safetyTipForScenario("bourka")?.includes("uvnitř"));
  assert.equal(safetyTipForScenario("uraz"), null);
  for (const s of SCENARIOS) {
    assert.ok(safetyTipForScenario(s.id) ?? s.safetyAfter, `${s.id}: chybí tip na konci`);
  }
  const score = read("src/components/ScoreScreen.tsx");
  assert.ok(score.includes("safetyTipForScenario"), "tip není v hodnocení");
  assert.ok(score.includes("Kdy jít do bezpečí"));
  assert.ok(score.includes("Čeká na odborné schválení"), "chybí odznak revize");
  const card = read("src/components/SafetyTeachingCard.tsx");
  assert.ok(card.includes("Čeká na odborné schválení"), "karta nemá odznak revize");
});

test("1.18.8 volný hovor jako telefonní hovor, ne chat", () => {
  const free = read("src/components/FreeCallScreen.tsx");
  assert.ok(free.includes("Tréninkový hovor — nikomu se doopravdy nevolá"), "chybí viditelné jen-trénink");
  assert.ok(free.includes("mic-btn"), "chybí velké tlačítko mikrofonu");
  assert.ok(free.includes("hangup-btn") && free.includes("Zavěsit"), "chybí zavěšení");
  assert.ok(free.includes("✕ Ukončit trénink"), "chybí viditelné ukončení tréninku");
  assert.ok(free.includes("Psát místo mluvení"), "psaní není schované jako záloha");
  assert.ok(free.includes("phone-captions"), "chybí titulky hovoru");
  assert.ok(!free.includes("bubble"), "chatové bubliny zůstaly");
  assert.ok(!free.includes("píše…"), "chatový indikátor psaní zůstal");
  // Stavy hovoru: poslouchám / přemýšlí / mluví.
  assert.ok(free.includes("Poslouchám") && free.includes("přemýšlí") && free.includes("mluví"));
  // Mikrofon přes Web Speech API v jazyce aplikace, vysvětlení zálohy.
  assert.ok(free.includes("listenOnce") && free.includes("speechLang(settings.language)"));
  assert.ok(free.includes("hlasový vstup neumí"), "chybí vysvětlení bez STT");
  assert.ok(free.includes("Mikrofon není povolený"), "chybí vysvětlení bez povolení");
  // Pojistky zůstávají: validace, redakce, fallback, souhrn.
  assert.ok(free.includes("validateFreeCallReply"));
  assert.ok(free.includes("redactForAI"));
  assert.ok(free.includes("FREE_CALL_FALLBACK_REPLY"));
  assert.ok(free.includes("summarizeFreeCall"));
  assert.ok(free.includes("minHeight: 56"), "tlačítko Odeslat není 56 px");
  const styles = read("src/styles.css");
  assert.ok(styles.includes(".mic-btn"), "chybí styly mikrofonu");
  assert.ok(/\.mic-btn[^{]*\{[^}]*min-height: 96px/.test(styles), "mikrofon není velké tlačítko");
});

test("1.18.8 migrace uloženého AI modelu", () => {
  const gemini = providerInfo("gemini");
  assert.ok(gemini);
  // Zastaralý model mimo katalog → výchozí z katalogu.
  assert.equal(migrateStoredModel("gemini", "gemini-2.5-flash", "x"), gemini.defaultModel);
  assert.equal(gemini.defaultModel, "gemini-3.5-flash-lite");
  // Platný model z katalogu zůstává.
  assert.equal(migrateStoredModel("gemini", "gemini-3.6-flash", "x"), "gemini-3.6-flash");
  // Prázdný/chybějící → výchozí.
  assert.equal(migrateStoredModel("gemini", "", "x"), gemini.defaultModel);
  assert.equal(migrateStoredModel("gemini", undefined, "x"), gemini.defaultModel);
  assert.equal(migrateStoredModel("gemini", 42, "x"), gemini.defaultModel);
  // Jiný poskytovatel stejně; vlastní endpoint (volný text) se nemigruje.
  const groq = providerInfo("groq");
  assert.equal(migrateStoredModel("groq", "stary-model", "x"), groq?.defaultModel);
  assert.equal(migrateStoredModel("custom", "muj-model", "x"), "muj-model");
  // Uložení zpět při načtení.
  const storage = read("src/lib/storage.ts");
  assert.ok(storage.includes("saveSettings(validated)"), "migrace se neukládá zpět");
});

test("1.18.8 slovenština: cache nemění výstup", () => {
  const samples = [
    "Vyber, co se stalo:",
    "Volej 112, 150, 155 nebo 158.",
    "Kdy jít do bezpečí",
    "Tréninkový hovor — nikomu se doopravdy nevolá.",
    "Požár nebo zápach plynu — jdi ven z budovy a volej až zvenku.",
    "Když někdo potřebuje pomoc, zůstaň u něj a volej 155.",
    "Zvládl/a jsi to, pomoc bys úspěšně přivolal/a.",
    ...SCENARIOS.map((s) => s.title),
    ...SCENARIOS.map((s) => s.description),
  ];
  for (const sample of samples) {
    const first = translateSk(sample);
    const second = translateSk(sample); // z cache
    assert.equal(second, first, `cache změnila výstup: ${sample}`);
    assert.ok(first.length > 0);
  }
  assert.equal(translateSk("Kdy jít do bezpečí"), "Kedy ísť do bezpečia");
  assert.ok(translateSk("Volej 112").includes("112"));
});

test("1.18.8 drobnosti: odznak 23, Plotna, popis Rodič není doma", () => {
  const def = badgeDef("all-situations");
  assert.ok(def.description.includes("23 situací"), def.description);
  assert.ok(def.howTo.includes("23 situací"), def.howTo);
  const spot = read("src/data/spotDanger185.ts");
  assert.ok(spot.includes("Plotna pálí"), "plotna nemá velké písmeno");
  const rodic = SCENARIOS.find((s) => s.id === "rodic-nedoma");
  assert.equal(rodic?.description, "Jsem doma sám/sama a něco se rozbilo.");
  assert.ok(!JSON.stringify(SCENARIOS).includes("beze změny významu"), "interní poznámka ve scénářích");
  // Reproduktory u odpovědí mají aria-label (web už měl — hlídá se).
  for (const file of ["src/components/CallScreen.tsx", "src/components/LinkaBezpeciScreen.tsx"]) {
    assert.ok(read(file).includes("aria-label={`Přečíst odpověď:"), `${file}: reproduktor bez popisku`);
  }
  const sound = read("src/components/settings/SettingsSound.tsx");
  assert.ok(!sound.includes("říct\"v hovoru"), "chybějící mezera v Zvuk a hovor");
});

test("1.18.8 přehled pokroku: dokončený hovor se počítá", () => {
  // Pokrok po dokončeném hovoru (count 1) projde validací a odznaky ho vidí —
  // na webu přehled čte stejný progress jako odznaky (bug byl jen Android).
  const progress = validateProgress(
    { "dusi-se": { stars: 3, count: 1, skills: { "popsal-situaci": 1 } } },
    SCENARIOS.map((s) => s.id),
  );
  assert.equal(progress["dusi-se"]?.count, 1);
  const earned = evaluateBadges(progress, [], {
    badCount: 0,
    usedRescue: false,
    builtInIds: SCENARIOS.map((s) => s.id),
  });
  assert.ok(earned.includes("first-training"));
  const parents = read("src/components/ParentsScreen.tsx");
  assert.ok(parents.includes("p?.count ?? 0"), "přehled nečte count z pokroku");
  assert.ok(parents.includes("Object.keys(progress).length > 0"), "přehled nepozná neprázdný pokrok");
});
