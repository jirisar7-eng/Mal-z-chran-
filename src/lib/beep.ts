/**
 * Pípnutí po vytočení čísla (1.18.1) — zvuk, který číselník slibuje:
 * „Po vytočení uslyšíš pípnutí a pak se ozve dispečer."
 *
 * Web Audio API: oscilátor sinus 880 Hz, 150 ms, jemná hlasitost
 * s náběhem a dozníváním (gain envelope). AudioContext se vytváří
 * až na gesto uživatele (stisk „Zavolat"), takže prohlížeč zvuk
 * nepovažuje za autoplay a nezablokuje ho.
 *
 * Pípnutí je součást simulace hovoru, ne předčítání ani animace —
 * hraje VŽDY, klidný režim ho nevypíná a nezávisí na nastavení
 * předčítání. Když Web Audio není k dispozici, nic se nestane
 * (žádný pád, žádná hláška) — hovor pokračuje dál.
 */

export const BEEP_FREQUENCY_HZ = 880;
export const BEEP_DURATION_MS = 150;
/** Jemná hlasitost — pípnutí má být slyšet, ne leknout. */
export const BEEP_VOLUME = 0.12;

/** Minimální rozhraní AudioContextu, které pípnutí potřebuje (pro testy s mockem). */
export interface BeepAudioContextLike {
  readonly state: string;
  readonly currentTime: number;
  readonly destination: unknown;
  resume(): Promise<void> | void;
  createOscillator(): BeepOscillatorLike;
  createGain(): BeepGainLike;
}

export interface BeepOscillatorLike {
  readonly frequency: { value: number };
  type: string;
  connect(destination: unknown): void;
  start(when?: number): void;
  stop(when?: number): void;
}

export interface BeepGainLike {
  readonly gain: {
    setValueAtTime(value: number, time: number): void;
    linearRampToValueAtTime(value: number, time: number): void;
    exponentialRampToValueAtTime(value: number, time: number): void;
  };
  connect(destination: unknown): void;
}

type AudioContextConstructor = new () => BeepAudioContextLike;

/**
 * Zahraje pípnutí po vytočení. Vrací true, když se pípnutí spustilo,
 * false když zvuk není k dispozici (bez Web Audio, bez gesta, chyba).
 * `createContext` je jen pro testy — v aplikaci se nepředává.
 */
export function playDialBeep(createContext?: () => BeepAudioContextLike): boolean {
  try {
    const ctx = createContext ? createContext() : createDefaultContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = BEEP_FREQUENCY_HZ;
    const now = ctx.currentTime;
    const durationSec = BEEP_DURATION_MS / 1000;
    // Náběh 10 ms (bez cvaknutí), doznívání do ticha na konci.
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(BEEP_VOLUME, now + 0.01);
    gain.gain.setValueAtTime(BEEP_VOLUME, now + durationSec - 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec);
    return true;
  } catch {
    // Zvuk není k dispozici — hovor pokračuje bez pípnutí.
    return false;
  }
}

function createDefaultContext(): BeepAudioContextLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) return null;
  return new Ctor();
}
