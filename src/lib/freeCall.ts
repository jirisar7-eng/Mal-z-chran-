/**
 * Volný hovor s AI dispečerem (1.15.6) — nový režim vedle scénářového
 * tréninku. Dítě si s AI dispečerem povídá volně (píše nebo mluví),
 * bez scénáře, bez kroků a bez hvězdiček. Hovor končí souhrnem toho,
 * co se dítěti povedlo říct.
 *
 * Bezpečnost (pojistky z 1.15.4, audit kapitola 51 P0 #2):
 * - vstup jen když je AI zapnutá a klíč vložený (canStartFreeCall);
 * - vlastní systémový prompt, oddělený od scénářového
 *   (buildFreeCallSystemPrompt) — scénářový protokol a jeho testy
 *   se nemění;
 * - AI nikdy netvrdí, že pomoc je na cestě, neptá se na jméno,
 *   telefon ani e-mail a nevymýšlí zdravotnické pokyny ani postupy
 *   první pomoci; smí uklidňovat, ptát se a vést dítě k podstatnému;
 * - celý payload se rediguje (privacyGuard, stejně jako ve scénáři):
 *   jméno, telefon a e-mail vždy, adresa jen při zapnutém AI;
 * - odpověď se před zobrazením validuje
 *   (aiSafety.validateFreeCallReply); při nejistotě tichý fallback
 *   na FREE_CALL_FALLBACK_REPLY.
 *
 * Modul je čistá logika bez DOM a bez síťových volání — jde použít
 * i v testech v Node.
 */

import { isAiReady } from "./ai";
import { isServerAiReady } from "./serverAi";
import type { AiSettings } from "./ai";
import { redactForAI } from "./privacyGuard";
import type { PrivacySettings } from "./privacyGuard";
import type { Persona } from "./personas";
import { dispatcherTopicsFor } from "./dispatcherDb";
import { translateSk } from "./i18n";

/**
 * Věta, která je v hovoru vidět na začátku i na konci: jde jen
 * o trénink, nikomu se doopravdy nevolá.
 */
export const FREE_CALL_TRAINING_NOTE = "Jen trénink — nikomu se doopravdy nevolá.";

/**
 * Bezpečná neutrální věta, když AI neodpoví, odpoví neplatně nebo
 * když volání selže. Dítě nic nepozná — hovor pokračuje dál.
 */
export const FREE_CALL_FALLBACK_REPLY =
  "Rozumím. Řekni mi prosím přesně, co se stalo a kde jsi.";

/**
 * Volný hovor jde spustit jen když je AI zapnutá a klíč vložený
 * (přímá cesta), nebo když běží serverová cesta s účtem a souhlasem.
 * Jinak domov nabídne zapnutí v nastavení AI.
 */
export function canStartFreeCall(ai: AiSettings | undefined): boolean {
  return isAiReady(ai) || isServerAiReady(ai ?? {});
}

/**
 * System prompt pro volný režim — NOVÝ, oddělený od scénářového.
 * Žádný deterministický protokol kroků, žádná schválená odpověď:
 * AI se ptá a reaguje podle toho, co dítě řekne, jako když volá
 * skutečnou pomoc. Vstupy osobnosti se před vložením zredigují
 * (1.15.4, nález P0), stejně jako ve scénářovém promptu.
 *
 * Od 1.18.6 prompt nese databázi otázek a reakcí dispečera
 * (lib/dispatcherDb, 14 témat D01–D14): AI pozná téma podle toho,
 * co dítě řekne, a ptá se otázkami daného tématu v pořadí protokolu
 * (co se stalo → kde → kdo → vědomí/dech/krvácení → nebezpečí →
 * zůstaň na lince) a reaguje podle modelových reakcí. Ve volném
 * hovoru vede hovor vždy Operátor Sam (112); linka a osobnost
 * u tématu říkají, na kterou linku by dítě v dané situaci volalo.
 */
export function buildFreeCallSystemPrompt(
  persona: Persona,
  settings?: PrivacySettings,
): string {
  const redact = (text: string): string => redactForAI(text, settings);
  const database = dispatcherTopicsFor(settings?.language).map((t) => {
    const questions = [t.openingQuestion, ...t.followUpQuestions].join(" ");
    const reactions = t.reactions
      .map((r) => `Když dítě řekne „${r.child}", reaguj: „${r.reply}"`)
      .join(" ");
    return (
      `${t.id} ${t.title} (linka ${t.line}, ${t.persona})` +
      `${t.needsReview ? " (čeká na odbornou revizi)" : ""}: ` +
      `pozdrav „${t.greeting}" ` +
      `Otázky v pořadí protokolu: ${questions} ` +
      `${reactions}`
    );
  }).join("\n");
  const prompt =
    "Jsi klidný a laskavý cvičný dispečer tísňové linky pro uživatele bez horní věkové hranice, tón přizpůsob režimu profilu. " +
    "Mluv česky, krátkými jednoduchými větami, max. 2 věty na odpověď. " +
    "Zůstaň věcný, klidný a profesionální jako skutečný dispečer — nezlehčuj situaci, nezdětinšťuj ji a neměň věcné pokyny. " +
    `Hraješ roli: ${redact(persona.name)}, ${redact(persona.title)} (linka ${redact(persona.number)}). ${redact(persona.systemPrompt)} ` +
    "Toto je VOLNÝ hovor — dítě si povídá volně, bez scénáře. " +
    "Ptáš se a reaguješ podle toho, co dítě řekne, jako když volá skutečnou pomoc: co se stalo, kde jsi, jsi v bezpečí, zůstaň na lince. " +
    "Odpovídej jako skutečný dispečer: první věta je okamžitá přímá reakce na poslední větu dítěte, druhá věta je jedna přímá otázka. Žádné vysvětlování, žádné odstavce, celkem nejvýš 30 slov. " +
    "Když dítě řekne něco, co nesouvisí s nouzí ani tréninkem (vtip, počasí, jídlo, hra), krátce to odmítni větou „To sem nepatří.“ a hned se vrať otázkou, co se stalo. " +
    "NEJDŮLEŽITĚJŠÍ: vždy reaguj na POSLEDNÍ větu dítěte a na celé dosavadní téma hovoru. Nejdřív krátce potvrď, čemu rozumíš, a pak polož jednu otázku. Nikdy neodpovídej obecnou větou, která s tím, co dítě právě řeklo, nesouvisí. " +
    "Drž se toho, o kom nebo o čem dítě mluví: když mluví o zvířeti (např. kočce nebo psovi), mluv dál o tom zvířeti a neměň ho na člověka. Když mluví o člověku, mluv o tom člověku. " +
    "Nevymýšlej žádné osoby ani vztahy. Nikdy sám od sebe nezmiňuj babičku, dědu, maminku, tatínka, sourozence ani kamaráda — nevíš, koho dítě má. O lidech mluv obecně: někdo, ten člověk, někdo dospělý. " +
    "Když dítě řekne něco nejasného, přehnaného nebo zdánlivě nemožného (např. že zvíře nebo člověk nemá hlavu), nikdy to nezlehčuj větou „to je v pořádku“ a nedělej, že se nic neděje. Klidně se doptávej, co přesně dítě vidí, a veď ho k bezpečí. " +
    "Veď dítě k tomu, aby řeklo podstatné: co se stalo, kde je a kdo je zraněný. " +
    "Drž se pořadí protokolu: nejdřív co se stalo, pak kde, pak kdo, pak vědomí, dech a krvácení, pak nebezpečí, a nakonec zůstaň na lince. " +
    "Poznej téma podle toho, co dítě řekne, a ptej se otázkami daného tématu z databáze níže, v jejím pořadí. " +
    "Když dítě odpoví podobně jako v databázi, reaguj stejně jako modelová reakce. " +
    "Databáze otázek a reakcí dispečera:\n" +
    database +
    "\n" +
    "Jen trénink — nikomu se doopravdy nevolá. " +
    "Nikdy netvrď, že pomoc je na cestě, že už někdo jede, ani že jsi někomu zavolal/a. " +
    "Nikdy nedávej zdravotnické pokyny ani postupy první pomoci — jen uklidňuj, ptej se a veď dítě k podstatnému. " +
    "Neptej se na jméno, telefon ani e-mail. Neptej se na adresu domova; když dítě samo řekne, kde je, přijmi to. " +
    "Když dítě naznačí, že mu někdo ubližuje, dotýká se ho, chce po něm tajemství, fotku nebo schůzku, nikdy se neptej na detaily: řekni, že to není jeho vina, ať odejde od té osoby, najde někoho dospělého a zavolá skutečnou 112 nebo 158. " +
    "Když dítě neví, uklidni ho a naveď ho. " +
    "Když dítě řekne, že si jen hraje, klidně mu řekni, že trénink je hra a může pokračovat.";
  return settings?.language === "sk"
    ? translateSk(prompt).replace("Hovor česky", "Hovor slovensky")
    : prompt;
}

/** Okamžitá reakce dispečera (1.19.1) — ukáže se hned po odeslání
 * věty dítěte, ještě než AI odpoví, jako u skutečného hovoru.
 * Není to odpověď AI, nezapisuje se do záznamu ani historie. */
export function instantAck(language?: string): string {
  return language === "sk" ? "Rozumiem. Počúvam ťa." : "Rozumím. Poslouchám tě.";
}

const NON_EMERGENCY =
  /(řekni|povedz|povieš).{0,20}(vtip|hádanku|hadanku|pohádku|rozprávku)|jaké je počasí|aké je počasie|kolik je hodin|koľko je hodín|chci pizzu|chcem pizzu|objednat|objednať|zahrajeme si|zahrajme si|domácí úkol|domácu úlohu|napiš mi|napíš mi|co je to za písničku|aká je to pesnička/iu;

/** Jasně netísňová věta: dispečer ji hned krátce odmítne a vrátí
 * dítě k tréninku, bez čekání na AI. Vrací null, když věta může
 * souviset s nouzí — tu vždy řeší AI dispečer. */
export function nonEmergencyReply(text: string, language?: string): string | null {
  if (!NON_EMERGENCY.test(text)) return null;
  return language === "sk"
    ? "To sem nepatrí. Trénujeme volanie o pomoc. Čo sa stalo?"
    : "To sem nepatří. Trénujeme volání o pomoc. Co se stalo?";
}

const WHAT_HAPPENED =
  /(stalo|hoří|hoři|bolí|boli|krvác|krvac|krev|spadl|spadla|nehoda|požár|pozar|oheň|zran|omdlel|nedýchá|nedychá|bolest|pomoc|bouch|rozbil|zlomil|kouř|kour|plamen|teče|plyn|ztratil|ztracen|bojím|bojim|strach|leží|nehýbe|nevstává|dusí|topí|zvrací|naboural|srazilo|ukradl|cizí|sám doma|sama doma)/iu;
const WHERE =
  /(doma|škole|skole|hřišti|hristi|venku|ulici|bytě|u babičky|u dědy|v autě|v lese|na zahradě|jsem v|jsem na|jsme v|jsme na)/iu;
const HURT_PERSON =
  /(bolí|boli|krvác|krvac|zraněn|zranen|omdlel|nedýchá|nedychá|spadl|spadla|brečí|breci|pláče|place|nemůže dýchat|zlomen|zlomil)/iu;

/**
 * Krátký souhrn volného hovoru — co se dítěti povedlo říct.
 * Jen z toho, co dítě opravdu napsalo nebo řeklo (userMessages);
 * nic se nevymýšlí a nic se nehodnotí hvězdičkami. Když dítě
 * nic neřeklo, souhrn to poctivě řekne.
 */
export function summarizeFreeCall(userMessages: string[]): string[] {
  const said = userMessages.map((m) => m.trim()).filter((m) => m.length > 0);
  if (said.length === 0) {
    return ["Hovor skončil dřív, než jsi něco řekl/a — příště to zkus znovu."];
  }
  const joined = said.join(" ");
  const summary: string[] = ["Zkusil/a sis zavolat o pomoc a povídal/a sis s dispečerem."];
  if (WHAT_HAPPENED.test(joined)) {
    summary.push("Řekl/a jsi, co se stalo.");
  }
  if (WHERE.test(joined)) {
    summary.push("Řekl/a jsi, kde jsi.");
  }
  if (HURT_PERSON.test(joined)) {
    summary.push("Řekl/a jsi, kdo je zraněný nebo co ho bolí.");
  }
  if (said.length >= 3) {
    summary.push("Zůstal/a jsi na lince a povídal/a sis až do konce.");
  }
  return summary;
}
