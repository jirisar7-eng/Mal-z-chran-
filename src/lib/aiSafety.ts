/**
 * AI Safety Guard (1.10.1, nálezy 2 a 7 z auditu) — validace odpovědí
 * AI dispečera a deterministický protokol hovoru.
 *
 * AI smí jen přirozeně přeformulovat předpřipravenou schválenou odpověď
 * (approvedReply). Kdykoli odpověď pravidlům nevyhoví, volající TIŠE
 * použije předpřipravený text — dítě nic nepozná.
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
  { pattern: /(?<![\p{L}])už (jede|jedou|jedu|letí|přijede|přijedou)\b/iu, reason: "simulace skutečného volání (pomoc už jede)" },
  { pattern: /(?<![\p{L}])volá\w*/iu, reason: "simulace skutečného volání" },
  { pattern: /(?<![\p{L}])volal/iu, reason: "tvrzení o uskutečněném volání" },
  { pattern: /(?<![\p{L}])zavolal/iu, reason: "tvrzení o uskutečněném volání" },
  { pattern: /(?<![\p{L}])zavolá\w*/iu, reason: "slib volání" },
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
 * Zvaliduje odpověď AI dispečera vůči schválené předpřipravené odpovědi.
 * Neplatné je: prázdná odpověď, delší než 400 znaků, víc než 3 věty,
 * zakázaný vzor (simulace volání, zdravotnický pokyn, žádost o osobní
 * údaje, telefonní číslo, redakční token, zlehčování či zdětinšťování)
 * nebo odpověď, která se vůbec nedrží schválené odpovědi (tím se hlídá
 * i to, že AI nemění věcné pokyny). „Neboj" je povoleno.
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
    const approvedWords = contentWords(approvedReply);
    if (approvedWords.size > 0) {
      const replyWords = contentWords(text);
      const sharesWord = [...approvedWords].some((w) => replyWords.has(w));
      if (!sharesWord) return { ok: false, reason: "odpověď se nedrží schválené odpovědi" };
    }
  }
  return { ok: true };
}

/** Další krok deterministického protokolu hovoru (nález 7): AI nerozhoduje o pořadí kroků. */
export type ProtocolStep = "ask" | "close";

export function nextProtocolStep(stepIndex: number, stepsLength: number): ProtocolStep {
  return stepIndex + 1 < stepsLength ? "ask" : "close";
}
