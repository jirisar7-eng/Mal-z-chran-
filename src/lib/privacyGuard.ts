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
 *   [TELEFON] telefonní číslo
 *   [E-MAIL]  e-mailová adresa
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

/** Ukázková adresa, kterou fillAddress vkládá, když rodič adresu nevyplnil (viz storage.homeAddress). */
const DEMO_ADDRESS = "Ulice Slunečná 12, Pardubice";

/** Regex na e-mailové adresy. */
const EMAIL_GLOBAL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

/**
 * Regex na česká telefonní čísla: 9 číslic, volitelně s předvolbou +420
 * a mezerami nebo pomlčkami mezi číslicemi (např. 602 123 456,
 * +420602123456, 602-123-456). Bez /g — bezpečný i pro opakované .test().
 * Tísňová čísla (112/150/155/158) mají jen 3 číslice, takže se neredigují.
 */
export const PHONE_REGEX = /(?<!\d)(?:\+?420[\s-]*)?(?:\d[\s-]*){9}(?!\d)/;
const PHONE_GLOBAL = new RegExp(PHONE_REGEX.source, "g");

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
export function redactForAI(text: string, settings?: PrivacySettings): string {
  let out = text;
  out = out.replace(EMAIL_GLOBAL, TOKEN_EMAIL);
  out = out.replace(PHONE_GLOBAL, TOKEN_PHONE);
  if (settings?.allowAddress !== true) {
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
  return out;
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
