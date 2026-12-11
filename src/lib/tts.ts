/**
 * Předčítání textu přes Web Speech API (cs-CZ).
 * Když prohlížeč řeč nepodporuje, nedělá nic.
 * Když v zařízení není žádný český hlas, aplikace nespadne —
 * předčítání prostě neproběhne a nastavení o tom rodiče informuje
 * (1.18.1: pickCzechVoice / isCzechVoiceAvailable /
 * watchCzechVoiceAvailability).
 */

/**
 * Má dispečer mluvit sám od sebe? Jen když je předčítání zapnuté.
 * Klidný režim (1.18.2) už hlas nevypíná — znamená jen „bez
 * animací"; hlas se řídí výhradně přepínačem předčítání (tts).
 * Druhý parametr zůstal jen kvůli zpětné kompatibilitě volání —
 * na výsledek nemá vliv.
 */
export function shouldAutoSpeak(ttsEnabled: boolean, _calmMode?: boolean): boolean {
  return ttsEnabled;
}

export interface VoiceLike {
  lang?: string;
  name?: string;
}

/**
 * Čistá testovatelná funkce: vybere český hlas ze seznamu.
 * Přednost má hlas s jazykem cs (cs-CZ), pak hlas s češtinou ve jménu.
 * Bez českého hlasu vrací null — nikdy nevyhazuje.
 */
export function pickCzechVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  if (!voices || voices.length === 0) return null;
  const byLang = voices.find((v) => (v.lang ?? "").toLowerCase().startsWith("cs"));
  if (byLang) return byLang;
  const byName = voices.find((v) =>
    /czech|čeština|česky/i.test(v.name ?? ""),
  );
  return byName ?? null;
}

function getVoicesSafe(): SpeechSynthesisVoice[] {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
    const voices = window.speechSynthesis.getVoices();
    return Array.isArray(voices) ? voices : [];
  } catch {
    return [];
  }
}

/** Český hlas, pokud je právě k dispozici; jinak null. */
export function getCzechVoice(): SpeechSynthesisVoice | null {
  return pickCzechVoice(getVoicesSafe());
}

/**
 * Je český hlas právě k dispozici? Hlasy se načítají asynchronně —
 * prázdný seznam znamená „zatím nevím", ne „není". Proto vrací false
 * i když se hlasy ještě nenačetly; na změnu je tu
 * watchCzechVoiceAvailability.
 */
export function isCzechVoiceAvailable(): boolean {
  return getCzechVoice() !== null;
}

export function ttsSupported(): boolean {
  try {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  } catch {
    return false;
  }
}

/**
 * Sleduje dostupnost českého hlasu. `onChange` se zavolá hned, jakmile
 * je dostupnost známá (hlasy načtené, nebo řeč vůbec není), a znovu
 * při každé změně (onvoiceschanged). Když jsou hlasy zatím prázdné,
 * nehlásí nic — čeká na načtení. Vrací odhlášení.
 */
export function watchCzechVoiceAvailability(onChange: (available: boolean) => void): () => void {
  if (!ttsSupported()) {
    onChange(false);
    return () => undefined;
  }
  const report = (): boolean => {
    const voices = getVoicesSafe();
    if (voices.length === 0) return false; // ještě nenačteno — nehlásit
    onChange(pickCzechVoice(voices) !== null);
    return true;
  };
  if (report()) {
    // Hlasy už načtené — stačí poslouchat další změny.
  }
  const synth = window.speechSynthesis;
  const prev = synth.onvoiceschanged;
  const handler = () => {
    report();
    if (typeof prev === "function") prev.call(synth, new Event("voiceschanged"));
  };
  synth.onvoiceschanged = handler;
  return () => {
    if (synth.onvoiceschanged === handler) synth.onvoiceschanged = prev;
  };
}

export function speak(text: string, enabled: boolean): void {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    if (typeof SpeechSynthesisUtterance === "undefined") return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "cs-CZ";
    utterance.rate = 0.9;
    const czech = getCzechVoice();
    if (czech) utterance.voice = czech;
    window.speechSynthesis.speak(utterance);
  } catch {
    // TTS není k dispozici — tichý fallback, aplikace nespadne.
  }
}

export function stopSpeaking(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

/** Vybere hlas zařízení pro jazyk (cs/sk), případně podle jména a pohlaví (1.18.7). */
export function pickVoiceForLanguage<T extends VoiceLike>(
  voices: readonly T[],
  lang: string,
  voiceName?: string,
  gender?: "female" | "male",
): T | null {
  if (!voices || voices.length === 0) return null;
  if (voiceName) {
    const byName = voices.find((v) => v.name === voiceName);
    if (byName) return byName;
  }
  const prefix = lang.slice(0, 2).toLowerCase();
  const inLang = voices.filter((v) => (v.lang ?? "").toLowerCase().startsWith(prefix));
  if (inLang.length === 0) return prefix === "cs" ? pickCzechVoice(voices) : null;
  if (gender) {
    const femaleHints = /female|žena|zena|woman|iveta|zuzana|kateřina|katerina|vlasta|lenka|petra|jana|mária|maria/i;
    const maleHints = /male|muž|muz|man|pavel|jakub|martin|tomáš|tomas|jozef|peter/i;
    const hint = gender === "female" ? femaleHints : maleHints;
    const byGender = inLang.find((v) => hint.test(v.name ?? ""));
    if (byGender) return byGender;
  }
  return inLang[0];
}

export interface SpeakSystemOptions {
  lang: string;
  rate?: number;
  pitch?: number;
  voiceName?: string;
  gender?: "female" | "male";
  /** Zavolá se po domluvení (i při chybě) — pro stav „dispečer mluví" ve volném hovoru (1.18.8). */
  onEnd?: () => void;
}

/** Systémové předčítání v jazyce aplikace (cs-CZ / sk-SK) s rychlostí a tónem (1.18.7). */
export function speakSystem(text: string, options: SpeakSystemOptions): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options.onEnd?.();
    return;
  }
  try {
    if (typeof SpeechSynthesisUtterance === "undefined") {
      options.onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options.lang;
    utterance.rate = options.rate ?? 0.9;
    utterance.pitch = options.pitch ?? 1;
    const voice = pickVoiceForLanguage(getVoicesSafe(), options.lang, options.voiceName, options.gender);
    if (voice) utterance.voice = voice;
    if (options.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    // TTS není k dispozici — tichý fallback.
    options.onEnd?.();
  }
}
