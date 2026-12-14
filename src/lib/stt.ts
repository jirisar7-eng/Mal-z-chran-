/**
 * Hlasový vstup STT (1.5.0) — Web Speech API, `SpeechRecognition` /
 * `webkitSpeechRecognition`, jazyk cs-CZ.
 *
 * - Opt-in: rodič zapne v nastavení, prohlížeč si vyžádá povolení
 *   mikrofonu. Bez povolení se funkce nezapne a nic se nehlásí jako
 *   chyba — jen klidná věta, že se dá odpovídat klikáním.
 * - Mikrofon se zapíná JEN na stisknutí tlačítka, nikdy sám od sebe.
 *   STT běží jen během hovoru; po skončení se rozpoznávání zastaví.
 * - Žádné ukládání nahrávek: přepis se nikam neukládá, neposílá
 *   na server ani do localStorage. Po potvrzení se zahodí.
 *   Pozor: samotné Web Speech API může audio posílat externímu
 *   poskytovateli podle prohlížeče (v Chromu Googlu) — to aplikace
 *   neovlivní.
 * - Když prohlížeč STT neumí (Safari/Firefox), tlačítko mikrofonu
 *   se vůbec nezobrazí — aplikace dál funguje textově.
 */

import { isAndroidShell } from "./androidShell";

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

function recognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Zda tento prohlížeč umí hlasový vstup (Chrome/Edge ano,
 * Safari/Firefox ne). V Android APK je hlasový vstup záměrně
 * vypnutý: obal nemá oprávnění RECORD_AUDIO, WebView
 * SpeechRecognition spolehlivě neumí a nativní rozpoznávání by
 * posílalo hlas externí službě — odpovídá se klikáním/psaním.
 */
export function sttSupported(): boolean {
  if (isAndroidShell()) return false;
  return recognitionCtor() !== null;
}

/**
 * Jedno poslechnutí odpovědi: zapne mikrofon, vrátí konečný přepis.
 * Při chybě, zamítnutí mikrofonu nebo tichu promise selže — volající
 * ukáže klidnou hlášku, nikdy chybu pro dítě. `signal` rozpoznávání zruší.
 */
export function listenOnce(signal?: AbortSignal, lang: string = "cs-CZ"): Promise<string> {
  return new Promise((resolve, reject) => {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      reject(new Error("Hlasový vstup není v tomto prohlížeči k dispozici."));
      return;
    }
    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    let settled = false;
    const done = (fn: () => void) => {
      if (!settled) {
        settled = true;
        fn();
      }
    };
    const timer = window.setTimeout(() => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
      done(() => reject(new Error("Nic jsem neslyšel.")));
    }, 15000);
    rec.onresult = (e) => {
      window.clearTimeout(timer);
      const text = e?.results?.[0]?.[0]?.transcript ?? "";
      done(() =>
        text.trim() ? resolve(text.trim()) : reject(new Error("Nic jsem neslyšel.")),
      );
    };
    rec.onerror = (e) => {
      window.clearTimeout(timer);
      done(() =>
        reject(
          new Error(
            e?.error === "not-allowed"
              ? "Mikrofon není povolený."
              : "Nerozuměl jsem.",
          ),
        ),
      );
    };
    rec.onend = () => {
      window.clearTimeout(timer);
      done(() => reject(new Error("Nic jsem neslyšel.")));
    };
    if (signal) {
      if (signal.aborted) {
        done(() => reject(new Error("Zrušeno.")));
        return;
      }
      signal.addEventListener(
        "abort",
        () => {
          try {
            rec.abort();
          } catch {
            // ignore
          }
          done(() => reject(new Error("Zrušeno.")));
        },
        { once: true },
      );
    }
    try {
      rec.start();
    } catch {
      window.clearTimeout(timer);
      done(() => reject(new Error("Mikrofon se nepodařilo zapnout.")));
    }
  });
}

/** Slova, která se při porovnávání přepisu s odpověďmi ignorují. */
const STOPWORDS = new Set([
  "a", "i", "se", "na", "v", "ve", "je", "to", "že", "si", "mi", "ti", "my",
  "ten", "ta", "jak", "co", "kde", "když", "už", "jsem", "jsi", "jsme", "můj",
  "moje", "mám", "máš", "tam", "tady", "tak", "ale", "nebo", "pak", "pro",
  "do", "od", "po", "za", "s", "z", "k", "u", "o", "ještě", "jen", "asi",
  "dobrý", "den", "ahoj", "prosím",
]);

/** Normalizace textu: malá písmena, bez diakritiky a interpunkce. */
export function normalizeSpeech(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Klíčová slova odpovědi (bez stopslov). */
function keywordsOf(text: string): string[] {
  return normalizeSpeech(text)
    .split(" ")
    .filter((w) => w.length > 0 && !STOPWORDS.has(w));
}

/**
 * Porovná přepis s texty odpovědí daného kroku (bez AI, jen klíčová
 * slova). Vrátí index nejlepší odpovědi, nebo null, když se přepis
 * neshoduje s žádnou — to není chyba, dispečer klidně požádá
 * o zopakování nebo kliknutí.
 */
export function matchSpokenToOption(transcript: string, options: string[]): number | null {
  const spoken = new Set(keywordsOf(transcript));
  if (spoken.size === 0) return null;
  let bestIndex: number | null = null;
  let bestMatched = 0;
  let bestScore = 0;
  options.forEach((option, index) => {
    const keys = keywordsOf(option);
    if (keys.length === 0) return;
    const matched = keys.filter((k) => spoken.has(k)).length;
    const score = matched / keys.length;
    if (
      matched > 0 &&
      (score > bestScore || (score === bestScore && matched > bestMatched))
    ) {
      bestIndex = index;
      bestMatched = matched;
      bestScore = score;
    }
  });
  // Aspoň třetina klíčových slov odpovědi musí v přepisu zaznít.
  return bestIndex !== null && bestScore >= 1 / 3 ? bestIndex : null;
}
