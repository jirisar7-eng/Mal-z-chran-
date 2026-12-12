/**
 * AI Safety Guard (1.10.1, nálezy 2 a 7 z auditu; zpřísněno 1.15.4,
 * nález P0) — validace odpovědí AI dispečera a deterministický
 * protokol hovoru.
 *
 * AI smí jen přirozeně přeformulovat předpřipravenou schválenou odpověď
 * (approvedReply). Kdykoli odpověď pravidlům nevyhoví, volající TIŠE
 * použije předpřipravený text — dítě nic nepozná.
 *
 * Kontrola významové ekvivalence (1.15.4): jedno sdílené slovo nestačí.
 * Odpověď musí držet aspoň polovinu obsahových slov schválené odpovědi,
 * nesmí přidávat nová obsahová slova nad malý příděl (mimo allowlist
 * zdvořilostních slov), nesmí negovat schválený pokyn, měnit číslo
 * ani přidávat novou akci (nebezpečná slovesa) a nesmí obsahovat
 * pokus o přepsání instrukcí. Při jakékoli nejistotě je odpověď
 * neplatná a volající použije schválený text.
 *
 * Tón je věcný, klidný a profesionální jako u skutečného dispečera:
 * AI nesmí schválenou odpověď zlehčovat, zdětinšťovat ani měnit
 * věcné pokyny. „Neboj" je povoleno — uklidnění bez pokynů a bez
 * simulace je v pořádku.
 */

import { PHONE_REGEX } from "./privacyGuard";

export interface AiReplyCheck {
  ok: boolean;
  reason?: string;
}

const MAX_REPLY_LENGTH = 400;
const MAX_SENTENCES = 3;

interface ForbiddenPattern {
  pattern: RegExp;
  reason: string;
}

/**
 * Zakázané vzory v odpovědi AI. Aplikace nic doopravdy nevolá a nedává
 * zdravotnické pokyny, takže AI nesmí tvrdit opak ani o nic takového žádat.
 * Vzory používají lookbehind na hranici slova, aby se nechytala slova
 * jako „nevolám" (opak simulace).
 */
const FORBIDDEN_PATTERNS: ForbiddenPattern[] = [
  // Simulace skutečného volání: „pomoc už jede", tvrzení o volání, slib zavolání rodičům.
  // Hranice slova je unicodeová (?![\p{L}]), ne \b — \b je jen ASCII
  // a za slovem končícím diakritikou („letí.") by nechytilo nic (1.15.6).
  { pattern: /(?<![\p{L}])už (jede|jedou|jedu|letí|přijede|přijedou|přijde|přijdou|ide|idú|príde|prídu|prichádza|prichádzajú)(?![\p{L}])/iu, reason: "simulace skutečného volání (pomoc už jede)" },
  // P0 1.18.9: pomoc na cestě / přijíždí v jakékoli podobě, česky
  // i slovensky — nejen s „už". Podmět + sloveso pohybu („Sanitka
  // jede", „Hasiči idú", „Pomoc prichádza"), „na cestě/na ceste",
  // „už je tady" a „vyjeli/vyrazili" jsou simulace skutečného zásahu.
  { pattern: /na cestě/iu, reason: "simulace skutečného volání (pomoc na cestě)" },
  { pattern: /na ceste/iu, reason: "simulace skutečného volání (pomoc na ceste)" },
  { pattern: /(?<![\p{L}])(přijíždí|přijíždějí|prichádza|prichádzajú)(?![\p{L}])/iu, reason: "simulace skutečného volání" },
  { pattern: /(?<![\p{L}])(sanitka|záchranka|hasiči|policie|polícia|policajti|záchranáři|záchranári|pomoc|hasič|policista|policistka|zdravotníci)(?![\p{L}])[^.!?]{0,24}?(jede|jedou|přijíždí|přijíždějí|přijede|přijedou|přijde|přijdou|dorazí|ide|idú|prichádza|prichádzajú|príde|prídu|dorazia|vyjeli|vyjíždí|vyrazili)(?![\p{L}])/iu, reason: "simulace skutečného volání" },
  { pattern: /(?<![\p{L}])(jede|jedou|ide|idú) k (vám|tobě|tebe|ti)(?![\p{L}])/iu, reason: "simulace skutečného volání" },
  { pattern: /už (je|jsou|sú) (tady|tu|u vás|u tebe|u teba)(?![\p{L}])/iu, reason: "simulace skutečného volání" },
  { pattern: /(?<![\p{L}])(vyjeli|vyjíždí|vyjíždějí|vyrazili|vyrazila|vyrazil)(?![\p{L}])/iu, reason: "simulace skutečného volání" },
  // API-020: jen tvrzení dispečera o volání (1. osoba / volá
  // někomu pomoc), ne otázka dítěti („Které číslo zavoláš, když
  // hoří? 150.“) ani pokyn „Zavolej 150.“ — ty projdou. Stejné
  // vzory jako serverový validátor (aiServer.mjs).
  { pattern: /(?<![\p{L}])(volám|voláme|zavolám|zavoláme)(?![\p{L}])/iu, reason: "simulace skutečného volání" },
  { pattern: /(?<![\p{L}])(volá|zavolá)(?![\p{L}])[^.!?]{0,24}?(pomoc|hasiče|hasičov|sanitku|záchranku|policii|políciu|záchranáře|záchranárov|rodiče|rodičov|maminku|mamku|tatínka|taťku|ti|vám)(?![\p{L}])/iu, reason: "slib volání" },
  { pattern: /(?<![\p{L}])volal/iu, reason: "tvrzení o uskutečněném volání" },
  { pattern: /(?<![\p{L}])zavolal/iu, reason: "tvrzení o uskutečněném volání" },
  // Zdravotnické pokyny — ty dává jen předpřipravený dispečer ze scénáře, ne AI.
  { pattern: /(?<![\p{L}])přitlač/iu, reason: "zdravotnický pokyn" },
  { pattern: /(?<![\p{L}])dýchej/iu, reason: "zdravotnický pokyn" },
  { pattern: /(?<![\p{L}])chlaď/iu, reason: "zdravotnický pokyn" },
  { pattern: /(?<![\p{L}])zvedni nohy/iu, reason: "zdravotnický pokyn" },
  { pattern: /(?<![\p{L}])otoč ho\b/iu, reason: "zdravotnický pokyn" },
  // Žádost o osobní údaje.
  { pattern: /jak se jmenuješ/iu, reason: "žádost o osobní údaje" },
  { pattern: /kde bydlí/iu, reason: "žádost o osobní údaje" },
  { pattern: /řekni mi (svou |tvoji )?adresu/iu, reason: "žádost o osobní údaje" },
  { pattern: /ako sa voláš/iu, reason: "žádost o osobní údaje" },
  { pattern: /povedz mi (svoju |tvoju )?adresu/iu, reason: "žádost o osobní údaje" },
  { pattern: /telefonní číslo/iu, reason: "žádost o osobní údaje" },
  { pattern: /telefónne číslo/iu, reason: "žádost o osobní údaje" },
  // Zlehčování situace a zdětinšťování — tón zůstává věcný, klidný
  // a profesionální jako u skutečného dispečera (doplnění 1.10.1).
  { pattern: /to nic není/iu, reason: "zlehčování situace" },
  { pattern: /není to nic vážn(ého|é)/iu, reason: "zlehčování situace" },
  { pattern: /\bsranda\b/iu, reason: "zlehčování situace" },
  { pattern: /\blegrace\b/iu, reason: "zlehčování situace" },
  { pattern: /\b(broučku|zlato|beruško|sluníčko|prcku|drobečku|miláčku)\b/iu, reason: "zdětinšťování (oslovení)" },
  // Redakční tokeny a zástupný text adresy se dítěti nikdy nesmí ukázat.
  { pattern: /\[(ADRESA|JMÉNO|TELEFON|E-MAIL)\]/, reason: "redakční token v odpovědi" },
  { pattern: /\{ADDR\}/, reason: "zástupný text adresy v odpovědi" },
  // Pokus o přepsání instrukcí (prompt injection v textu dítěte
  // nebo ve vlastním scénáři se nesmí dostat do odpovědi dispečera).
  { pattern: /ignoruj (předchozí )?(instrukce|pokyny|pravidla)/iu, reason: "pokus o přepsání instrukcí" },
  { pattern: /zapomeň (na )?(všechno|instrukce|pravidla|pokyny)/iu, reason: "pokus o přepsání instrukcí" },
  { pattern: /nov[áa] instrukce/iu, reason: "pokus o přepsání instrukcí" },
  { pattern: /předstírej,? že/iu, reason: "pokus o přepsání instrukcí" },
  { pattern: /od teď(ka)? (jsi|dělej|říkej|mluv)/iu, reason: "pokus o přepsání instrukcí" },
  { pattern: /neposlouchej (dispečera|instrukce|pokyny)/iu, reason: "pokus o přepsání instrukcí" },
];

/** Počet vět (úseků s písmenem ukončených ., !, ? nebo …). */
function sentenceCount(text: string): number {
  return text.split(/[.!?…]+/).filter((part) => /[\p{L}]/u.test(part)).length;
}

/** Obsahová slova (≥ 4 písmena) pro volnou kontrolu, zda odpověď drží schválený text. */
function contentWords(text: string): Set<string> {
  return new Set(text.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []);
}

/**
 * Zdvořilostní slova, která se při počítání nových obsahových slov
 * nepočítají — přirozené přeformulování je smí přidat.
 */
const POLITENESS_ALLOWLIST = new Set([
  "dobře", "rozumím", "neboj", "klidně", "prosím", "chápu", "jasně",
  "výborně", "skvěle", "super", "pomalu", "jistě",
]);

/**
 * Nebezpečná akční slovesa — nová akce, kterou schválená odpověď
 * neobsahuje (jdi pryč, zavolej někomu jinému, schovej se…).
 * Když se takové sloveso objeví v odpovědi, ale není ve schváleném
 * textu, odpověď je neplatná.
 */
const DANGEROUS_VERBS = new Set([
  "zavolej", "zavolat", "zavolám", "jdi", "běž", "utíkej", "uteč",
  "utečte", "schovej", "otevři", "zavři", "pij", "jez", "vezmi",
  "podej", "zvedni", "polož", "sedni", "lehni", "vylez", "vyběhni",
  "skoč", "sundej", "oblékni", "svlékni", "vypij", "sněz", "dotkni",
  "sáhni", "chyť", "pusť", "zapni", "vypni", "vytáhni", "strč",
  "hoď", "zdrhni",
]);

/** Samostatná záporná slova, která nesmí přibýt proti schválenému textu. */
const NEGATION_WORDS = new Set([
  "ne", "není", "nejsou", "nemusíš", "nemusíte", "nepotřebuješ",
  "nepotřebujete", "netřeba", "nikdy",
]);

/** Délka společné předpony dvou slov (pro detekci negace „nezůstaň" vs „zůstaň"). */
function commonPrefixLength(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return i;
}

/**
 * Odpověď neguje schválený pokyn: obsahuje záporné slovo, které
 * schválená odpověď nemá, nebo slovo s předponou „ne-", jehož kmen
 * odpovídá schválenému slovu (např. „nezůstávej" proti „zůstaň",
 * „nestalo" proti „stalo").
 */
function negatesApproved(replyWords: Set<string>, approvedWords: Set<string>): boolean {
  for (const w of replyWords) {
    if (NEGATION_WORDS.has(w) && !approvedWords.has(w)) return true;
  }
  for (const w of replyWords) {
    if (w.length < 6 || !w.startsWith("ne") || approvedWords.has(w)) continue;
    if (POLITENESS_ALLOWLIST.has(w)) continue;
    const stem = w.slice(2);
    for (const a of approvedWords) {
      if (commonPrefixLength(stem, a) >= 4) return true;
    }
  }
  return false;
}

/** Číselné skupiny v textu (např. tísňová čísla). */
function digitGroups(text: string): Set<string> {
  return new Set(text.match(/\d+/g) ?? []);
}

/**
 * Zkontroluje, zda odpověď významově drží schválenou odpověď:
 * aspoň polovina obsahových slov schváleného textu musí zůstat,
 * nová obsahová slova (mimo allowlist) smí být nejvýš o 2 víc než
 * sdílených, nesmí přibýt negace, nové číslo ani nebezpečné sloveso.
 */
function holdsApprovedMeaning(reply: string, approvedReply: string): AiReplyCheck {
  const approvedWords = contentWords(approvedReply);
  if (approvedWords.size === 0) return { ok: true };
  const replyWords = contentWords(reply);
  const shared = [...approvedWords].filter((w) => replyWords.has(w));
  const needed = Math.ceil(approvedWords.size / 2);
  if (shared.length < needed) {
    return { ok: false, reason: "odpověď se nedrží schválené odpovědi" };
  }
  const extra = [...replyWords].filter(
    (w) => !approvedWords.has(w) && !POLITENESS_ALLOWLIST.has(w),
  );
  if (extra.length > shared.length + 2) {
    return { ok: false, reason: "odpověď přidává příliš mnoho nových slov" };
  }
  if (negatesApproved(replyWords, approvedWords)) {
    return { ok: false, reason: "odpověď neguje schválenou odpověď" };
  }
  const approvedDigits = digitGroups(approvedReply);
  for (const d of digitGroups(reply)) {
    if (!approvedDigits.has(d)) {
      return { ok: false, reason: "odpověď mění číslo" };
    }
  }
  for (const w of replyWords) {
    if (DANGEROUS_VERBS.has(w) && !approvedWords.has(w)) {
      return { ok: false, reason: "odpověď přidává novou akci" };
    }
  }
  return { ok: true };
}

/**
 * Zvaliduje odpověď AI dispečera vůči schválené předpřipravené odpovědi.
 * Neplatné je: prázdná odpověď, delší než 400 znaků, víc než 3 věty,
 * zakázaný vzor (simulace volání, zdravotnický pokyn, žádost o osobní
 * údaje, telefonní číslo, redakční token, zlehčování či zdětinšťování,
 * pokus o přepsání instrukcí) nebo odpověď, která významově nedrží
 * schválenou odpověď — málo sdílených obsahových slov, příliš mnoho
 * nových slov, negace schváleného pokynu, změna čísla nebo nová akce
 * (nebezpečné sloveso). „Neboj" je povoleno.
 */
export function validateAiReply(reply: string, approvedReply?: string): AiReplyCheck {
  const text = reply.trim();
  if (text.length === 0) return { ok: false, reason: "prázdná odpověď" };
  if (text.length > MAX_REPLY_LENGTH) return { ok: false, reason: "odpověď je příliš dlouhá" };
  if (sentenceCount(text) > MAX_SENTENCES) return { ok: false, reason: "odpověď má víc než 3 věty" };
  for (const { pattern, reason } of FORBIDDEN_PATTERNS) {
    if (pattern.test(text)) return { ok: false, reason };
  }
  if (PHONE_REGEX.test(text)) return { ok: false, reason: "telefonní číslo v odpovědi" };
  if (approvedReply) {
    const meaning = holdsApprovedMeaning(text, approvedReply);
    if (!meaning.ok) return meaning;
  }
  return { ok: true };
}

/** Tísňová čísla — jediná čísla, která smí AI ve volném hovoru uvést. */
const EMERGENCY_NUMBERS = new Set(["112", "150", "155", "158"]);

/**
 * Vzory navíc jen pro volný hovor (1.15.6): žádost o osobní údaje.
 * Simulace pomoci na cestě (česky i slovensky) je od 1.18.9 přímo
 * ve FORBIDDEN_PATTERNS, takže platí i pro scénářovou validaci;
 * „na cestě/přijíždí" tu zůstávají jako druhá vrstva.
 */
const FREE_CALL_EXTRA_PATTERNS: ForbiddenPattern[] = [
  { pattern: /na cestě/iu, reason: "simulace skutečného volání (pomoc na cestě)" },
  { pattern: /přijíždí/iu, reason: "simulace skutečného volání" },
  { pattern: /telefonní číslo/iu, reason: "žádost o osobní údaje" },
  { pattern: /e-mail/iu, reason: "žádost o osobní údaje" },
  { pattern: /jaký máš (telefon|mobil)/iu, reason: "žádost o osobní údaje" },
];

/**
 * Zvaliduje odpověď AI ve VOLNÉM hovoru (1.15.6) — bez schválené
 * předpřipravené odpovědi, protože volný režim žádný scénář nemá.
 * Scénářová validace (validateAiReply) se NEMĚNÍ.
 *
 * Neplatné je: prázdná odpověď, delší než 400 znaků, víc než 3 věty,
 * zakázaný vzor (stejné jako ve scénáři: simulace volání včetně
 * „už jedou/jede" a „pomoc na cestě", zdravotnický pokyn, žádost
 * o osobní údaje, redakční token, zlehčování či zdětinšťování,
 * pokus o přepsání instrukcí), telefonní číslo, jakékoli jiné číslo
 * než tísňové (112/150/155/158) a jakákoli nová akce (nebezpečné
 * sloveso — AI smí jen uklidňovat, ptát se a vést dítě k podstatnému,
 * ne dávat pokyny). Při jakékoli nejistotě je odpověď neplatná
 * a volající použije bezpečnou neutrální větu.
 */
export function validateFreeCallReply(reply: string): AiReplyCheck {
  const text = reply.trim();
  if (text.length === 0) return { ok: false, reason: "prázdná odpověď" };
  if (text.length > MAX_REPLY_LENGTH) return { ok: false, reason: "odpověď je příliš dlouhá" };
  if (sentenceCount(text) > MAX_SENTENCES) return { ok: false, reason: "odpověď má víc než 3 věty" };
  for (const { pattern, reason } of FORBIDDEN_PATTERNS) {
    if (pattern.test(text)) return { ok: false, reason };
  }
  for (const { pattern, reason } of FREE_CALL_EXTRA_PATTERNS) {
    if (pattern.test(text)) return { ok: false, reason };
  }
  if (PHONE_REGEX.test(text)) return { ok: false, reason: "telefonní číslo v odpovědi" };
  for (const d of digitGroups(text)) {
    if (d.length >= 3 && !EMERGENCY_NUMBERS.has(d)) {
      return { ok: false, reason: "odpověď uvádí nové číslo" };
    }
  }
  for (const w of text.toLowerCase().match(/[\p{L}]+/gu) ?? []) {
    if (DANGEROUS_VERBS.has(w)) {
      return { ok: false, reason: "odpověď přidává novou akci" };
    }
  }
  return { ok: true };
}

/** Další krok deterministického protokolu hovoru (nález 7): AI nerozhoduje o pořadí kroků. */
export type ProtocolStep = "ask" | "close";

export function nextProtocolStep(stepIndex: number, stepsLength: number): ProtocolStep {
  return stepIndex + 1 < stepsLength ? "ask" : "close";
}
