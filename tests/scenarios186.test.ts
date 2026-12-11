import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SCENARIOS } from "../src/data/scenarios";
import { DISPATCHER_TOPICS } from "../src/lib/dispatcherDb";
import { validateScenarios } from "../src/lib/scenarioValidator";
import { APP_VERSION, APP_VERSION_LABEL, CHANGELOG } from "../src/data/changelog";

/**
 * Rozšíření scénářů, odznaky a verzování (1.18.6).
 *
 * Každý z 10 scénářů má 7 kroků (původní 4 + 3 nové z části B,
 * vložené za krok 1, 2 a 3, v původním pořadí). Nové kroky mají
 * max. 3 odpovědi a jen stávající tagy dovedností. 21 nových kroků
 * (B01, B02, B03, B05, B07, B08, B09) čeká na odborné schválení
 * a nese odznak v seznamu i v hovoru. Krok 3 „Ztratil jsem se"
 * (2 odpovědi) se nemění.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

/** Původní otázky kroků 1–4 (pořadí se rozšířením nesmí změnit). */
const ORIGINAL_QUESTIONS: Record<string, string[]> = {
  pozar: ["Dobrý den, tísňová linka 150, hasiči. Co se stalo?", "Kde to hoří? Řekni mi adresu.", "Je v domě ještě někdo?", "Jsi v bezpečí? Jdi ven a zůstaň venku. Zvládneš to?"],
  uraz: ["Dobrý den, tísňová linka 155, záchranka. Co se stalo?", "Kde jste? Řekni mi adresu nebo místo.", "Krvácí hodně?", "Je ten člověk při vědomí? Mluví s tebou?"],
  bezvedomi: ["Dobrý den, tísňová linka 155, záchranka. Co se stalo?", "Kde jste? Řekni mi adresu.", "Dýchá? Polož ucho k ústům a poslouchej.", "Jsi u ní sám/sama?"],
  ztraceny: ["Dobrý den, tísňová linka 158, policie. Co se stalo?", "Kde jsi? Co vidíš kolem sebe?", "Máš u sebe telefon?", "Zůstaň na místě, nikam nechoď. Rozumíš?"],
  nehoda: ["Dobrý den, tísňová linka 155, záchranka. Co se stalo?", "Kde se to stalo? Řekni mi ulici nebo místo.", "Je cyklista při vědomí? Mluví?", "Jsi v bezpečí? Nestůj na silnici, jdi na chodník."],
  cizinec: ["Dobrý den, tísňová linka 158, policie. Co se stalo?", "Kde bydlíš? Řekni mi adresu.", "Zamkl/a jsi dveře?", "Je u tebe ještě někdo doma?"],
  popalenina: ["Dobrý den, tísňová linka 155, záchranka. Co se stalo?", "Kde jste? Řekni mi adresu.", "Kde ho to pálí? Je to na ruce, nebo jinde?", "Chlaď mu to studenou vodou a zůstaň u něj. Zvládneš to?"],
  krvaceni: ["Dobrý den, tísňová linka 155, záchranka. Co se stalo?", "Kde jste? Řekni mi adresu nebo místo.", "Přitlač mu na ránu kapesník a drž ho tam. Teče krev pořád hodně?", "Je ten člověk při vědomí? Mluví s tebou?"],
  plyn: ["Dobrý den, tísňová linka 150, hasiči. Co se stalo?", "Kde to je? Řekni mi adresu.", "Jsi venku? Nezůstávej uvnitř.", "Je v domě ještě někdo?"],
  "rodic-nedoma": ["Dobrý den, tísňová linka 112. Co se stalo?", "Kde bydlíš? Řekni mi adresu.", "Nesahej na to. Jsi v bezpečí?", "Máš telefon na někoho dospělého?"],
};

const ALLOWED_SKILLS = new Set(["popsal-situaci", "uvedl-adresu", "overil-dech-vedomi", "sel-do-bezpeci"]);

/** Scénáře, jejichž nové kroky čekají na odborné schválení (3 kroky v každém). */
const REVIEW_SCENARIOS = ["pozar", "uraz", "bezvedomi", "nehoda", "popalenina", "krvaceni", "plyn"];

test("1.18.6 scénáře: každý má 7 kroků, původní 4 kroky ve stejném pořadí", () => {
  assert.equal(SCENARIOS.length, 23);
  for (const s of SCENARIOS.filter((x) => ORIGINAL_QUESTIONS[x.id])) {
    assert.equal(s.steps.length, 7, `${s.id}: nemá 7 kroků (má ${s.steps.length})`);
    const original = ORIGINAL_QUESTIONS[s.id];
    assert.ok(original, `neznámý scénář ${s.id}`);
    // Původní kroky jsou teď na indexech 0, 2, 4, 6.
    for (let i = 0; i < 4; i += 1) {
      assert.equal(s.steps[i * 2].question, original[i], `${s.id}: původní krok ${i + 1} se posunul nebo změnil`);
    }
    for (const step of s.steps) {
      assert.ok(step.options.length >= 2 && step.options.length <= 3, `${s.id}: krok „${step.question}" nemá 2–3 odpovědi`);
      if (step.skill) {
        assert.ok(ALLOWED_SKILLS.has(step.skill), `${s.id}: nový tag dovednosti ${step.skill}`);
      }
    }
  }
  assert.deepEqual(validateScenarios(SCENARIOS), [], "scénáře po rozšíření neprojdou validací");
});

test("1.18.6 scénáře: krok 3 „Ztratil jsem se“ se nemění (pořád 2 odpovědi)", () => {
  const ztraceny = SCENARIOS.find((s) => s.id === "ztraceny");
  assert.ok(ztraceny);
  // Původní krok 3 je po rozšíření na indexu 4.
  assert.equal(ztraceny.steps[4].question, "Máš u sebe telefon?");
  assert.equal(ztraceny.steps[4].options.length, 2);
  assert.equal(ztraceny.steps[4].pendingReview, undefined);
});

test("1.18.6 odznaky: 21 nových kroků čeká na odborné schválení, zbytek ne", () => {
  const NEW_MEDICAL = ["dusi-se", "topi-se", "alergie", "zlomenina", "zachvat", "otrava", "kousnuti", "porezani"];
  let pending = 0;
  for (const s of SCENARIOS) {
    const pendingInScenario = s.steps.filter((step) => step.pendingReview === true);
    if (REVIEW_SCENARIOS.includes(s.id)) {
      assert.equal(pendingInScenario.length, 3, `${s.id}: nemá 3 kroky čekající na schválení`);
      // Označené jsou právě nové kroky (indexy 1, 3, 5).
      for (const idx of [1, 3, 5]) {
        assert.equal(s.steps[idx].pendingReview, true, `${s.id}: nový krok na indexu ${idx} není označený`);
      }
    } else if (NEW_MEDICAL.includes(s.id)) {
      assert.ok(pendingInScenario.length > 0, `${s.id}: nový zdravotnický scénář nemá označené kroky`);
    } else {
      assert.equal(pendingInScenario.length, 0, `${s.id}: nemá mít žádný krok čekající na schválení`);
    }
    pending += pendingInScenario.length;
  }
  assert.equal(pending, 52, `celkem nemá být 52 označených kroků (21 z 1.18.6 + 31 nových, je ${pending})`);
});

test("1.18.6 odznaky: seznam situací i hovor ukazují odznak u označených kroků", () => {
  const list = read("src/components/ScenarioList.tsx");
  assert.ok(list.includes("ReviewBadge"), "ScenarioList: nepoužívá ReviewBadge");
  assert.ok(list.includes("pendingReview"), "ScenarioList: nepozná kroky čekající na schválení");
  const call = read("src/components/CallScreen.tsx");
  assert.ok(call.includes("ReviewBadge"), "CallScreen: nepoužívá ReviewBadge");
  assert.ok(call.includes("step?.pendingReview"), "CallScreen: neukazuje odznak u aktuálního kroku");
  assert.ok(call.includes("totalSteps = scenario.steps.length + 1"), "CallScreen: proužek není vytočení + otázky");
});

test("1.18.6 nápověda: volný hovor jako hlavní režim a 7 kroků ve scénářích", () => {
  const help = read("src/components/help/HelpTraining.tsx");
  assert.ok(help.includes("Volný hovor s AI dispečerem"), "HelpTraining: chybí volný hovor");
  assert.ok(help.includes("Hlavní režim tréninku"), "HelpTraining: volný hovor není hlavní režim");
  assert.ok(help.includes("7 kroků"), "HelpTraining: chybí 7 kroků ve scénářích");
  assert.ok(help.includes("nehodnotí"), "HelpTraining: chybí, že se volný hovor nehodnotí");
  assert.ok(help.includes("bez AI"), "HelpTraining: chybí, že volný hovor bez AI nejde");
  const freeCall = read("src/components/FreeCallScreen.tsx");
  assert.ok(freeCall.includes("Tréninkový hovor"), "FreeCallScreen: chybí podoba telefonního hovoru (1.18.8)");
});

test("1.18.6 nový obsah: žádné VPS, žádné konkrétní osoby, žádné „už jede/jedou“", () => {
  const forbiddenPerson = /brášk|babičk|mamk|taťk|kamarád|sourozenec/i;
  const goes = /už jede|už jedou/i;
  // Nový obsah = databáze dispečera + nové kroky scénářů (indexy 1, 3, 5).
  const texts: string[] = [];
  const collect = (v: unknown): void => {
    if (typeof v === "string") texts.push(v);
    else if (Array.isArray(v)) for (const x of v) collect(x);
    else if (typeof v === "object" && v !== null) {
      for (const x of Object.values(v as Record<string, unknown>)) collect(x);
    }
  };
  collect(DISPATCHER_TOPICS);
  for (const s of SCENARIOS) {
    for (const idx of [1, 3, 5]) collect(s.steps[idx]);
  }
  assert.ok(texts.length > 0, "nový obsah je prázdný");
  for (const t of texts) {
    assert.ok(!forbiddenPerson.test(t), `nový obsah: zakázaná osoba: „${t}"`);
    assert.ok(!goes.test(t), `nový obsah: „už jede/jedou": „${t}"`);
  }
  // „VPS" nesmí být nikde v src/.
  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const e of readdirSync(dir)) {
      const p = join(dir, e);
      if (statSync(p).isDirectory()) out.push(...walk(p));
      else if (/\.(ts|tsx|css)$/.test(e)) out.push(p);
    }
    return out;
  };
  for (const f of walk(join(root as string, "src"))) {
    assert.ok(!readFileSync(f, "utf8").includes("VPS"), `${f}: obsahuje „VPS"`);
  }
});

test("1.18.6 verze: 1.18.6 všude, SHA-256 APK prázdné (doplní se po buildu)", () => {
  assert.equal(APP_VERSION, "1.18.8");
  assert.equal(APP_VERSION_LABEL, "1.18.8 beta");
  assert.ok(CHANGELOG.some((e) => e.version === "1.18.6 beta"), "changelog.ts: chybí záznam 1.18.6 beta");
  const entry = CHANGELOG.find((e) => e.version === "1.18.6 beta");
  assert.equal(entry?.date, "2026-12-11");
  assert.ok(entry && entry.changes.length >= 5, "changelog.ts: záznam 1.18.6 má málo položek");
  const pkg = JSON.parse(read("package.json")) as { version: string };
  assert.equal(pkg.version, "1.18.8");
  const versionJson = JSON.parse(read("version.json")) as { version: string; versionCode: number };
  assert.equal(versionJson.version, "1.18.7");
  assert.equal(versionJson.versionCode, 23);
  const apk = read("src/components/DownloadApkScreen.tsx");
  assert.ok(apk.includes('APK_VERSION = "1.18.7"'), "DownloadApkScreen: chybí APK_VERSION 1.18.6");
  assert.ok(apk.includes('versionName: "1.18.7"'), "DownloadApkScreen: chybí versionName 1.18.6");
  assert.ok(apk.includes("versionCode: 23"), "DownloadApkScreen: chybí versionCode 22");
  assert.ok(apk.includes('fileSha256: "904d5a9e0f3a90283dc979afa2cfc19740ab27a3be41a1ee7cbc080ba3c4ab9b"'), "DownloadApkScreen: fileSha256 je SHA-256 APK 1.18.6");
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(terms.includes("APP_VERSION_LABEL"), "TermsScreen: chybí verze 1.18.6 beta");
  const md = read("CHANGELOG.md");
  assert.ok(md.includes("## 1.18.6 beta"), "CHANGELOG.md: chybí sekce 1.18.6 beta");
});
