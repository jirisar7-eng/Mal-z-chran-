import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildFreeCallSystemPrompt } from "../src/lib/freeCall";
import { validateFreeCallReply } from "../src/lib/aiSafety";
import { DISPATCHER_TOPICS, DISPATCHER_REVIEW_TOPIC_IDS } from "../src/lib/dispatcherDb";
import { SCENARIOS } from "../src/data/scenarios";
import { PERSONAS } from "../src/lib/personas";

/**
 * Volný hovor jako hlavní režim + databáze dispečera (1.18.6).
 *
 * Část A návrhu: 14 témat D01–D14, každé pozdrav + 1 úvodní
 * otázka + 8 doptávacích otázek + 5 modelových reakcí. Všech 70
 * reakcí musí projít validátorem validateFreeCallReply jako ok:true
 * (3 reakce z návrhu se musely přeformulovat — viz dispatcherDb.ts).
 * Část B: všech 90 odpovědí dispečera v nových krocích scénářů
 * musí projít stejným validátorem (3 odpovědi se přeformulovaly).
 * Validátor se neměnil.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

test("1.18.6 databáze: 14 témat, každé 1 úvodní + 8 doptávacích otázek + 5 reakcí", () => {
  assert.equal(DISPATCHER_TOPICS.length, 14);
  assert.deepEqual(
    DISPATCHER_TOPICS.map((t) => t.id),
    ["D01", "D02", "D03", "D04", "D05", "D06", "D07", "D08", "D09", "D10", "D11", "D12", "D13", "D14"],
  );
  let questions = 0;
  let reactions = 0;
  for (const t of DISPATCHER_TOPICS) {
    assert.ok(t.greeting.length > 0, `${t.id}: chybí pozdrav`);
    assert.ok(t.openingQuestion.length > 0, `${t.id}: chybí úvodní otázka`);
    assert.equal(t.followUpQuestions.length, 8, `${t.id}: nemá 8 doptávacích otázek`);
    assert.equal(t.reactions.length, 5, `${t.id}: nemá 5 modelových reakcí`);
    assert.ok(["112", "150", "155", "158"].includes(t.line), `${t.id}: neznámá linka ${t.line}`);
    assert.ok(t.persona.length > 0, `${t.id}: chybí osobnost`);
    questions += 1 + t.followUpQuestions.length;
    reactions += t.reactions.length;
  }
  assert.equal(questions, 126, `databáze nemá 126 otázek (má ${questions})`);
  assert.equal(reactions, 70, `databáze nemá 70 reakcí (má ${reactions})`);
});

test("1.18.6 databáze: 10 témat čeká na odborné schválení", () => {
  assert.deepEqual(DISPATCHER_REVIEW_TOPIC_IDS, [
    "D01", "D02", "D03", "D05", "D07", "D08", "D09", "D12", "D13", "D14",
  ]);
  for (const t of DISPATCHER_TOPICS) {
    assert.equal(t.needsReview, DISPATCHER_REVIEW_TOPIC_IDS.includes(t.id), `${t.id}: nesedí needsReview`);
  }
});

test("1.18.6 validátor: všech 70 modelových reakcí z části A projde jako ok:true", () => {
  let checked = 0;
  for (const t of DISPATCHER_TOPICS) {
    for (const r of t.reactions) {
      const check = validateFreeCallReply(r.reply);
      assert.ok(check.ok, `${t.id} („${r.child}"): reakce neprošla validátorem (${check.reason}): „${r.reply}"`);
      checked += 1;
    }
  }
  assert.equal(checked, 70);
});

test("1.18.6 validátor: všech 90 odpovědí dispečera v nových krocích (část B) projde jako ok:true", () => {
  // Nové kroky jsou vložené za původní krok 1, 2 a 3 — v každém
  // scénáři na indexech 1, 3 a 5. Poznat je podle otázky nejde:
  // některé nové otázky zní stejně jako původní v jiném scénáři
  // („Máš telefon na někoho dospělého?", „Je u tebe ještě někdo
  // doma?", „Kolik lidí je zraněných?"). Původní kroky se nevalidují —
  // jejich schválené odpovědi patří scénářovému režimu.
  let steps = 0;
  let checked = 0;
  for (const s of SCENARIOS.filter((x) => NEW_STEP_QUESTIONS_BY_SCENARIO[x.id])) {
    const expected = NEW_STEP_QUESTIONS_BY_SCENARIO[s.id];
    assert.ok(expected, `neznámý scénář ${s.id}`);
    for (const idx of [1, 3, 5]) {
      const step = s.steps[idx];
      assert.equal(step.question, expected[(idx - 1) / 2], `${s.id}: nový krok na indexu ${idx} má jinou otázku`);
      steps += 1;
      assert.equal(step.options.length, 3, `${s.id}: nový krok „${step.question}" nemá 3 odpovědi`);
      for (const o of step.options) {
        const check = validateFreeCallReply(o.reply);
        assert.ok(check.ok, `${s.id} („${step.question}"): odpověď neprošla validátorem (${check.reason}): „${o.reply}"`);
        checked += 1;
      }
    }
  }
  assert.equal(steps, 30, `nenalezeno 30 nových kroků (nalezeno ${steps})`);
  assert.equal(checked, 90, `neověřeno 90 odpovědí (ověřeno ${checked})`);
});

test("1.18.6 prompt: systémový prompt volného hovoru nese databázi a pořadí protokolu", () => {
  const prompt = buildFreeCallSystemPrompt(PERSONAS.operator112);
  assert.ok(prompt.includes("VOLNÝ hovor"), "prompt: není označený jako volný");
  assert.ok(prompt.includes("Operátor Sam"), "prompt: chybí Operátor Sam");
  assert.ok(prompt.includes("Jen trénink"), "prompt: chybí jen trénink");
  assert.ok(prompt.includes("Nikdy netvrď, že pomoc je na cestě"), "prompt: chybí zákaz simulace pomoci na cestě");
  assert.ok(prompt.includes("Neptej se na jméno, telefon ani e-mail"), "prompt: chybí zákaz osobních údajů");
  assert.ok(
    prompt.includes("Nikdy nedávej zdravotnické pokyny ani postupy první pomoci"),
    "prompt: chybí zákaz zdravotnických pokynů",
  );
  // Pořadí protokolu.
  assert.ok(prompt.includes("co se stalo, pak kde, pak kdo"), "prompt: chybí pořadí protokolu");
  assert.ok(prompt.includes("zůstaň na lince"), "prompt: chybí závěr protokolu");
  // Celá databáze: všechna témata, všechny úvodní otázky a všechny reakce.
  for (const t of DISPATCHER_TOPICS) {
    assert.ok(prompt.includes(t.title), `prompt: chybí téma ${t.id} ${t.title}`);
    assert.ok(prompt.includes(t.openingQuestion), `prompt: chybí úvodní otázka ${t.id}`);
    for (const q of t.followUpQuestions) {
      assert.ok(prompt.includes(q), `prompt: chybí otázka ${t.id}: „${q}"`);
    }
    for (const r of t.reactions) {
      assert.ok(prompt.includes(r.reply), `prompt: chybí reakce ${t.id}: „${r.reply}"`);
    }
  }
});

test("1.18.6 domov: volný hovor je hlavní karta, scénáře až pod ní", () => {
  const home = read("src/components/HomeScreen.tsx");
  assert.ok(home.includes("Zavolat dispečerovi"), "domov: chybí hlavní karta Zavolat dispečerovi");
  assert.ok(home.includes("Trénovat podle scénáře"), "domov: chybí karta Trénovat podle scénáře");
  assert.ok(
    home.indexOf("Zavolat dispečerovi") < home.indexOf("Trénovat podle scénáře"),
    "domov: volný hovor není první karta",
  );
  assert.ok(home.includes("onFreeCall"), "domov: hlavní karta nevede na volný hovor");
  assert.ok(home.includes("aiReady"), "domov: karta neřeší zapnutou AI");
  assert.ok(home.includes("Zapnout AI dispečera") || home.includes("zapni AI dispečera"), "domov: bez AI chybí nabídka zapnutí");
  const app = read("src/App.tsx");
  const homeStart = app.indexOf("<HomeScreen");
  const homeBlock = app.slice(homeStart, app.indexOf("/>", homeStart));
  assert.ok(homeBlock.includes("onFreeCall"), "App: domov není napojený na volný hovor");
  assert.ok(homeBlock.includes("aiReady"), "App: domov nedostává stav AI");
  assert.ok(homeBlock.includes('onAiSettings'), "App: domov bez AI nevede do nastavení AI");
  assert.ok(homeBlock.includes('onTrain={() => setScreen({ name: "train" })'), "App: scénáře nevedou na seznam situací");
});

/** Otázky 30 nových kroků z části B, po scénářích (pořadí: za krok 1, 2, 3). */
const NEW_STEP_QUESTIONS_BY_SCENARIO: Record<string, string[]> = {
  pozar: ["Kde to hoří? V jaké místnosti?", "Vidíš kouř? Je v bytě hodně kouře?", "Je u tebe někdo dospělý?"],
  uraz: ["Co se mu stalo? Spadl, nebo se udeřil?", "Kolik lidí je zraněných?", "Bolí ho něco? Co ho bolí?"],
  bezvedomi: [
    "Co se stalo předtím? Spadl? Bylo mu špatně?",
    "Mluví s tebou? Reaguje, když na něj promluvíš?",
    "Hýbe se mu hrudník? Slyšíš, jak dýchá?",
  ],
  ztraceny: [
    "Vidíš nějaký obchod, zastávku, nebo ceduli s názvem ulice?",
    "Víš, kam jsi šel/šla? Odkud jsi přišel/přišla?",
    "Je ti zima? Jsi v pořádku?",
  ],
  nehoda: ["Co se srazilo? Auto s kolem, nebo dvě auta?", "Kolik lidí je zraněných?", "Krvácí někdo?"],
  cizinec: ["Zvoní pořád? Slyšíš ho?", "Víš, kdo to je? Znáš ho?", "Máš telefon na někoho dospělého?"],
  popalenina: [
    "Čím se opařil? Horkou vodou, nebo něčím jiným?",
    "Jak velká je ta popálenina? Jako dlaň, nebo větší?",
    "Je ten člověk při vědomí? Mluví s tebou?",
  ],
  krvaceni: ["Odkud teče krev? Z ruky, z nohy, nebo odjinud?", "Kolik lidí je zraněných?", "Dýchá? Hýbe se mu hrudník?"],
  plyn: ["Kde je cítit plyn? V kuchyni, nebo jinde?", "Otevřel/a jsi okno?", "Máš u sebe telefon?"],
  "rodic-nedoma": ["Co se rozbilo? Řekni mi to.", "Je u toho něco nebezpečného? Třeba voda u elektřiny, nebo střepy na zemi?", "Je u tebe ještě někdo doma?"],
};
