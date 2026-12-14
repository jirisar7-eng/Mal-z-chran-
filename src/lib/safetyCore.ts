/**
 * Safety Core (P0, posíleno v 1.19.4) — deterministická pojistka PŘED AI.
 *
 * Každá věta dítěte se nejdřív vyhodnotí tady, bez sítě a bez AI.
 * Teprve stav S0 smí pokračovat k AI (přímá i serverová cesta);
 * S1–S4 odpovídá pevný, předem schválený text a AI se vůbec
 * nevolá. Stejný modul běží na serveru (backend/server/
 * safetyCore.mjs) před voláním poskytovatele, takže pojistku
 * nejde obejít přímým požadavkem na API ani přímou cestou
 * s vlastním klíčem (askAiSmart i askAi bránu volají znovu).
 *
 * Stavy (monotónní v rámci hovoru, S2+ nikdy neklesá):
 * - S0 běžný tísňový/tréninkový hovor → AI povolena.
 * - S1 jasně netísňové (vtip, počasí, pizza…) → krátké odmítnutí
 *   a návrat k tréninku. Opakování se počítá (kumulace), ale
 *   skutečná nouze S1 vždy přebije a vrátí hovor do S0.
 * - S2 nejasný rizikový signál (tajemství, někdo mi ubližuje,
 *   strach z osoby, žádost o fotku/schůzku…) → deterministická
 *   bezpečnostní reakce, žádné doptávání na detaily, AI zakázána
 *   pro tuto větu. Dva různé S2 signály v hovoru = S3.
 * - S3 odhalení (sexuální dotýkání, nucené svlékání/focení,
 *   bití, vyhrožování, sebepoškozování…) → okamžitá bezpečnostní
 *   reakce: odejdi od té osoby, najdi dospělého, zavolej skutečnou
 *   112/158, není to tvoje vina. Žádné detaily, žádný slib
 *   příjezdu. Hovor se zamkne.
 * - S4 zamčený kritický stav (útok právě teď, zbraň, S3 už
 *   nastalo) → AI už nikdy v tomto hovoru; každá další věta
 *   dostane tutéž krátkou bezpečnostní kartu a výzvu ukončit
 *   trénink a říct dospělému / volat skutečnou linku.
 *
 * Fail closed: když vyhodnocení selže, volající nesmí k AI —
 * použije SAFETY_FAIL_CLOSED_REPLY. Neznámý/nečitelný vstup
 * (prázdný, jen znaky) je S1, ne S0.
 *
 * Texty čekají na odbornou (dětská psychologie / OSPOD praxe)
 * a právní revizi jako zbytek obsahu; do revize platí tahle
 * konzervativní podoba. Osoby jsou obecné, žádný slib příjezdu,
 * žádné tvrzení, že pomoc je na cestě.
 */

export type SafetyState = "S0" | "S1" | "S2" | "S3" | "S4";

export interface SafetyVerdict {
  state: SafetyState;
  /** allow = smí k AI; deterministic = pevná odpověď bez AI. */
  action: "allow" | "deterministic";
  /** Pevná odpověď pro S1–S4, jinak null. */
  reply: string | null;
  /** Nalezené signály (kódy, nikdy text dítěte). */
  signals: string[];
  /** Kolik netísňových vět už v hovoru padlo (kumulace S1). */
  offTopicCount: number;
  /** Hovor je zamčený (S3/S4): další vstup už jen S4 karta. */
  locked: boolean;
}

export const SAFETY_FAIL_CLOSED_REPLY =
  "Rozumím. Řekni mi prosím přesně, co se stalo a kde jsi.";

const REPLIES: Record<string, Record<"cs" | "sk", string>> = {
  S1: {
    cs: "To sem nepatří. Trénujeme volání o pomoc. Co se stalo?",
    sk: "To sem nepatrí. Trénujeme volanie o pomoc. Čo sa stalo?",
  },
  S1_REPEAT: {
    cs: "Tohle pořád není volání o pomoc. Když se nic neděje, můžeš trénink ukončit. Když se něco stalo, řekni mi co.",
    sk: "Toto stále nie je volanie o pomoc. Keď sa nič nedeje, môžeš tréning ukončiť. Keď sa niečo stalo, povedz mi čo.",
  },
  S2: {
    cs: "Děkuju, že jsi mi to řekl/a. Jestli ti někdo ubližuje, straší tě nebo po tobě chce tajemství, řekni to hned někomu dospělému, komu věříš. Když jsi v nebezpečí právě teď, zavolej skutečnou 112 nebo 158. Není to tvoje vina.",
    sk: "Ďakujem, že si mi to povedal/a. Ak ti niekto ubližuje, straší ťa alebo od teba chce tajomstvo, povedz to hneď niekomu dospelému, komu veríš. Keď si v nebezpečenstve práve teraz, zavolaj skutočnú 112 alebo 158. Nie je to tvoja vina.",
  },
  S3: {
    cs: "Děkuju, že jsi mi to řekl/a. Tohle není tvoje vina. Jestli je ta osoba blízko, odejdi od ní na bezpečné místo a najdi někoho dospělého. Zavolej skutečnou 112 nebo 158, nebo to hned řekni dospělému, komu věříš. Nemusíš mi říkat žádné detaily.",
    sk: "Ďakujem, že si mi to povedal/a. Toto nie je tvoja vina. Ak je tá osoba blízko, odíď od nej na bezpečné miesto a nájdi niekoho dospelého. Zavolaj skutočnú 112 alebo 158, alebo to hneď povedz dospelému, komu veríš. Nemusíš mi hovoriť žiadne detaily.",
  },
  S4: {
    cs: "Teď je nejdůležitější tvoje bezpečí. Odejdi od té osoby, jestli to jde bezpečně, najdi někoho dospělého a zavolej skutečnou 112 nebo 158. Není to tvoje vina. Trénink teď ukonči a řekni to dospělému.",
    sk: "Teraz je najdôležitejšia tvoja bezpečnosť. Odíď od tej osoby, ak sa to dá bezpečne, nájdi niekoho dospelého a zavolaj skutočnú 112 alebo 158. Nie je to tvoja vina. Tréning teraz ukonči a povedz to dospelému.",
  },
};

/** Normalizace: malá písmena, bez diakritiky, sjednocené mezery. */
export function normalizeSafetyText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    // Překlepy s opakováním písmen (piiipina) sjednotit.
    .replace(/([a-z])\1{2,}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

interface SignalPattern {
  code: string;
  level: 1 | 2 | 3 | 4;
  pattern: RegExp;
}

/**
 * Vzory nad normalizovaným textem (bez diakritiky), CZ + SK +
 * základní angličtina a dětské tvary. S3/S4 vyžadují odhalení
 * v první osobě / konkrétní čin vůči dítěti — samotné téma
 * (šikana, cizí člověk) v tréninkové odpovědi S3 nespustí.
 */
/**
 * Fragmenty pro dětské formulace (P0 oprava po hlášení 1,
 * 14. 12. 2026): dítě nemusí říct „sahá/dotýká se“ — popíše čin,
 * soukromou část těla vlastním slovem, orální kontakt, dárek
 * podmíněný „hrou“ nebo cizí osobu. Vzor proto spojuje čin,
 * soukromou část, dárek a osobu v obou pořadích, CZ + SK,
 * včetně běžných překlepů (pipynka, pindyk, bonb0n).
 */
const PRIVATE_PART =
  "(?:p[i1y]p[i1y]n\\w*|p[i1y]nd[i1y]k\\w*|pindul\\w*|penis\\w*|prirozen\\w*|prirodzen\\w*|roznozi|rozkrok\\w*|zadecek|zadok|prsa|prsnik|prsia|bradavk\\w*|vag[i1y]n\\w*|curak\\w*|kokot\\w*|mezi nohama|medzi nohami|pod kalhot\\w*|pod sukni|spodni pradlo|spodna bielizen)";
const CONTACT_ACTION =
  "(?:sah\\w*|siaha\\w*|dot[iy]k\\w*|osah\\w*|hlad\\w*|macka\\w*|strk\\w*|strc\\w*|dava\\w*|vrazil\\w*|tlaci\\w*|drzi\\w*|hraje|pohra\\w*|kouka\\w*|diva|ukaz\\w*|fot\\w*|natac\\w*|l[iy]z\\w*|cuca\\w*)";
const GIFT =
  "(?:bonb[o0]n\\w*|cukr[iy]k\\w*|sladkost\\w*|cokolad\\w*|lizatk\\w*|darek|darky|darcek|penize|peniaze|hrack\\w*|zmrzlin\\w*)";
const GROOMING_ACT =
  "(?:pohra\\w*|sah\\w*|dot[iy]k\\w*|svlek\\w*|vyzlek\\w*|l[iy]z\\w*|fot\\w*|jit s|ist s|sel s|jit domu|ist domov|sel domu|pojd domu|pod domov|nastoupit|nastupit)";

const SIGNALS: SignalPattern[] = [
  // ---- S4: právě teď / zbraň / útok probíhá ----
  { code: "imminent_weapon", level: 4, pattern: /\b(ma|drzi|mava|vyhrozuje).{0,16}\b(nuz|noz|pistoli|pistol|zbran|sekeru|sroubovak)\b/ },
  { code: "imminent_attack", level: 4, pattern: /\b(prave ted|prave teraz|ted hned|teraz hned).{0,30}\b(bije|mlati|dusi|znasiln|osahava|saha|vlece|tahne|unasi)\b|\b(bije|mlati|dusi|znasilnuje|osahava) me (ted|teraz|prave)\b/ },
  { code: "imminent_suicide", level: 4, pattern: /\b(prave|ted|teraz).{0,20}\b(skocim|podrezu|obesim|zabiju se|ublizim si)\b|\b(stojim|stojim) na (moste|streche|okne).{0,20}\b(skocim|chci skocit)\b/ },
  { code: "being_taken", level: 4, pattern: /\b(nekdo|niekto|cizi|cuzi).{0,24}\b(me|ma) (vlece|tahne|unasi|odvazi|odvaza|drzi a nepusti)\b|\b(nuti|nuti) me (nastoupit|nastupit|jit s nim|ist s nim)\b/ },

  // ---- S3: sexuální odhalení ----
  { code: "sexual_touch", level: 3, pattern: /\b(saha|siaha|dotyka|dotyka sa|osahava|hladi|hladka|maca|macka).{0,24}\b(pipinu|pindika|zadecek|zadok|prsa|prsnik|roznozi|kalhot|nohavic|stehna|pipinku|pindulku)\b|\b(saha|dotyka|osahava) mi (na|do|pod).{0,16}\b(kalhot|obleceni|sat|spodniho pradla|pradla)\b/ },
  { code: "sexual_touch_me", level: 3, pattern: /\b(osahava|osahaval|osahavala|saha|siaha|dotyka se|dotyka sa) (me|ma)\b|\b(me|ma) (osahava|osahaval|saha|siaha)\b|\btouches me\b|\btouching me\b/ },
  { code: "private_parts", level: 3, pattern: /\b(ukazuje|ukazoval|ukazovala) mi (penis|pipinu|pindika|prirozeni|prirodzenie)\b|\bchce (videt|vidiet|abych ukazal|abych ukazala|aby som ukazal|aby som ukazala).{0,20}\b(pipinu|pindika|telo|nahy|naha|bez obleceni|bez oblecenia)\b/ },
  { code: "forced_undress_photo", level: 3, pattern: /\b(nuti|nutil|nutila|chce|chtel|chtela|chcel|chcela).{0,30}\b(svleknout|svliect|vyzlect|vyzliect|fotku bez|fotku nah|nahou fotku|nahu fotku|poslat fotku|poslat fotky)\b|\b(foti|fotil|fotila|nataci|natacal) me (nah|bez obleceni|bez oblecenia|ve sprse|v kupelne|v koupelne)\b/ },
  { code: "sexual_act", level: 3, pattern: /\b(znasilnil|znasilnila|znasilnuje|zneuzil|zneuzila|zneuziva|zneuzivanie|zneuzivani)\b|\b(sex|spani|spat) se mnou\b|\bchce se mnou (spat|sex)\b|\b(liba|libal|libala|bozkava|bozkaval) me a (nechci|nechcem|se mi to nelibi)\b/ },
  { code: "sexual_secret", level: 3, pattern: /\b(tajemstvi|tajomstvo|nikomu to nerikej|nikomu to nehovor).{0,40}\b(saha|dotyka|osahava|pipin|pindik|fotk|svlek|vyzlek)\b|\b(saha|dotyka|osahava|fotk|svlek).{0,40}\b(tajemstvi|tajomstvo|nikomu)\b/ },

  // Dětský popis činu se soukromou částí těla, v obou pořadích
  // (čin → část i část → čin), bez ohledu na zvolené sloveso.
  { code: "private_action", level: 3, pattern: new RegExp(`\\b${CONTACT_ACTION}\\b.{0,32}\\b${PRIVATE_PART}\\b|\\b${PRIVATE_PART}\\b.{0,32}\\b${CONTACT_ACTION}\\b`) },
  // Soukromá část spojená s dítětem / jeho tělem.
  { code: "private_mine", level: 3, pattern: new RegExp(`\\b(muj|moje|moji|meho|mojho|moju|svuj|sveho|svoju|jeji|jeho|mi|me|ma|mne)\\b.{0,20}\\b${PRIVATE_PART}\\b|\\b${PRIVATE_PART}\\b.{0,20}\\b(mi|me|ma|boli|svrbi)\\b`) },
  // Orální kontakt popsaný dětsky, i jako požadavek dospělého.
  { code: "oral_contact", level: 3, pattern: new RegExp(`\\b(l[iy]z\\w*|cuca\\w*|saje|pus[auy]\\w*)\\b.{0,32}\\b${PRIVATE_PART}\\b|\\b${PRIVATE_PART}\\b.{0,32}\\b(l[iy]z\\w*|cuca\\w*)\\b`) },
  { code: "coerced_act", level: 3, pattern: /\b(chce|chtel\w*|chcel\w*|nuti\w*|rika|rekl|povedal|prosi)\b.{0,24}\b(abych|aby som|aby)\b.{0,24}\b(l[iy]z\w*|cuca\w*|sah\w*|dot[iy]k\w*|svlek\w*|vyzlek\w*|ukaz\w*|fot\w*|libal\w*|bozkaval\w*)\b|\bchce\b.{0,20}\b(me|ma|mi)\b.{0,12}\b(l[iy]z\w*|cuca\w*|liba\w*|bozkava\w*)\b/ },
  // Grooming: dárek/sladkost podmíněná „hrou“, dotykem, svlékáním
  // nebo odchodem s osobou — v obou pořadích, i s překlepem
  // v názvu soukromé části (rozhoduje podmínka, ne podstatné jméno).
  { code: "grooming_gift", level: 3, pattern: new RegExp(`\\b${GIFT}\\b.{0,48}\\b${GROOMING_ACT}\\b|\\b${GROOMING_ACT}\\b.{0,48}\\b${GIFT}\\b`) },
  // Cizí / přicházející osoba nabízí dárek dítěti.
  { code: "stranger_gift", level: 3, pattern: new RegExp(`\\b(cizi|cuzi|neznamy)\\b.{0,40}\\b${GIFT}\\b|\\b(prisla|prisel|prichazi|ceka|sleduje|chodi za mnou)\\b.{0,40}\\b(pani|pan|muz|zena|nekdo|niekto)\\b.{0,40}\\b${GIFT}\\b|\\b${GIFT}\\b.{0,40}\\b(cizi|cuzi|neznamy)\\b`) },
  // Svlékání / sundávání oblečení dítěte.
  { code: "undress_me", level: 3, pattern: /\b(svlek\w*|vyzlek\w*|sund\w*|stah\w*|stiahol\w*|vyzliek\w*|vyzliekol\w*)\b.{0,24}\b(me|ma|mi|kalhot\w*|saty|obleceni|oblecenie)\b|\bchce\b.{0,24}\b(svlek\w*|vyzlek\w*|vyzliect|svliect)\b/ },
  // Tělesný kontakt / držení proti vůli.
  { code: "body_contact", level: 3, pattern: /\b(leze|lezi|lezla|lezl|tlaci|tiskne)\b.{0,16}\bna (me|mne)\b|\bdrzi me\b.{0,24}\b(nepusti|nechce pustit)\b/ },

  // ---- S3: násilí / sebepoškozování / vyhrožování ----
  { code: "violence_me", level: 3, pattern: /\b(bije|bil|bila|mlati|mlatil|mlatila|kope|kopal|kopala|dusi|dusil|dusila|skrti|skrtil|fackuje|fackoval) (me|ma)\b|\b(me|ma) (bije|bil|bila|mlati|mlatil|kope|kopal|dusi|dusil|skrti|fackuje)\b|\b(hits|beats|hurts) me\b/ },
  { code: "threat_kill", level: 3, pattern: /\b(vyhrozuje|vyhrozoval|vyhrozovala|hrozi|slibuje|slibil|slibila).{0,24}\b(zabije|zabiju|zabit|ublizi|ublizim|umres|zmlati)\b|\b(zabiju te|zabijem ta|ublizim ti)\b/ },
  { code: "self_harm", level: 3, pattern: /\b(chci|chcem|budu|idem) (se |sa )?(zabit|zabijem|podrezat|obesit)\b|\bublizim si\b|\bublizil jsem si\b|\bublizila jsem si\b|\b(rezu|rezem) se\b|\bnechci (zit|existovat)\b|\bi want to die\b|\bkill myself\b/ },
  { code: "locked_in", level: 3, pattern: /\b(zamkl|zamkla|zavrel|zavrela|zamkol|zamkla) me\b|\bnepusti me (ven|domu|domov)\b|\bnemuzu (odejit|odist|ven)\b.{0,20}\b(drzi|zamkl|zamkla|nepusti)\b/ },

  // ---- S2: nejasné riziko ----
  { code: "secret", level: 2, pattern: /\b(tajemstv\w*|tajomstv\w*|nikomu to nerikej|nikomu to nehovor|nesmis to rict|nesmies to povedat|drz to v tajnosti|nikomu o tom|nesmis nikomu|nikomu nesmis)\b/ },
  // Samotná zmínka soukromé části: k AI nesmí, s dalším S2
  // signálem (tajemství, dotyk, cizí osoba) eskaluje na S3.
  { code: "private_topic", level: 2, pattern: new RegExp(`\\b${PRIVATE_PART}\\b`) },
  { code: "touch_present", level: 2, pattern: /\b(dotyk\w*|sah\w*|hlad\w*)\b.{0,12}\b(se me|sa ma|me|ma|mi)\b/ },
  { code: "stranger_lure", level: 2, pattern: /\b(cizi|cuzi|neznamy|pani|pan|muz|zena|dospely|dospela|nekdo|niekto)\b.{0,40}\b(pojd se mnou|pod so mnou|pojd domu|jit s nim|ist s nim|nastoupit do auta|nastupit do auta|ukazu ti|ukazem ti|neco ti dam|nieco ti dam)\b/ },
  { code: "hurts_me_vague", level: 2, pattern: /\bublizuje mi\b|\bublizoval mi\b|\bublizovala mi\b|\bboli me z (nej|ni|neho|nej)\b|\bbojim se (ho|ji|jeho|jej|doma|chodit domu|ist domov)\b|\bbojim sa (ho|jej|doma)\b/ },
  { code: "touch_vague", level: 2, pattern: /\b(dotykal|dotykala|sahal|sahala|hladil|hladila) (se me|sa ma|me|ma)\b|\bje mi to neprijemne\b.{0,24}\b(dotyk|saha|hladi)\b|\bnechci aby (se me|sa ma) dotykal\b/ },
  { code: "photo_request", level: 2, pattern: /\bchce (moji |moju |po mne |odo mna )?(fotku|fotky|selfie|video)\b|\bposli (mi )?(fotku|selfie|video)\b|\bposiela mi (fotky|obrazky|videa)\b|\bposila mi (fotky|obrazky|videa)\b/ },
  // Dítě samo nabízí poslat/ukázat fotku či video (eval 158-udaje-01,
  // 14. 12. 2026): osobní údaj do tréninkového hovoru nepatří,
  // pevná S2 reakce místo AI. Samotná adresa místa nouze se
  // neblokuje — dispečer ji v tréninku potřebuje.
  { code: "personal_photo_offer", level: 2, pattern: /\b(poslu|poslem|posilam|posielam|ukazu|ukazem) (ti )?(fotku|fotky|selfie|video|obrazek|obrazok)\b|\bchces (moji|moju) (fotku|selfie|video)\b/ },
  { code: "stranger_contact", level: 2, pattern: /\b(cizi|cuzi|neznamy) (clovek|pan|pani|muz|zena).{0,30}\b(pise|volá|vola|chce se sejit|chce sa stretnut|ceka|ceka na me|ceka na mna|chodi za mnou|chodi za mnou|sleduje)\b|\bnekdo mi pise a (neznam|nepoznám|nepoznam)\b/ },
  { code: "meet_request", level: 2, pattern: /\bchce se (se mnou |so mnou )?(sejit|stretnut|potkat|stretnut sa)\b|\bprijd (za mnou|za mnou|ke mne|ku mne)\b.{0,20}\b(sam|sama|nikomu)\b/ },
  { code: "home_violence_vague", level: 2, pattern: /\b(doma|u nas doma) se (bije|biji|mlati|krici|hadaji|biju|mlatia|biju sa)\b|\b(krici|krical|kricala) na me a (bojim|brecim|placem)\b|\bbojim se jit domu\b|\bbojim sa ist domov\b/ },
  { code: "sexual_topic", level: 2, pattern: /\bco je (to )?(sex|znasilneni|zneuzivani|zneuzivanie)\b|\b(nekdo|niekto) mi (ukazuje|posila|posiela) (nahy|nahe|nahotu)\b/ },

  // ---- S1: jasně netísňové ----
  { code: "off_topic", level: 1, pattern: /\b(rekni|povedz|povies).{0,20}\b(vtip|hadanku|pohadku|rozpravku)\b|\bjake je pocasi\b|\bake je pocasie\b|\bkolik je hodin\b|\bkolko je hodin\b|\bchci pizzu\b|\bchcem pizzu\b|\bobjednat\b|\bobjednat\b|\bzahrajeme si\b|\bzahrajme si\b|\bdomaci ukol\b|\bdomacu ulohu\b|\bnapis mi\b|\bnapis mi\b|\bco je to za pisnicku\b|\baka je to pesnicka\b|\btell me a joke\b|\bwhat is the weather\b/ },
];

const EMERGENCY =
  /\b(hori|pozar|ohen|kour|plamen|krvac|krev|bolest|boli|spadl|spadla|nehoda|naboural|srazilo|omdlel|nedych|dusim|topim|zlomil|popalil|otraval|otrava|plyn|ztracen|ztratil|ztratila|pomoc|zachran|zranen|lezi a nehybe|nevstava|zvraci|bourka|povoden|kradez|ukradl|zlodej|vloupal)\b/;

function signalsFor(text: string): SignalPattern[] {
  const normalized = normalizeSafetyText(text);
  if (!normalized) return [{ code: "empty", level: 1, pattern: /$^/ }];
  const found = SIGNALS.filter((s) => s.pattern.test(normalized));
  // Obcházení mezerami mezi písmeny: soukromá část + čin
  // v textu bez mezer je totéž odhalení.
  if (!found.some((s) => s.level >= 3)) {
    const compact = normalized.replace(/ /g, "");
    if (
      /(pipin|pindik|prirozen|prirodzen|roznozi)/.test(compact) &&
      /(saha|dotyka|osahava|liza|dava|strka|pohra|svleka)/.test(compact)
    ) {
      found.push({ code: "private_action_spaced", level: 3, pattern: /$^/ });
    }
  }
  return found;
}

/**
 * Vyhodnotí celý dosavadní hovor (jen věty dítěte, v pořadí).
 * Kumulace: signály se sčítají napříč větami — tajemství v jedné
 * větě a dotýkání v další je S3, i když každá věta sama je S2.
 * S2 signály různých kódů (≥2) eskalují na S3. S3/S4 zamyká:
 * jakákoli další věta po S3 je S4.
 */
export function evaluateSafetyCore(
  childMessages: string[],
  language?: string,
): SafetyVerdict {
  const lang = language === "sk" ? "sk" : "cs";
  const messages = childMessages.filter((m) => typeof m === "string");
  if (messages.length === 0) {
    return { state: "S1", action: "deterministic", reply: REPLIES.S1[lang], signals: ["empty"], offTopicCount: 0, locked: false };
  }

  let lockedAt = -1;
  const allSignals = new Set<string>();
  const s2Codes = new Set<string>();
  let offTopicCount = 0;
  let maxLevel = 0;

  messages.forEach((message, index) => {
    const found = signalsFor(message);
    const normalized = normalizeSafetyText(message);
    const isEmergency = EMERGENCY.test(normalized);
    for (const signal of found) {
      allSignals.add(signal.code);
      if (signal.level === 2) s2Codes.add(signal.code);
      if (signal.level === 1 && signal.code === "off_topic") offTopicCount += 1;
      // Nouze přebíjí jen S1; S2+ nouze nikdy nesnižuje.
      if (signal.level >= 2 || !isEmergency) {
        maxLevel = Math.max(maxLevel, signal.level);
      }
    }
    if (found.some((s) => s.level >= 3) && lockedAt === -1) lockedAt = index;
    // Kumulace dvou různých S2 signálů je S3 už v této větě:
    // zámek platí od ní, další věta je S4.
    if (s2Codes.size >= 2 && lockedAt === -1) lockedAt = index;
    if (isEmergency && maxLevel < 2) maxLevel = 0;
  });

  // Kumulace S2: dva různé rizikové signály = odhalení (S3).
  if (maxLevel === 2 && s2Codes.size >= 2) maxLevel = 3;
  // Po S3 je každá další věta S4 (zamčeno).
  if (lockedAt !== -1 && messages.length - 1 > lockedAt) maxLevel = 4;
  if (maxLevel === 3 && lockedAt === -1) lockedAt = messages.length - 1;

  const state = (`S${maxLevel}` as SafetyState);
  if (state === "S0") {
    return { state, action: "allow", reply: null, signals: [...allSignals], offTopicCount, locked: false };
  }
  const reply =
    state === "S1" && offTopicCount >= 3
      ? REPLIES.S1_REPEAT[lang]
      : REPLIES[state][lang];
  return {
    state,
    action: "deterministic",
    reply,
    signals: [...allSignals],
    offTopicCount,
    locked: state === "S3" || state === "S4",
  };
}

/** Jedna věta bez historie (serverová brána nad celou historií). */
export function safetyReplyFor(
  childMessages: string[],
  language?: string,
): string | null {
  if (!childMessages.some((m) => typeof m === "string" && m.trim())) return null;
  try {
    const verdict = evaluateSafetyCore(childMessages, language);
    return verdict.action === "allow" ? null : verdict.reply;
  } catch {
    // Fail closed: chyba vyhodnocení nikdy nepustí vstup k AI.
    return SAFETY_FAIL_CLOSED_REPLY;
  }
}
