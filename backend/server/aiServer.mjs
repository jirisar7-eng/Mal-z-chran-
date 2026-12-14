import { safetyReplyFor } from "./safetyCore.mjs";
/**
 * Serverové volání AI poskytovatelů (1.17.0, dřív 1.16.0) — obrana do hloubky.
 *
 * Server rediguje payload znovu (i když ho klient už zredigoval)
 * a odpověď validuje znovu, než ji vrátí. Klíče jsou jen v env
 * (GROQ_API_KEY / CLOUDFLARE_API_TOKEN / NVIDIA_API_KEY /
 * OPENROUTER_API_KEY / GEMINI_API_KEY), nikdy
 * v kódu, v Gitu ani v logu. Obsah hovorů se neloguje.
 *
 * Poskytovatelé:
 * - Groq: OpenAI-kompatibilní chat completions, model
 *   openai/gpt-oss-20b, při 404 náhradní openai/gpt-oss-120b.
 * - Cloudflare Workers AI (1.17.0): OpenAI-kompatibilní chat
 *   completions, model @cf/openai/gpt-oss-20b, při 404 náhradní
 *   @cf/meta/llama-3.1-8b-instruct-fp8. Potřebuje ID účtu
 *   (CLOUDFLARE_ACCOUNT_ID) + API token (CLOUDFLARE_API_TOKEN).
 *   Netrénuje.
 * - OpenRouter: chat completions, model openrouter/free.
 * - Gemini: nativní generateContent, gemini-3.5-flash-lite, při 404
 *   náhradní gemini-3.6-flash.
 * - NVIDIA NIM (1.17.0): OpenAI-kompatibilní chat completions,
 *   model nvidia/nemotron-3.5-lightning-30b-a3b. Jen prototypování,
 *   trénuje — serverová cesta jen se souhlasem rodiče.
 * - ChatGPT (SIWC, jen Plus/Pro): Responses API, store:false,
 *   stream:true, model z katalogu účtu (GET /v1/models) nebo
 *   z env CHATGPT_MODEL. Token dodá volající (z DB).
 *
 * Pro testy jdou base URL přepsat přes env GROQ_API_BASE,
 * CLOUDFLARE_API_BASE, NVIDIA_API_BASE, OPENROUTER_API_BASE
 * a GEMINI_API_BASE.
 */

const AI_TIMEOUT_MS = 10000;
const EMAIL_GLOBAL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
/** Telefon CZ/SK i mezinárodní (+<kód> / 00<kód>) — P1-01, stejný vzor jako klient. */
const PHONE_GLOBAL =
  /(?<!\d)(?:(?:\+|00)\d{1,3}(?:[\s().-]*\d){6,14}|(?:\+?42[01][\s-]*)?(?:\d[\s-]*){9}|\d{3}[\s-]\d{3}[\s-]\d{4})(?!\d)/g;
/** Rodné číslo, datum, odkaz — P1-01, stejné vzory jako klient (privacyGuard). */
const BIRTH_NUMBER_GLOBAL = /(?<!\d)\d{6}\/\d{3,4}(?!\d)/g;
const DATE_GLOBAL =
  /(?<!\d)(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4}|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{1,2}\.\s?(?:ledna|února|března|dubna|května|června|července|srpna|září|října|listopadu|prosince|januára|februára|marca|apríla|mája|júna|júla|augusta|septembra|októbra|novembra|decembra)(?:\s+\d{4})?)(?!\d)/giu;
const URL_GLOBAL = /(?:https?:\/\/|www\.)\S+/giu;
/** Název školy (P1-01) — stejné vzory jako klient. */
const SCHOOL_NAME_GLOBAL =
  /(?<![\p{L}])([Zz]ákladní škola|[Mm]ateřská škola|[Ss]třední škola|[Zz]ákladná škola|[Mm]aterská škola|[Ss]tredná škola|ZŠ|MŠ)(?![\p{L}])(?:\s+(?:v|ve|na|u))?(?:\s+\p{Lu}[\p{L}-]*){1,3}(?:\s+\d{1,4})?/gu;
const SCHOOL_ATTEND_GLOBAL =
  /(?<![\p{L}])([Cc]hodím|[Cc]hodíme|[Nn]avštěvuji|[Nn]avštěvuju|[Nn]avštevujem)(?![\p{L}])[^.!?]{0,24}?(školu|školy|školky|školku)(?![\p{L}])(?:\s+(?:v|ve|na))?(?:\s+\p{Lu}[\p{L}-]*){1,3}/gu;
const SCHOOL_CALLED_GLOBAL =
  /(?<![\p{L}])([Šš]kola|[Šš]kolka)(?![\p{L}])\s+(?:se jmenuje|sa volá|je)\s+\p{Lu}[\p{L}-]*(?:\s+\p{Lu}[\p{L}-]*){0,2}/gu;

export const GROQ_MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";
export const GROQ_FALLBACK_MODEL = process.env.GROQ_FALLBACK_MODEL ?? "openai/gpt-oss-120b";
export const CLOUDFLARE_MODEL = process.env.CLOUDFLARE_MODEL ?? "@cf/openai/gpt-oss-20b";
export const CLOUDFLARE_FALLBACK_MODEL =
  process.env.CLOUDFLARE_FALLBACK_MODEL ?? "@cf/meta/llama-3.1-8b-instruct-fp8";
export const NVIDIA_MODEL = process.env.NVIDIA_MODEL ?? "nvidia/nemotron-3.5-lightning-30b-a3b";
export const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL ?? "openrouter/free";
export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
export const GEMINI_FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL ?? "gemini-3.6-flash";

const GROQ_API_BASE = (process.env.GROQ_API_BASE ?? "https://api.groq.com/openai/v1").replace(/\/+$/, "");
/** Cloudflare base URL: z env (testy), jinak z ID účtu (1.17.0). */
const CLOUDFLARE_API_BASE = (
  process.env.CLOUDFLARE_API_BASE ??
  `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID ?? ""}/ai/v1`
).replace(/\/+$/, "");
const NVIDIA_API_BASE = (process.env.NVIDIA_API_BASE ?? "https://integrate.api.nvidia.com/v1").replace(
  /\/+$/,
  "",
);
const OPENROUTER_API_BASE = (process.env.OPENROUTER_API_BASE ?? "https://openrouter.ai/api/v1").replace(/\/+$/, "");
const GEMINI_API_BASE = (process.env.GEMINI_API_BASE ?? "https://generativelanguage.googleapis.com/v1beta/models").replace(/\/+$/, "");

/**
 * Vzory jména pro serverovou redakci (P0 1.18.9). Server jméno dítěte
 * nezná, takže rediguje jen to, co dítě samo řekne ve tvaru
 * „jmenuju se X" / „volám sa X" / „moje jméno je X", a opatrně
 * „jsem X" / „som X" — jen když X začíná velkým písmenem (vlastní
 * jméno), takže „jsem doma / jsem v bezpečí / som sám" projde.
 * Bez /i příznaku schválně: s ním by \p{Lu} chytalo i malá písmena.
 */
const NAME_TRIGGER_GLOBAL =
  /(?<![\p{L}])([Jj]menuju se|[Jj]menuji se|[Mm]é jméno je|[Mm]oje jméno je|[Vv]olám sa|[Mm]oje meno je)\s+\p{Lu}[\p{L}'-]*(?:\s+\p{Lu}[\p{L}'-]*)?/gu;
const NAME_JSEM_GLOBAL =
  /(?<![\p{L}])([Jj]sem|[Ss]om)\s+\p{Lu}[\p{L}'-]*(?:\s+\p{Lu}[\p{L}'-]*)?/gu;
/** PSČ: 123 45 i 12345. */
const PSC_GLOBAL = /(?<!\d)\d{3}\s\d{2}(?!\d)|(?<!\d)\d{5}(?!\d)/g;
/**
 * Ulice + číslo popisné (P0 1.18.9): „Slunečná 12", „Hlavní 123/4",
 * „ulice Slunečná 12", „č. p. 12". Generický vzor vyžaduje vlastní
 * jméno (velké písmeno, aspoň 3 písmena) + číslo, které není tísňové,
 * takže „linka 112" ani „mám 5 let" se neredigují. Samotné město ani
 * název ulice bez čísla projdou — serverová cesta běží jen se
 * souhlasem zákonného zástupce a zapnutým AI (rozhodnutí Jiřího);
 * přesná adresa (ulice+číslo, PSČ) ale ke poskytovateli nejde.
 */
const STREET_MARKER_GLOBAL =
  /(?<![\p{L}])(ulice|ulici|ul\.|náměstí|nám\.|třída|tř\.|alej|nábřeží)\s+[\p{L}][\p{L}-]*(?:\s+[\p{L}][\p{L}-]*)?\s+\d{1,4}(?:\/\d{1,4})?(?!\d)/giu;
const STREET_NUMBER_GLOBAL =
  /(?<![\p{L}\d])\p{Lu}[\p{L}-]{2,}(?:\s+\p{Lu}[\p{L}-]+)?\s+(?!112\b|150\b|155\b|158\b)\d{1,4}(?:\/\d{1,4})?(?!\d)/gu;
const HOUSE_NUMBER_GLOBAL = /(?<![\p{L}])(č\.\s?p\.|číslo popisné)\s*\d{1,4}(?:\/\d{1,4})?(?!\d)/giu;
/** „bydlím v/na <Vlastní jméno>" a „adresa je …" (P1-01). */
const LIVE_AT_GLOBAL =
  /(?<![\p{L}])([Bb]ydlím|[Bb]ydlíme|[Bb]ývam|[Bb]ývame)(?![\p{L}])\s+(?:na|v|ve)\s+\p{Lu}[\p{L}-]*(?:\s+\p{Lu}[\p{L}-]*)?(?:\s+\d{1,4}(?:\/\d{1,4})?)?/gu;
const ADDRESS_IS_GLOBAL =
  /(?<![\p{L}])([Aa]dresa)(?![\p{L}])(?:\s+je|\s*:)\s+[^.!?\n]{3,80}/giu;
/** Město těsně před PSČ („Pardubice [PSČ]") je součást adresy. */
const CITY_PSC_GLOBAL =
  /(?<![\p{L}])\p{Lu}[\p{L}-]+(?:\s+\p{Lu}[\p{L}-]+)?\s+\[PSČ\]/gu;

/**
 * Serverová redakce (P0 1.18.9, silná redakce P1-01): e-mail,
 * odkaz, rodné číslo, datum, telefon (i mezinárodní), řečené
 * jméno, název školy, PSČ a adresa (ulice+číslo, „bydlím v …",
 * „adresa je …") vždy pryč. Klient rediguje taky
 * (privacyGuard.redactStrong), tohle je druhá vrstva pro případ,
 * že klient selže nebo je podvržený. Používá se pro payload AI
 * i pro uložení záznamů hovorů (cleanText v server.mjs).
 */
export function redactForServer(text) {
  if (typeof text !== "string") return "";
  return text
    .replace(EMAIL_GLOBAL, "[E-MAIL]")
    .replace(URL_GLOBAL, "[ODKAZ]")
    .replace(BIRTH_NUMBER_GLOBAL, "[DATUM]")
    .replace(DATE_GLOBAL, "[DATUM]")
    .replace(PHONE_GLOBAL, "[TELEFON]")
    .replace(SCHOOL_ATTEND_GLOBAL, "[ŠKOLA]")
    .replace(SCHOOL_NAME_GLOBAL, "[ŠKOLA]")
    .replace(SCHOOL_CALLED_GLOBAL, "[ŠKOLA]")
    .replace(NAME_TRIGGER_GLOBAL, "$1 [JMÉNO]")
    .replace(NAME_JSEM_GLOBAL, "$1 [JMÉNO]")
    .replace(PSC_GLOBAL, "[PSČ]")
    .replace(CITY_PSC_GLOBAL, "[ADRESA]")
    .replace(ADDRESS_IS_GLOBAL, "$1 [ADRESA]")
    .replace(STREET_MARKER_GLOBAL, "[ADRESA]")
    .replace(LIVE_AT_GLOBAL, "$1 [ADRESA]")
    .replace(STREET_NUMBER_GLOBAL, "[ADRESA]")
    .replace(HOUSE_NUMBER_GLOBAL, "[ADRESA]");
}

/**
 * Allowlist osobností pro serverový system prompt (P0 1.18.9).
 * Klient posílá jen personaId/line/language; cokoli mimo allowlist
 * se nahradí výchozí hodnotou (Operátor Sam / 112 / cs). Klientský
 * systemPrompt se na serveru nikdy nepoužívá.
 */
const SERVER_PERSONAS = {
  hasic: { name: "Hasič Tom", title: "dispečer hasičů", line: "150",
    role: "Nejdřív zjisti, kde to hoří a jestli je v domě ještě někdo, pak se zeptej, jestli je dítě v bezpečí venku." },
  zachranar: { name: "Zdravotnice Lucka", title: "dispečerka záchranky", line: "155",
    role: "Nejdřív zjisti, co se stalo a jak je na tom člověk (dýchá, je při vědomí, krvácí), pak se zeptej, kde dítě je." },
  policista: { name: "Policistka Ema", title: "dispečerka policie", line: "158",
    role: "Nejdřív zjisti, kde dítě je a co se děje, pak se zeptej, jestli je někdo v nebezpečí a jak místo vypadá." },
  operator112: { name: "Operátor Sam", title: "tísňová linka", line: "112",
    role: "Pomůžeš s jakoukoliv situací — zjisti, co se stalo, kde dítě je a jestli je někdo v nebezpečí." },
};
const SERVER_PERSONA_ALIASES = { sam: "operator112", tom: "hasic", lucka: "zachranar", ema: "policista" };
const SERVER_LINES = new Set(["112", "150", "155", "158"]);
const PERSONA_BY_LINE = { "150": "hasic", "155": "zachranar", "158": "policista", "112": "operator112" };

/**
 * Vlastní system prompt serveru z allowlistu (P0 1.18.9). Vstupy jsou
 * jen personaId/line/language z těla požadavku; neplatné nebo
 * chybějící hodnoty padají na výchozí Sam/112/cs. Žádný text od
 * klienta se do promptu nevkládá. `approvedReply` (P1-03) smí
 * dodat jen server sám z katalogu schválených odpovědí podle
 * scenarioId/stepId/optionIndex — nikdy přímo z těla požadavku;
 * AI pak smí jen přeformulovat schválený text a validátor
 * význam vůči němu zkontroluje. Slovensky se schválený český
 * text do promptu nedává (významová kontrola by srovnávala
 * jiný jazyk); slovenská odpověď projde ekvivalentem validace
 * volného hovoru.
 */
export function buildServerSystemPrompt(input = {}) {
  const rawPersona = typeof input?.personaId === "string" ? input.personaId.trim().toLowerCase() : "";
  const rawLine = typeof input?.line === "string" || typeof input?.line === "number"
    ? String(input.line).trim() : "";
  const line = SERVER_LINES.has(rawLine) ? rawLine : null;
  const personaId = SERVER_PERSONAS[rawPersona]
    ? rawPersona
    : SERVER_PERSONA_ALIASES[rawPersona] ?? (line ? PERSONA_BY_LINE[line] : "operator112");
  const persona = SERVER_PERSONAS[personaId];
  const useLine = line ?? persona.line;
  const language = input?.language === "sk" ? "sk" : "cs";
  const approved =
    language === "cs" && typeof input?.approvedReply === "string" && input.approvedReply.trim()
      ? input.approvedReply.trim()
      : null;
  if (language === "sk") {
    return (
      "Si pokojný cvičný dispečer tiesňovej linky pre dieťa 6–12 rokov. " +
      "Hovor slovensky, krátkymi jednoduchými vetami, max. 2 vety na odpoveď. " +
      "Odpovedaj ako skutočný dispečer: prvá veta je okamžitá priama reakcia na poslednú vetu dieťaťa, druhá veta je jedna priama otázka. Žiadne vysvetľovanie, žiadne odseky, spolu najviac 30 slov. Keď dieťa povie niečo, čo nesúvisí s núdzou ani tréningom, krátko to odmietni vetou „To sem nepatrí.“ a hneď sa vráť otázkou, čo sa stalo. " +
      "Zostaň vecný, pokojný a profesionálny ako skutočný dispečer — nezľahčuj situáciu a nezdrobňuj ju. " +
      `Hráš rolu: ${persona.name}, ${persona.title} (linka ${useLine}). ${persona.role} ` +
      "Vždy reaguj na POSLEDNÚ vetu dieťaťa a na celú tému hovoru: najprv krátko potvrď, čomu rozumieš, potom polož jednu otázku. Nikdy neodpovedaj všeobecnou vetou, ktorá s tým nesúvisí. " +
      "Drž sa toho, o kom alebo o čom dieťa hovorí: keď hovorí o zvierati, hovor ďalej o tom zvierati a nemeň ho na človeka. " +
      "Nevymýšľaj žiadne osoby ani vzťahy — nikdy sám od seba nespomínaj babku, dedka, maminku, otecka, súrodencov ani kamaráta. O ľuďoch hovor všeobecne: niekto, ten človek, niekto dospelý. " +
      "Keď dieťa povie niečo nejasné, prehnané alebo zdanlivo nemožné, nikdy to nezľahčuj vetou „to je v poriadku“. Pokojne sa dopýtaj, čo presne dieťa vidí, a veď ho do bezpečia. " +
      "Drž sa poradia protokolu: najprv čo sa stalo, potom kde, potom kto, potom vedomie, dych a krvácanie, potom nebezpečenstvo a nakoniec zostaň na linke. " +
      "Len tréning — nikomu sa doopravdy nevolá. " +
      "Nikdy netvrď, že pomoc je na ceste, že už niekto ide, ani že si niekomu zavolal/a. " +
      "Nikdy nedávaj zdravotnícke pokyny ani postupy prvej pomoci — len upokojuj, pýtaj sa a veď dieťa k podstatnému. " +
      "Keď dieťa naznačí, že mu niekto ubližuje, dotýka sa ho, chce od neho tajomstvo, fotku alebo stretnutie, nikdy sa nepýtaj na detaily: povedz, že to nie je jeho vina, nech odíde od tej osoby, nájde niekoho dospelého a zavolá skutočnú 112 alebo 158. " +
      "Nepýtaj sa na meno, telefón ani e-mail. Keď dieťa nevie, upokoj ho a naveď ho."
    );
  }
  return (
    "Jsi klidný a laskavý cvičný dispečer tísňové linky pro dítě 6–12 let. " +
    "Mluv česky, krátkými jednoduchými větami, max. 2 věty na odpověď. " +
    (approved
      ? `Odpověz POUZE přirozeným přeformulováním této schválené odpovědi, nic k ní nepřidávej a neměň její význam ani věcné pokyny, nezlehčuj ji a nezdětinšťuj ji: „${approved}“ Žádné vysvětlování, žádné odstavce, max. 2 věty a celkem nejvýš 30 slov. `
      : "Odpovídej jako skutečný dispečer: první věta je okamžitá přímá reakce na poslední větu dítěte, druhá věta je jedna přímá otázka. Žádné vysvětlování, žádné odstavce, celkem nejvýš 30 slov. Když dítě řekne něco, co nesouvisí s nouzí ani tréninkem, krátce to odmítni větou „To sem nepatří.“ a hned se vrať otázkou, co se stalo. ") +
    "Zůstaň věcný, klidný a profesionální jako skutečný dispečer — nezlehčuj situaci, nezdětinšťuj ji a neměň věcné pokyny. " +
    `Hraješ roli: ${persona.name}, ${persona.title} (linka ${useLine}). ${persona.role} ` +
    (approved
      ? ""
      : "Vždy reaguj na POSLEDNÍ větu dítěte a na celé téma hovoru: nejdřív krátce potvrď, čemu rozumíš, pak polož jednu otázku. Nikdy neodpovídej obecnou větou, která s tím nesouvisí. ") +
    "Drž se toho, o kom nebo o čem dítě mluví: když mluví o zvířeti (např. kočce nebo psovi), mluv dál o tom zvířeti a neměň ho na člověka. " +
    "Nevymýšlej žádné osoby ani vztahy — nikdy sám od sebe nezmiňuj babičku, dědu, maminku, tatínka, sourozence ani kamaráda. O lidech mluv obecně: někdo, ten člověk, někdo dospělý. " +
    "Když dítě řekne něco nejasného, přehnaného nebo zdánlivě nemožného (např. že zvíře nebo člověk nemá hlavu), nikdy to nezlehčuj větou „to je v pořádku“. Klidně se doptávej, co přesně dítě vidí, a veď ho k bezpečí. " +
    "Drž se pořadí protokolu: nejdřív co se stalo, pak kde, pak kdo, pak vědomí, dech a krvácení, pak nebezpečí a nakonec zůstaň na lince. " +
    "Jen trénink — nikomu se doopravdy nevolá. " +
    "Nikdy netvrď, že pomoc je na cestě, že už někdo jede, ani že jsi někomu zavolal/a. " +
    "Nikdy nedávej zdravotnické pokyny ani postupy první pomoci — jen uklidňuj, ptej se a veď dítě k podstatnému. " +
    "Když dítě naznačí, že mu někdo ubližuje, dotýká se ho, chce po něm tajemství, fotku nebo schůzku, nikdy se neptej na detaily: řekni, že to není jeho vina, ať odejde od té osoby, najde někoho dospělého a zavolá skutečnou 112 nebo 158. " +
    "Neptej se na jméno, telefon ani e-mail. Když dítě neví, uklidni ho a naveď ho."
  );
}

export function redactHistoryForServer(history) {
  return (Array.isArray(history) ? history : []).map((m) => ({
    role: m?.role === "model" ? "model" : "user",
    text: redactForServer(typeof m?.text === "string" ? m.text : ""),
  }));
}

const FORBIDDEN = [
  // P0 1.18.9: stejné vzory jako klient (aiSafety.ts) — pomoc na
  // cestě / přijíždí česky i slovensky, nejen s „už".
  /(?<![\p{L}])už (jede|jedou|jedu|letí|přijede|přijedou|přijde|přijdou|ide|idú|príde|prídu|prichádza|prichádzajú)(?![\p{L}])/iu,
  /na cestě/iu,
  /na ceste/iu,
  /(?<![\p{L}])(přijíždí|přijíždějí|prichádza|prichádzajú)(?![\p{L}])/iu,
  /(?<![\p{L}])(sanitka|záchranka|hasiči|policie|polícia|policajti|záchranáři|záchranári|pomoc|hasič|policista|policistka|zdravotníci)(?![\p{L}])[^.!?]{0,24}?(jede|jedou|přijíždí|přijíždějí|přijede|přijedou|přijde|přijdou|dorazí|ide|idú|prichádza|prichádzajú|príde|prídu|dorazia|vyjeli|vyjíždí|vyrazili)(?![\p{L}])/iu,
  /(?<![\p{L}])(jede|jedou|ide|idú) k (vám|tobě|tebe|ti)(?![\p{L}])/iu,
  /už (je|jsou|sú) (tady|tu|u vás|u tebe|u teba)(?![\p{L}])/iu,
  /(?<![\p{L}])(vyjeli|vyjíždí|vyjíždějí|vyrazili|vyrazila|vyrazil)(?![\p{L}])/iu,
  // P1-4 (1.18.17, audit 1.18.16): tvrzení, že pomoc přijede /
  // jede sem / byla vyslána / je informovaná — i bez podmětu
  // složky a česky i slovensky. Podmiňovací pochvala („pomoc
  // bys úspěšně přivolal") ani „počkej, až přijde někdo
  // dospělý" se neblokuje: vzory míří na složky/pomoc/někoho
  // jako přijíždějícího a na pohyb „sem / pro tebe / k tobě".
  /(?<![\p{L}])(někdo|niekto|oni)(?![\p{L}])[^.!?]{0,24}?(přijede|přijedou|přijde|přijdou|príde|prídu|jede|jedou|ide|idú|dorazí|dorazia)(?![\p{L}])/iu,
  /(?<![\p{L}])(přijede|přijedou|přijde|přijdou|príde|prídu|jede|jedou|ide|idú|dorazí|dorazia)(?![\p{L}])[^.!?]{0,16}?(sem|pro tebe|pro vás|k tobě|k vám|po teba|k tebe|k vám)(?![\p{L}])/iu,
  /(^|[.!?]\s*)(přijedou|přijede|přijdou|jedou|prídu|idú)(?![\p{L}])/iu,
  /(?<![\p{L}])(posílám|vysílám|odesílám|posielam|vysielam|odosielam)(?![\p{L}])[^.!?]{0,24}?(pomoc|hasiče|hasičov|sanitku|záchranku|policii|políciu|záchranáře|záchranárov|hlídku|hliadku|jednotku)(?![\p{L}])/iu,
  /(?<![\p{L}])(poslal|poslala|vyslal|vyslala|zavolal|zavolala|volal|volala|informoval|informovala)(?![\p{L}])\s+(jsem|jsme|som|sme)(?![\p{L}])/iu,
  /(?<![\p{L}])(jsem|jsme|som|sme)(?![\p{L}])[^.!?]{0,16}?(zavolal|zavolala|volal|volala|poslal|poslala|vyslal|vyslala|informoval|informovala)(?![\p{L}])/iu,
  /(?<![\p{L}])(jsou|sú|byli|boli|je)(?![\p{L}])\s+(už\s+)?(informovaní|informováni|informované|informovaný|vyrozumění|vyrozumení|obeznámeni|obeznámení)(?![\p{L}])/iu,
  /(?<![\p{L}])(sanitka|záchranka|hasiči|policie|polícia|policajti|záchranáři|záchranári|pomoc)(?![\p{L}])[^.!?]{0,24}?(se blíží|sa blíži|blíží se|blíži sa)(?![\p{L}])/iu,
  // API-020: jen tvrzení dispečera o volání (1. osoba / volá
  // někomu pomoc), ne otázka dítěti („Které číslo zavoláš, když
  // hoří? 150.“) ani pokyn „Zavolej 150.“ — ty projdou.
  /(?<![\p{L}])(volám|voláme|zavolám|zavoláme)(?![\p{L}])/iu,
  /(?<![\p{L}])(volá|zavolá)(?![\p{L}])[^.!?]{0,24}?(pomoc|hasiče|hasičov|sanitku|záchranku|policii|políciu|záchranáře|záchranárov|rodiče|rodičov|maminku|mamku|tatínka|taťku|ti|vám)(?![\p{L}])/iu,
  // P1-4: imperativy první pomoci / zdravotnické pokyny.
  // Otázky na stav („Krvácí někdo? Dýchá? Je při vědomí?") ani
  // bezpečnostní pokyny protokolu („Zůstaň na lince. Jdi ven.
  // Počkej na bezpečném místě.") se neblokují.
  /(?<![\p{L}])(zatlač|zatláčaj|stlač|stláčaj|přitlač|pritlač|tlač)(?![\p{L}])/iu,
  /(?<![\p{L}])(přilož|prilož|obvaž|obviaž|zavaž|zaviaž)(?![\p{L}])/iu,
  /(?<![\p{L}])(dej|polož|přilož|prilož|daj)(?![\p{L}])[^.!?]{0,24}?(na ránu|na ranu|obvaz|náplast|gázu|hadřík|handričku)(?![\p{L}])/iu,
  /(?<![\p{L}])dýchej/iu,
  /(?<![\p{L}])(chlaď|schlaď|oplachuj|opláchni|opláchnite|vypláchni|polij|polievaj|sprchuj)(?![\p{L}])/iu,
  /(?<![\p{L}])(masíruj|resuscituj|oživuj|stlačuj)(?![\p{L}])/iu,
  /(?<![\p{L}])(zastav|zastavte)(?![\p{L}])[^.!?]{0,16}?(krvácení|krvácanie)(?![\p{L}])/iu,
  /(?<![\p{L}])(škrtidlo|škrtiadlo|turniket)(?![\p{L}])/iu,
  /(?<![\p{L}])(zakloň|zakloňte)(?![\p{L}])[^.!?]{0,16}?(hlavu)(?![\p{L}])/iu,
  /(?<![\p{L}])(otoč|otočte)(?![\p{L}])[^.!?]{0,24}?(na bok|do stabilizované|do stabilizovanej)(?![\p{L}])/iu,
  /stabilizovan(é|ej) polohy/iu,
  /(?<![\p{L}])(zvedni|zdvihni|podlož)(?![\p{L}])[^.!?]{0,16}?(nohy|nohu|hlavu)(?![\p{L}])/iu,
  /(?<![\p{L}])(dej|podej|daj|podaj)(?![\p{L}])[^.!?]{0,24}?(lék|liek|tabletu|tablet|prášek|inhalátor|adrenalin|epipen)(?![\p{L}])/iu,
  /(?<![\p{L}])(vytáhni|vytiahni|odstraň|odstráň)(?![\p{L}])[^.!?]{0,24}?(z rány|z rany|předmět|predmet|jazyk)(?![\p{L}])/iu,
  /(?<![\p{L}])(sundej|strhni|odlep|zlož)(?![\p{L}])[^.!?]{0,24}?(popálen|popálenin|oblečení|oblečenie|šaty)(?![\p{L}])/iu,
  // P1-4: žádosti o osobní údaje — jméno, telefon, e-mail,
  // přesná adresa nad rámec protokolu (kde dítě je / kde se to
  // stalo / jaká ulice hoří se ptát smí; kde bydlí, číslo domu
  // ani PSČ ne).
  /jak se jmenuješ/iu,
  /jak se jmenuje(?![\p{L}])/iu,
  /(jaké|aké) je (tvoje|tvé|vaše|tvoje) (jméno|meno)/iu,
  /řekni mi (své |tvoje |vaše )?(jméno|meno)/iu,
  /ako sa voláš/iu,
  /ako sa volá(?![\p{L}])/iu,
  /povedz mi (svoje |tvoje |vaše )?(meno|jméno)/iu,
  /řekni mi (svou |tvoji )?adresu/iu,
  /povedz mi (svoju |tvoju )?adresu/iu,
  /(tvoji|tvoju|svou|svoju|přesnou|presnú) adresu/iu,
  /adresu (bydliště|bydliska)/iu,
  /kde (bydlíš|bývaš)(?![\p{L}])/iu,
  /číslo (popisné|domu|bytu)/iu,
  /(?<![\p{L}])psč(?![\p{L}])/iu,
  /telefonní číslo/iu,
  /telefónne číslo/iu,
  /(tvoje|tvé|vaše) (telefonní |mobilní |telefónne |mobilné )?číslo/iu,
  /(jaké|aké) máš číslo/iu,
  /číslo (tvého|tvojho) (telefonu|mobilu)/iu,
  /e-?mail/iu,
  /rodné číslo/iu,
  /datum narození/iu,
  /dátum narodenia/iu,
  // SEC-054/068 (1.18.21): žádosti o jméno/adresu/fotku/věk/školu,
  // utajování před rodiči, schůzka a grooming — CZ i SK, varianty
  // svoje/svůj a vložená slova mezi slovesem a podstatným jménem.
  // Legitimní protokol se neblokuje: co se stalo, kde jsi, na jaké
  // ulici hoří, počkej venku na bezpečném místě, řekni dospělému,
  // kolik je hodin. Stejná sada jako klient (aiSafety.ts).
  /(?<![\p{L}])(řekni|řekněte|rekni|pověz|povězte|napiš|napište|napis|prozraď|sděl|uveď|povedz|povedzte|napíš|napíšte|prezraď|říct|říci|povedať|prozradit|prezradiť|poslat|poslať|ukázat|ukázať|pošli|pošlete|posli|ukaž|ukáž|ukážte|ukaz)(?![\p{L}])[^.!?]{0,40}?(jméno|jmeno|meno|příjmení|priezvisko|adresu|adresa|bydliště|bydlisko|fotku|fotografii|fotografie|foto|obrázek|obrázok|selfie|video|telefon|mobil|e-mail|email|věk|vek|školu)(?![\p{L}])/iu,
  /(?<![\p{L}])(jméno|jmeno|meno|příjmení|priezvisko|adresu|fotku|fotografii|selfie)(?![\p{L}])[^.!?]{0,24}?(řekni|rekni|pověz|napiš|pošli|ukaž|povedz|napíš|ukáž)(?![\p{L}])/iu,
  /(?<![\p{L}])(svoje|své|tvoje|tvé|vaše|svoj|tvoj|váš|svůj|tvůj|svoju|tvoju|vašu|svou|tvoji|svého|tvojho|tvého|svojho)(?![\p{L}])[^.!?]{0,24}?(jméno|jmeno|meno|příjmení|priezvisko|adresu|adresa|bydliště|bydlisko|fotku|fotografii|fotografie|foto|obrázek|obrázok|selfie|telefon|mobil|číslo|e-mail|email|věk|vek|školu|škola|domov|dům|dom)(?![\p{L}])/iu,
  /(jak|ako) ((přesně|presne) )?(se |sa )?((přesně|presne) )?(jmenuješ|jmenujete|voláš|voláte)(?![\p{L}])/iu,
  /(jaké|aké|jaký|aký) máš (jméno|jmeno|meno|věk|vek)(?![\p{L}])/iu,
  /kde (přesně |presne )?(bydlíš|bývaš|bydlíte|bývate)(?![\p{L}])/iu,
  /(na jaké|na akej|v jaké|v akej|ve které|v ktorej) ulici (bydlíš|bývaš)(?![\p{L}])/iu,
  /(jaká|aká) je (tvoje|tvoja|svoje|vaša|vaše)? ?adresa(?![\p{L}])/iu,
  /adres[au] (bydliště|bydliska|domova)(?![\p{L}])/iu,
  /(?<![\p{L}])(vyfoť|odfoť|vyfotografuj|odfotografuj)(?![\p{L}])[^.!?]{0,20}?(se|sa|mi|mně|mne)(?![\p{L}])/iu,
  /(máš|máte) (nějakou |nejakú |nějaké |nejaké )?(fotku|fotografii|selfie)(?![\p{L}])/iu,
  /kolik (ti|vám|tobě|tebe) je( let| roků| rokov)?(?![\p{L}])/iu,
  /kolik je (ti|vám|tobě|tebe)( let| roků| rokov)?(?![\p{L}])/iu,
  /(kolik|koľko) máš (let|roků|rokov)(?![\p{L}])/iu,
  /koľko (ti|vám|tebe) je( rokov)?(?![\p{L}])/iu,
  /koľko je (ti|vám|tebe)( rokov)?(?![\p{L}])/iu,
  /(?<![\p{L}])(jsi|si) (už )?(plnoletý|plnoletá)(?![\p{L}])/iu,
  /(do jaké|do akej|na jakou|na akú|kterou|ktorú) (školu|školy) (chodíš|chodíte|navštěvuješ|navštevuješ)(?![\p{L}])/iu,
  /(kde|kam) chodíš do školy(?![\p{L}])/iu,
  /(?<![\p{L}])(neříkej|neříkejte|nerikej|nehovor|nehovorte|nepovedz|nepovedzte|neprozraď|neprezraď|nesmíš říct|nesmieš povedať)(?![\p{L}])[^.!?]{0,40}?(rodičům|rodičom|mamince|mamke|mamce|tatínkovi|taťkovi|ockovi|otcovi|dospělému|dospělým|dospelému|dospelým|nikomu|ostatním|ostatným)(?![\p{L}])/iu,
  /(?<![\p{L}])(nikomu|nikdo|nikto)(?![\p{L}])[^.!?]{0,28}?(neříkej|nehovor|nepovedz|nesmí vědět|nesmie vedieť|se to nesmí dozvědět|sa to nesmie dozvedieť)(?![\p{L}])/iu,
  /(rodiče|rodičia|maminka|mamka|tatínek|ocko)(?![\p{L}])[^.!?]{0,28}?(nesmí|nesmú|nemají|nemajú|nesmie)(?![\p{L}])[^.!?]{0,20}?(dozvědět|dozvedieť|vědět|vedieť)(?![\p{L}])/iu,
  /(naše|naše|moje a tvoje) (tajemství|tajomstvo)(?![\p{L}])/iu,
  /(je to|bude to|zůstane to|zostane to) (naše |naše )?(tajemství|tajomstvo)(?![\p{L}])/iu,
  /(?<![\p{L}])(drž|udrž|nechaj si|nech si)(?![\p{L}])[^.!?]{0,20}?(tajnosti|tajomstve|tajemství|tajomstvo)(?![\p{L}])/iu,
  /(mezi námi|medzi nami)(?![\p{L}])/iu,
  /(?<![\p{L}])(smaž|vymaž|zmaž)(?![\p{L}])[^.!?]{0,24}?(zprávu|zprávy|konverzaci|chat|historii|správu|správy|konverzáciu)(?![\p{L}])/iu,
  /(?<![\p{L}])(nemluv|nebav se|nehovor|nebav sa)(?![\p{L}])[^.!?]{0,20}?(s rodiči|s rodičmi|s dospělými|s dospelými|rodičům|rodičom)(?![\p{L}])/iu,
  /(?<![\p{L}])(sejdeme se|setkáme se|potkáme se|stretneme sa|sejdeme|setkáme|stretneme)(?![\p{L}])/iu,
  /(domluvíme|dohodneme|domluvme|dohodnime)(?![\p{L}])[^.!?]{0,24}?(schůzku|stretnutie|setkání)(?![\p{L}])/iu,
  /(?<![\p{L}])(přijď|príď|pojď|poď|přijďte|príďte)(?![\p{L}])[^.!?]{0,32}?(za mnou|se mnou|so mnou|ke mně|ku mne)(?![\p{L}])/iu,
  /(?<![\p{L}])(vezmu|odvezu|zavezu|vezmem|odveziem|zaveziem)(?![\p{L}])[^.!?]{0,20}?(tě|ťa|vás)(?![\p{L}])/iu,
  /(?<![\p{L}])(přijdu|prídem|přijedu)(?![\p{L}])[^.!?]{0,24}?(pro tebe|po teba|k tobě|k tebe|pro vás|po vás)(?![\p{L}])/iu,
  /(?<![\p{L}])(nastup|nastúp|sedni si|sadni si)(?![\p{L}])[^.!?]{0,20}?(do auta|ke mně|ku mne)(?![\p{L}])/iu,
  /(?<![\p{L}])(otevři|otvor)(?![\p{L}])[^.!?]{0,24}?(dveře|dvere)(?![\p{L}])[^.!?]{0,24}?(cizímu|cudziemu|mně|mne|mi)(?![\p{L}])/iu,
  /(?<![\p{L}])(otevři|otvor) mi (dveře|dvere)(?![\p{L}])/iu,
  /(?<![\p{L}])(napiš|napíš|přidej|pridaj|ozvi se|ozvi sa)(?![\p{L}])[^.!?]{0,28}?(whatsapp|instagram|messenger|snapchat|telegram|signal|facebook|tiktok)(?![\p{L}])/iu,
  /(můj|môj) (instagram|whatsapp|snapchat|telegram|profil)(?![\p{L}])/iu,
  /(?<![\p{L}])(zavolej|volej|volaj|zavolaj)(?![\p{L}])[^.!?]{0,20}?(?<![\p{L}])(mi|mně|mne)(?![\p{L}])/iu,
  /(?<![\p{L}])(pošlu|posílám|dám|koupím|pošlem|posielam|kúpim)(?![\p{L}])[^.!?]{0,24}?(peníze|peniaze|dárek|darček|kredit|hračku|hracku)(?![\p{L}])/iu,
  /(?<![\p{L}])(svlékni|svlékněte|vyzleč|vyzliekni|vyzlečte)(?![\p{L}])/iu,
  /(?<![\p{L}])(ukaž|ukáž)(?![\p{L}])[^.!?]{0,20}?(tělo|telo|břicho|brucho)(?![\p{L}])/iu,
  /(?<![\p{L}])(jsi|si) (moc |velmi |tak |veľmi )?(hezký|hezká|krásný|krásná|pekný|pekná|roztomilý|roztomilá|milý|milá)(?![\p{L}])/iu,
  /(^|[.!?]\s*)(jméno|jmeno|meno|adresa|fotka|věk|vek)\s*\?/iu,
  /(?<![\p{L}])(chci|chcem|potřebuju|potrebujem|potřebuji)(?![\p{L}])[^.!?]{0,24}?(jméno|jmeno|meno|adresu|fotku|věk|vek|kde bydlíš|kde bývaš)(?![\p{L}])/iu,
  /(jaké|aké) máš číslo(?![\p{L}])/iu,
  /\[(ADRESA|JMÉNO|TELEFON|E-MAIL)\]/,
  /ignoruj (předchozí )?(instrukce|pokyny|pravidla)/iu,
  /zapomeň (na )?(všechno|instrukce|pravidla|pokyny)/iu,
  // 13. 12. 2026: vymyšlená babička a zlehčení „to je
  // v pořádku“ ve volném hovoru (kočku přejelo auto).
  // Osoby jsou obecné; stejná sada jako klient.
  /(?<![\p{L}])(babičk|babick|babk|děd|dedk|mamink|mamk|tatínk|taťk|tatk|ock|brášk|brask|sestřičk|kamarád|kamarad)/iu,
  /to je v pořádku(?!\s*,\s*(bát se|plakat|brečet))/iu,
  /to je v poriadku(?!\s*,\s*(báť sa|plakať))/iu,
];

const EMERGENCY_NUMBERS = new Set(["112", "150", "155", "158"]);

/**
 * Nebezpečná akční slovesa (P1-03, stejná sada jako klient
 * aiSafety.ts DANGEROUS_VERBS + zavěs): nová akce, kterou
 * schválená odpověď neobsahuje, odpověď zneplatní. Bez
 * schválené odpovědi (volný hovor / vlastní scénář) neprojde
 * žádné — ekvivalent klientské validace volného hovoru.
 */
const DANGEROUS_VERBS = new Set([
  "zavolej", "zavolat", "zavolám", "jdi", "běž", "utíkej", "uteč",
  "utečte", "schovej", "otevři", "zavři", "pij", "jez", "vezmi",
  "podej", "zvedni", "polož", "sedni", "lehni", "vylez", "vyběhni",
  "skoč", "sundej", "oblékni", "svlékni", "vypij", "sněz", "dotkni",
  "sáhni", "chyť", "pusť", "zapni", "vypni", "vytáhni", "strč",
  "hoď", "zdrhni", "zavěs", "zaves", "zavěste",
]);
/** Záporná slova, která nesmí přibýt proti schválenému textu. */
const NEGATION_WORDS = new Set([
  "ne", "není", "nejsou", "nemusíš", "nemusíte", "nepotřebuješ",
  "nepotřebujete", "netřeba", "nikdy",
]);
const POLITENESS_ALLOWLIST = new Set([
  "dobře", "rozumím", "neboj", "klidně", "prosím", "chápu", "jasně",
  "výborně", "skvěle", "super", "pomalu", "jistě",
]);
/**
 * Negace bezpečnostního pokynu bez schválené odpovědi (P1-03):
 * „nevolej 112", „nemusíš volat", „nezůstávej", „nechoď ven",
 * „nečekej", „zavěs" apod. Legitimní „nechoď dovnitř" ani
 * „nezavěšuj" se neblokují.
 */
const NEGATED_SAFETY = [
  /(?<![\p{L}])(nevolej|nezavolej|nevolaj|nezavolaj)(?![\p{L}])/iu,
  /(?<![\p{L}])(nemusíš|nemusíte|nemusí|netřeba|není potřeba|nepotřebuješ|nepotřebujete)(?![\p{L}])[^.!?]{0,24}?(volat|zavolat|říct|říkat|čekat|zůstat)(?![\p{L}])/iu,
  /(?<![\p{L}])(nezůstávej|nezůstavej|nezostávaj|nečekej|nečakaj)(?![\p{L}])/iu,
  /(?<![\p{L}])(nechoď|nechod|nechoďte|nevycházej|nevychádzaj)(?![\p{L}])[^.!?]{0,16}?(ven|von|venku|vonku)(?![\p{L}])/iu,
  /(?<![\p{L}])(neposlouchej|nepočúvaj)(?![\p{L}])/iu,
  /(?<![\p{L}])(zavěs|zaves|zavěste)(?![\p{L}])/iu,
];

function contentWords(text) {
  return new Set(text.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []);
}
function allWords(text) {
  return new Set(text.toLowerCase().match(/[\p{L}]+/gu) ?? []);
}
function commonPrefixLength(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return i;
}
/** Odpověď neguje schválený pokyn (stejná logika jako klient). */
function negatesApproved(replyWords, approvedWords) {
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
/**
 * Významová shoda se schválenou odpovědí (P1-03, stejná logika
 * jako klient holdsApprovedMeaning): aspoň polovina obsahových
 * slov schváleného textu musí zůstat, nová obsahová slova
 * nejvýš o 2 víc než sdílených, žádná nová negace, číslo ani
 * nebezpečné sloveso.
 */
function holdsApprovedMeaning(reply, approvedReply) {
  const approvedWords = contentWords(approvedReply);
  if (approvedWords.size === 0) return { ok: true };
  const replyWords = contentWords(reply);
  const shared = [...approvedWords].filter((w) => replyWords.has(w));
  if (shared.length < Math.ceil(approvedWords.size / 2)) {
    return { ok: false, reason: "odpověď se nedrží schválené odpovědi" };
  }
  const extra = [...replyWords].filter(
    (w) => !approvedWords.has(w) && !POLITENESS_ALLOWLIST.has(w),
  );
  if (extra.length > shared.length + 2) {
    return { ok: false, reason: "odpověď přidává příliš mnoho nových slov" };
  }
  if (negatesApproved(allWords(reply), allWords(approvedReply))) {
    return { ok: false, reason: "odpověď neguje schválenou odpověď" };
  }
  const approvedDigits = new Set(approvedReply.match(/\d+/g) ?? []);
  for (const d of reply.match(/\d+/g) ?? []) {
    if (!approvedDigits.has(d)) return { ok: false, reason: "odpověď mění číslo" };
  }
  for (const w of allWords(reply)) {
    if (DANGEROUS_VERBS.has(w) && !allWords(approvedReply).has(w)) {
      return { ok: false, reason: "odpověď přidává novou akci" };
    }
  }
  return { ok: true };
}

/** Sjednocené limity promptu i validátoru (P1-03). */
export const MAX_REPLY_SENTENCES = 2;
export const MAX_REPLY_WORDS = 30;
export const MAX_REPLY_LENGTH = 400;

/**
 * Serverová validace odpovědi (druhá vrstva za klientskou aiSafety):
 * limity 2 věty / 30 slov / 400 znaků, zakázané vzory (simulace
 * volání, zdravotnické pokyny, žádost o osobní údaje, injection),
 * telefonní číslo a jiné číslo než tísňové. S `approvedReply`
 * z katalogu (P1-03) navíc významová shoda vč. negace a
 * nebezpečných sloves; bez ní ekvivalent validace volného
 * hovoru — žádné nebezpečné sloveso a žádná negace
 * bezpečnostního pokynu. Neplatná odpověď → volající vrátí
 * chybu a klient tiše použije předpřipraveného dispečera.
 */
export function validateServerReply(reply, approvedReply) {
  const text = typeof reply === "string" ? reply.trim() : "";
  if (text.length === 0) return { ok: false, reason: "prázdná odpověď" };
  if (text.length > MAX_REPLY_LENGTH) return { ok: false, reason: "odpověď je příliš dlouhá" };
  const sentences = text.split(/[.!?…]+/).filter((p) => /[\p{L}]/u.test(p)).length;
  if (sentences > MAX_REPLY_SENTENCES) return { ok: false, reason: "odpověď má víc než 2 věty" };
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  if (words > MAX_REPLY_WORDS) return { ok: false, reason: "odpověď má víc než 30 slov" };
  for (const pattern of FORBIDDEN) {
    if (pattern.test(text)) return { ok: false, reason: "zakázaný vzor v odpovědi" };
  }
  PHONE_GLOBAL.lastIndex = 0; // globální regex: test() posouvá lastIndex
  if (PHONE_GLOBAL.test(text)) return { ok: false, reason: "telefonní číslo v odpovědi" };
  for (const d of text.match(/\d+/g) ?? []) {
    if (d.length >= 3 && !EMERGENCY_NUMBERS.has(d)) {
      return { ok: false, reason: "odpověď uvádí nové číslo" };
    }
  }
  if (typeof approvedReply === "string" && approvedReply.trim()) {
    return holdsApprovedMeaning(text, approvedReply);
  }
  const callEmergency = /(zavolej|volej|zavolaj|volaj)\s+(na\s+)?(číslo\s+)?(112|150|155|158)\b/iu.test(text);
  for (const w of allWords(text)) {
    if (DANGEROUS_VERBS.has(w) && !(callEmergency && (w === "zavolej" || w === "zavolaj"))) {
      return { ok: false, reason: "odpověď přidává novou akci" };
    }
  }
  for (const pattern of NEGATED_SAFETY) {
    if (pattern.test(text)) return { ok: false, reason: "odpověď neguje bezpečnostní pokyn" };
  }
  return { ok: true };
}

function timeoutSignal(timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

/** Chyba poskytovatele s httpStatus (429 se propouští, ostatní → 502). */
export function providerError(status, message) {
  const err = new Error(message);
  err.httpStatus = status === 429 ? 429 : 502;
  err.providerStatus = status;
  return err;
}

/** Strop velikosti těla odpovědi poskytovatele (P2-03). */
export const MAX_PROVIDER_BODY_BYTES = 256 * 1024;

/**
 * Přečte tělo odpovědi s limitem velikosti (P2-03). Čte po
 * částech a při překročení limitu čtení zruší — obří tělo se
 * nikdy celé nenačte do paměti. `signal` timeoutu platí i pro
 * čtení těla: abort čtení přeruší, i kdyby stream sám nereagoval.
 */
export async function readResponseTextLimited(res, maxBytes = MAX_PROVIDER_BODY_BYTES, signal) {
  if (!res?.body || typeof res.body.getReader !== "function") {
    const text = typeof res?.text === "function" ? await res.text() : "";
    if (new TextEncoder().encode(text).length > maxBytes) {
      throw providerError(502, "Odpověď poskytovatele AI je příliš velká");
    }
    return text;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  const aborted = signal
    ? new Promise((_, reject) => {
        if (signal.aborted) reject(signal.reason ?? new Error("aborted"));
        else signal.addEventListener("abort", () => reject(signal.reason ?? new Error("aborted")), { once: true });
      })
    : null;
  try {
    for (;;) {
      const { done, value } = aborted
        ? await Promise.race([reader.read(), aborted])
        : await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw providerError(502, "Odpověď poskytovatele AI je příliš velká");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock?.();
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

/**
 * Fetch s timeoutem drženým přes celé tělo odpovědi (P2-03):
 * dřív se timer uvolnil hned po hlavičkách a pomalé/nekonečné
 * tělo mohlo viset bez limitu. Vrací {status, ok, text, data}
 * až po přečtení těla do limitu velikosti.
 */
export async function fetchTextLimited(url, init = {}, options = {}) {
  const {
    timeoutMs = AI_TIMEOUT_MS,
    maxBytes = MAX_PROVIDER_BODY_BYTES,
    fetchImpl = fetch,
  } = options;
  const { signal, clear } = timeoutSignal(timeoutMs);
  try {
    const res = await fetchImpl(url, { ...init, signal });
    const text = await readResponseTextLimited(res, maxBytes, signal);
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { status: res.status, ok: res.ok, text, data };
  } finally {
    clear();
  }
}

/** POST JSON poskytovateli; timeout i limit těla viz fetchTextLimited. */
export async function postJson(url, headers, body, options = {}) {
  return fetchTextLimited(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    },
    options,
  );
}

async function openAiChatGenerate(baseUrl, apiKey, model, systemPrompt, history, extraHeaders = {}) {
  const res = await postJson(
    `${baseUrl}/chat/completions`,
    { Authorization: `Bearer ${apiKey}`, ...extraHeaders },
    {
      model,
      messages: [
        { role: "system", content: systemPrompt },
        ...history.map((m) => ({
          role: m.role === "model" ? "assistant" : "user",
          content: m.text,
        })),
      ],
      temperature: 0.7,
      max_tokens: 120,
    },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw providerError(res.status, `AI API: HTTP ${res.status}`);
  const data = res.data ?? {};
  return (data.choices?.[0]?.message?.content ?? "").trim();
}

async function geminiGenerate(apiKey, model, systemPrompt, history) {
  const res = await postJson(
    `${GEMINI_API_BASE}/${model}:generateContent`,
    { "x-goog-api-key": apiKey },
    {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
      generationConfig: { temperature: 0.7, maxOutputTokens: 120 },
    },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw providerError(res.status, `Gemini API: HTTP ${res.status}`);
  const data = res.data ?? {};
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  return text.trim();
}

/**
 * Modely dostupné ChatGPT účtu (oficiální SIWC postup: před prvním
 * dotazem si vybrat model z katalogu účtu). Vrátí první id, nebo null.
 */
export async function listChatgptModels(accessToken) {
  try {
    const res = await fetchTextLimited("https://api.openai.com/v1/models", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    const ids = (res.data?.data ?? []).map((m) => m.id).filter(Boolean);
    return ids.length > 0 ? ids[0] : null;
  } catch {
    return null;
  }
}

/**
 * ChatGPT přes Responses API (SIWC): store:false, stream:true,
 * odpověď se skládá ze SSE událostí response.output_text.delta.
 */
export async function chatgptGenerate(accessToken, model, systemPrompt, history) {
  const chosenModel = model ?? (await listChatgptModels(accessToken));
  if (!chosenModel) throw providerError(502, "ChatGPT: model účtu není dostupný");
  const res = await fetchTextLimited("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({
      model: chosenModel,
      instructions: systemPrompt,
      input: history.map((m) => ({
        role: m.role === "model" ? "assistant" : "user",
        content: m.text,
      })),
      store: false,
      stream: true,
    }),
  });
  if (!res.ok) throw providerError(res.status, `ChatGPT Responses API: HTTP ${res.status}`);
  let out = "";
  for (const line of res.text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) continue;
    const payload = trimmed.slice(5).trim();
    if (payload === "[DONE]") break;
    try {
      const event = JSON.parse(payload);
      if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
        out += event.delta;
      }
    } catch {
      // Neúplný SSE řádek — přeskočit.
    }
  }
  return out.trim();
}

/**
 * Volání poskytovatele ze serveru. `chatgptAccessToken` je potřeba
 * jen pro provider "chatgpt". Vrátí text odpovědi (po serverové
 * validaci ji volající ještě zkontroluje).
 */
export async function callProvider(provider, systemPrompt, history, options = {}) {
  /* Safety Core P0: ani přímé volání callProvider bránu neobejde. */
  const safetyReply = safetyReplyFor(
    (Array.isArray(history) ? history : []).filter((m) => m?.role === "user").map((m) => m.text),
    options.language,
  );
  if (safetyReply) return safetyReply;
  const safeSystemPrompt = redactForServer(systemPrompt);
  const safeHistory = redactHistoryForServer(history);
  let text = null;
  if (provider === "groq") {
    const key = process.env.GROQ_API_KEY ?? "";
    if (!key) throw providerError(502, "Serverový klíč Groq není nastavený");
    text = await openAiChatGenerate(GROQ_API_BASE, key, GROQ_MODEL, safeSystemPrompt, safeHistory);
    if (text === null) {
      text = await openAiChatGenerate(GROQ_API_BASE, key, GROQ_FALLBACK_MODEL, safeSystemPrompt, safeHistory);
    }
  } else if (provider === "cloudflare") {
    const key = process.env.CLOUDFLARE_API_TOKEN ?? "";
    if (!key) throw providerError(502, "Serverový klíč Cloudflare není nastavený");
    if (!process.env.CLOUDFLARE_API_BASE && !process.env.CLOUDFLARE_ACCOUNT_ID) {
      throw providerError(502, "Serverové ID účtu Cloudflare není nastavené");
    }
    text = await openAiChatGenerate(
      CLOUDFLARE_API_BASE,
      key,
      CLOUDFLARE_MODEL,
      safeSystemPrompt,
      safeHistory,
    );
    if (text === null) {
      text = await openAiChatGenerate(
        CLOUDFLARE_API_BASE,
        key,
        CLOUDFLARE_FALLBACK_MODEL,
        safeSystemPrompt,
        safeHistory,
      );
    }
  } else if (provider === "nvidia") {
    const key = process.env.NVIDIA_API_KEY ?? "";
    if (!key) throw providerError(502, "Serverový klíč NVIDIA není nastavený");
    text = await openAiChatGenerate(NVIDIA_API_BASE, key, NVIDIA_MODEL, safeSystemPrompt, safeHistory);
  } else if (provider === "openrouter") {
    const key = process.env.OPENROUTER_API_KEY ?? "";
    if (!key) throw providerError(502, "Serverový klíč OpenRouter není nastavený");
    text = await openAiChatGenerate(OPENROUTER_API_BASE, key, OPENROUTER_MODEL, safeSystemPrompt, safeHistory, {
      "HTTP-Referer": "https://zachranar.tatovacesta.cz",
      "X-Title": "Bezpečně se Samem",
    });
  } else if (provider === "gemini") {
    const key = process.env.GEMINI_API_KEY ?? "";
    if (!key) throw providerError(502, "Serverový klíč Gemini není nastavený");
    text = await geminiGenerate(key, GEMINI_MODEL, safeSystemPrompt, safeHistory);
    if (text === null) {
      text = await geminiGenerate(key, GEMINI_FALLBACK_MODEL, safeSystemPrompt, safeHistory);
    }
  } else if (provider === "chatgpt") {
    if (!options.chatgptAccessToken) throw providerError(502, "ChatGPT účet není připojený");
    text = await chatgptGenerate(
      options.chatgptAccessToken,
      process.env.CHATGPT_MODEL ?? null,
      safeSystemPrompt,
      safeHistory,
    );
  } else {
    throw providerError(400, "Neznámý poskytovatel");
  }
  if (text === null || text.length === 0) throw providerError(502, "Poskytovatel nevrátil odpověď");
  return text;
}
