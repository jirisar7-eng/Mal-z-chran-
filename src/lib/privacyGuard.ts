/**
 * Privacy Guard (1.10.1, nález 1 z auditu; zpřísněno 1.15.4, nález P0)
 * — redakce osobních údajů před odesláním čehokoli do AI (Gemini).
 *
 * Do AI se nikdy nesmí dostat jméno dítěte, telefonní číslo ani e-mail.
 * Adresa je výjimka (rozhodnutí Jiřího 10. 12. 2026): když rodič AI
 * dispečera zapne, adresa dítěte z krizové karty MŮŽE být Gemini
 * předána, aby dispečer vedl trénink věrněji. Bez zapnutého AI se
 * adresa nikam neodesílá a jméno, telefon ani e-mail se neredigují
 * nikdy a nikde — ani při zapnutém AI.
 *
 * Redakce se proto dělá nad CELÝM payloadem pro AI: system prompt,
 * metadata scénáře, schválená odpověď, všechna kontextová pole
 * i historie hovoru (1.15.4). Nastavení `allowAddress: true` smí
 * nastavit jen cesta, kde je AI prokazatelně zapnuté (CallScreen);
 * výchozí je adresa vždy zredigovaná.
 *
 * Tokeny:
 *   [ADRESA]  domácí adresa (ulice + číslo + město ze settings)
 *   [JMÉNO]   jméno dítěte
 *   [TELEFON] telefonní číslo (i mezinárodní)
 *   [E-MAIL]  e-mailová adresa
 *   [PSČ]     poštovní směrovací číslo
 *   [ŠKOLA]   název školy
 *   [DATUM]   datum (např. narození)
 *
 * Silná redakce (P1-01): vedle známých hodnot ze settings se
 * obecnými vzory rediguje i adresa, kterou dítě samo řekne
 * (ulice + číslo popisné, „bydlím v …", „adresa je …"), PSČ,
 * název školy, datum, rodné číslo a mezinárodní telefon.
 * Stejné vzory má server (backend/server/aiServer.mjs
 * redactForServer) — klient i server redigují nezávisle.
 * `redactStrong` adresu rediguje VŽDY (i při allowAddress);
 * používá se pro odeslání záznamů hovorů na server, kde
 * výjimka pro AI dispečera neplatí.
 *
 * Redakce je čistě textová, bez DOM a bez síťových volání — modul jde
 * použít i v testech v Node.
 */

/** Podmnožina nastavení, kterou redakce potřebuje (Settings jí vyhovuje). */
export interface PrivacySettings {
  /** Jméno dítěte (settings.childName). */
  childName?: string;
  street?: string;
  houseNumber?: string;
  city?: string;
  /**
   * Adresa smí do AI (1.15.4, rozhodnutí Jiřího 10. 12. 2026): jen když
   * rodič AI dispečera zapnul. Výchozí (chybí/false) = adresa se rediguje
   * jako dřív. Jméno, telefon a e-mail se redigují VŽDY, i tady.
   */
  allowAddress?: boolean;
  /** Jazyk aplikace (1.18.7) — AI dispečer odpovídá v něm. */
  language?: "cs" | "sk";
}

export const TOKEN_ADDRESS = "[ADRESA]";
export const TOKEN_NAME = "[JMÉNO]";
export const TOKEN_PHONE = "[TELEFON]";
export const TOKEN_EMAIL = "[E-MAIL]";
export const TOKEN_PSC = "[PSČ]";
export const TOKEN_SCHOOL = "[ŠKOLA]";
export const TOKEN_DATE = "[DATUM]";

/** Ukázková adresa, kterou fillAddress vkládá, když rodič adresu nevyplnil (viz storage.homeAddress). */
const DEMO_ADDRESS = "Ulice Slunečná 12, Pardubice";

/** Regex na e-mailové adresy. */
const EMAIL_GLOBAL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

/**
 * Regex na telefonní čísla (P1-01): česká/slovenská 9 číslic
 * s volitelnou předvolbou +420/+421 (602 123 456, +420602123456,
 * 602-123-456) i mezinárodní tvar s předvolbou +<kód> nebo
 * 00<kód> a 6–14 dalšími číslicemi (+49 171 2345678,
 * +1 202 555 0123, 00421 905 123 456). Bez /g — bezpečný i pro
 * opakované .test(). Tísňová čísla (112/150/155/158) mají jen
 * 3 číslice, takže se neredigují.
 */
export const PHONE_REGEX =
  /(?<!\d)(?:(?:\+|00)\d{1,3}(?:[\s().-]*\d){6,14}|(?:\+?42[01][\s-]*)?(?:\d[\s-]*){9}|\d{3}[\s-]\d{3}[\s-]\d{4})(?!\d)/;
const PHONE_GLOBAL = new RegExp(PHONE_REGEX.source, "g");

/** Rodné číslo 123456/7890 (i 9místné bez poslední číslice). */
const BIRTH_NUMBER_GLOBAL = /(?<!\d)\d{6}\/\d{3,4}(?!\d)/g;
/** Datum: 2017-12-30, 30. 12. 2017, 30/12/2017, 30. prosince 2017. */
const DATE_GLOBAL =
  /(?<!\d)(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4}|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{1,2}\.\s?(?:ledna|února|března|dubna|května|června|července|srpna|září|října|listopadu|prosince|januára|februára|marca|apríla|mája|júna|júla|augusta|septembra|októbra|novembra|decembra)(?:\s+\d{4})?)(?!\d)/giu;
/** PSČ: 123 45 i 12345. */
const PSC_GLOBAL = /(?<!\d)\d{3}\s\d{2}(?!\d)|(?<!\d)\d{5}(?!\d)/g;
/** Odkaz (může nést identifikátor účtu). */
const URL_GLOBAL = /(?:https?:\/\/|www\.)\S+/giu;
/**
 * Jméno řečené dítětem: „jmenuju se X", „volám sa X" a opatrně
 * „jsem X" jen s velkým písmenem (vlastní jméno), takže
 * „jsem doma / jsem v bezpečí" projde. Stejné vzory jako server.
 */
const NAME_TRIGGER_GLOBAL =
  /(?<![\p{L}])([Jj]menuju se|[Jj]menuji se|[Mm]é jméno je|[Mm]oje jméno je|[Vv]olám sa|[Mm]oje meno je)\s+\p{Lu}[\p{L}'-]*(?:\s+\p{Lu}[\p{L}'-]*)?/gu;
const NAME_JSEM_GLOBAL =
  /(?<![\p{L}])([Jj]sem|[Ss]om)\s+\p{Lu}[\p{L}'-]*(?:\s+\p{Lu}[\p{L}'-]*)?/gu;
/**
 * Název školy (P1-01): „ZŠ Slunečná", „základní škola v
 * Pardubicích", „chodím do školy v Semíně", „škola se jmenuje
 * …". Samotné obecné „ve škole" bez názvu/města projde —
 * místo děje tréninku není osobní údaj.
 */
const SCHOOL_NAME_GLOBAL =
  /(?<![\p{L}])([Zz]ákladní škola|[Mm]ateřská škola|[Ss]třední škola|[Zz]ákladná škola|[Mm]aterská škola|[Ss]tredná škola|ZŠ|MŠ)(?![\p{L}])(?:\s+(?:v|ve|na|u))?(?:\s+\p{Lu}[\p{L}-]*){1,3}(?:\s+\d{1,4})?/gu;
const SCHOOL_ATTEND_GLOBAL =
  /(?<![\p{L}])([Cc]hodím|[Cc]hodíme|[Nn]avštěvuji|[Nn]avštěvuju|[Nn]avštevujem|chodím do školy|chodím do školky)(?![\p{L}])[^.!?]{0,24}?(školu|školy|školky|školku)(?![\p{L}])(?:\s+(?:v|ve|na))?(?:\s+\p{Lu}[\p{L}-]*){1,3}/gu;
const SCHOOL_CALLED_GLOBAL =
  /(?<![\p{L}])([Šš]kola|[Šš]kolka)(?![\p{L}])\s+(?:se jmenuje|sa volá|je)\s+\p{Lu}[\p{L}-]*(?:\s+\p{Lu}[\p{L}-]*){0,2}/gu;
/**
 * Adresa řečená dítětem (P1-01, stejné vzory jako server):
 * ulice + číslo popisné, „č. p. 12", „bydlím v/na …" s vlastním
 * jménem a „adresa je …" až do konce věty. Generický vzor
 * vyžaduje vlastní jméno + číslo, které není tísňové, takže
 * „linka 112" ani „mám 5 let" se neredigují.
 */
const STREET_MARKER_GLOBAL =
  /(?<![\p{L}])(ulice|ulici|ul\.|náměstí|nám\.|třída|tř\.|alej|nábřeží)\s+[\p{L}][\p{L}-]*(?:\s+[\p{L}][\p{L}-]*)?\s+\d{1,4}(?:\/\d{1,4})?(?!\d)/giu;
const STREET_NUMBER_GLOBAL =
  /(?<![\p{L}\d])\p{Lu}[\p{L}-]{2,}(?:\s+\p{Lu}[\p{L}-]+)?\s+(?!112\b|150\b|155\b|158\b)\d{1,4}(?:\/\d{1,4})?(?!\d)/gu;
const HOUSE_NUMBER_GLOBAL =
  /(?<![\p{L}])(č\.\s?p\.|číslo popisné)\s*\d{1,4}(?:\/\d{1,4})?(?!\d)/giu;
const LIVE_AT_GLOBAL =
  /(?<![\p{L}])([Bb]ydlím|[Bb]ydlíme|[Bb]ývam|[Bb]ývame)(?![\p{L}])\s+(?:na|v|ve)\s+\p{Lu}[\p{L}-]*(?:\s+\p{Lu}[\p{L}-]*)?(?:\s+\d{1,4}(?:\/\d{1,4})?)?/gu;
const ADDRESS_IS_GLOBAL =
  /(?<![\p{L}])([Aa]dresa)(?![\p{L}])(?:\s+je|\s*:)\s+[^.!?\n]{3,80}/giu;
/** Město těsně před PSČ („Pardubice [PSČ]") je součást adresy. */
const CITY_PSC_GLOBAL =
  /(?<![\p{L}])\p{Lu}[\p{L}-]+(?:\s+\p{Lu}[\p{L}-]+)?\s+\[PSČ\]/gu;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Nahradí všechny výskyty doslovného řetězce daným tokenem. Shoda je
 * jen na hranici slova (s podporou české diakritiky), takže se
 * neredigují delší slova, která řetězec jen obsahují.
 */
function replaceLiteral(text: string, literal: string, token: string): string {
  const value = literal.trim();
  if (value.length === 0) return text;
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}_])${escapeRegExp(value)}(?![\\p{L}\\p{N}_])`,
    "giu",
  );
  return text.replace(pattern, token);
}

/** Domácí adresa ze settings ve tvaru, který vkládá fillAddress. */
function homeAddressText(settings: PrivacySettings | undefined): string | null {
  if (settings?.street && settings?.houseNumber && settings?.city) {
    return `${settings.street} ${settings.houseNumber}, ${settings.city}`;
  }
  return null;
}

/**
 * Zrediguje osobní údaje v textu. Bez settings se redigují jen obecné
 * vzory (telefon, e-mail, ukázková adresa) — adresa a jméno ze settings
 * potřebují nastavení, které zná jen volající.
 *
 * Jméno, telefon a e-mail se redigují VŽDY. Adresa se rediguje taky —
 * s jedinou výjimkou: `settings.allowAddress === true` (AI zapnuté,
 * rozhodnutí Jiřího 10. 12. 2026), pak adresa v textu zůstane.
 */
function redact(text: string, settings: PrivacySettings | undefined, alwaysAddress: boolean): string {
  let out = text;
  const redactAddress = alwaysAddress || settings?.allowAddress !== true;
  // Známé hodnoty ze settings nejdřív celé, ať generické vzory
  // adresu nerozsekají na víc tokenů.
  if (redactAddress) {
    const address = homeAddressText(settings);
    if (address) out = replaceLiteral(out, address, TOKEN_ADDRESS);
    out = replaceLiteral(out, DEMO_ADDRESS, TOKEN_ADDRESS);
    if (settings?.street) out = replaceLiteral(out, settings.street, TOKEN_ADDRESS);
    if (settings?.city) out = replaceLiteral(out, settings.city, TOKEN_ADDRESS);
  }
  const name = settings?.childName?.trim();
  if (name) {
    out = replaceLiteral(out, name, TOKEN_NAME);
    for (const part of name.split(/\s+/)) {
      if (part.length >= 2) out = replaceLiteral(out, part, TOKEN_NAME);
    }
  }
  // Obecné vzory: e-mail, odkaz, rodné číslo, datum a telefon
  // vždy; škola a řečené jméno taky vždy (ani při allowAddress).
  out = out.replace(EMAIL_GLOBAL, TOKEN_EMAIL);
  out = out.replace(URL_GLOBAL, "[ODKAZ]");
  out = out.replace(BIRTH_NUMBER_GLOBAL, TOKEN_DATE);
  out = out.replace(DATE_GLOBAL, TOKEN_DATE);
  out = out.replace(PHONE_GLOBAL, TOKEN_PHONE);
  out = out.replace(SCHOOL_ATTEND_GLOBAL, TOKEN_SCHOOL);
  out = out.replace(SCHOOL_NAME_GLOBAL, TOKEN_SCHOOL);
  out = out.replace(SCHOOL_CALLED_GLOBAL, TOKEN_SCHOOL);
  out = out.replace(NAME_TRIGGER_GLOBAL, "$1 [JMÉNO]");
  out = out.replace(NAME_JSEM_GLOBAL, "$1 [JMÉNO]");
  if (redactAddress) {
    out = out.replace(PSC_GLOBAL, TOKEN_PSC);
    out = out.replace(CITY_PSC_GLOBAL, TOKEN_ADDRESS);
    out = out.replace(ADDRESS_IS_GLOBAL, "$1 [ADRESA]");
    out = out.replace(STREET_MARKER_GLOBAL, TOKEN_ADDRESS);
    out = out.replace(LIVE_AT_GLOBAL, "$1 [ADRESA]");
    out = out.replace(STREET_NUMBER_GLOBAL, TOKEN_ADDRESS);
    out = out.replace(HOUSE_NUMBER_GLOBAL, TOKEN_ADDRESS);
  }
  return out;
}

export function redactForAI(text: string, settings?: PrivacySettings): string {
  return redact(text, settings, false);
}

/**
 * Silná redakce pro odeslání záznamů hovorů (P1-01): adresa se
 * rediguje VŽDY, výjimka allowAddress pro AI dispečera tu
 * neplatí — záznam jde na server k vylepšení odpovědí, ne do
 * živého hovoru. Server redakci zopakuje (redactForServer).
 */
export function redactStrong(text: string, settings?: PrivacySettings): string {
  return redact(text, settings, true);
}

/** Zpráva v historii hovoru pro AI (stejný tvar jako ChatMessage v ai.ts). */
export interface RedactableMessage {
  role: "user" | "model";
  text: string;
}

/**
 * Zrediguje celou historii hovoru. Vrátí nové pole, vstup nemění.
 * Bez settings se redigují jen obecné vzory (telefon, e-mail).
 * S `settings.allowAddress === true` projde adresa (AI zapnuté,
 * rozhodnutí Jiřího 10. 12. 2026); jméno, telefon a e-mail se
 * redigují vždy.
 */
export function redactHistory(
  history: RedactableMessage[],
  settings?: PrivacySettings,
): RedactableMessage[] {
  return history.map((m) => ({ role: m.role, text: redactForAI(m.text, settings) }));
}
