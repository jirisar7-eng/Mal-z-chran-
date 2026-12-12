/**
 * Přehrávání písniček a hudby na pozadí (1.18.8).
 *
 * Jeden sdílený přehrávač pro obrazovku „Písničky se Samem" i pro
 * hudbu na pozadí — nikdy nehrají dvě skladby najednou.
 *
 * Pravidla (produkční pravidla hudební identity):
 * - hudba na pozadí je výchozí VYPNUTÁ, zapíná ji rodič v nastavení;
 * - hraje jen na běžných obrazovkách; při číselníku, hovoru
 *   (scénář i volný) a hodnocení se zastaví;
 * - při předčítání (TTS) automaticky ztichne a po domluvení se
 *   může vrátit — prioritou je srozumitelnost hlasu;
 * - klidný režim hudbu vypíná;
 * - žádný zvuk sám od sebe při načtení — hudba na pozadí startuje
 *   až po první interakci uživatele (vyžaduje i prohlížeč).
 *
 * Offline: MP3 nejsou v precache instalace. Service worker je
 * ukládá runtime cache-first po prvním přehrání (vite.config) a
 * tlačítko „Stáhnout písničky do aplikace" je uloží všechny
 * najednou do stejné cache (AUDIO_CACHE_NAME).
 */

import { SONGS, backgroundSong, songUrl } from "../data/songs";
import type { MusicTrackChoice, Song } from "../data/songs";
import type { Screen, Settings } from "../types";

/** Název cache s písničkami — musí sedět s runtimeCaching ve vite.config. */
export const AUDIO_CACHE_NAME = "mz-audio-v1";

/** Výchozí hlasitost písniček — tiše, aby se nikdo nelekl (1.18.8). */
export const DEFAULT_MUSIC_VOLUME = 0.25;
/** Pozvolný náběh hlasitosti při spuštění i obnovení po ztichnutí. */
export const MUSIC_FADE_IN_MS = 2000;

/** Ořízne hlasitost do 0–1; neplatná hodnota = výchozí tichá. */
export function clampMusicVolume(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_MUSIC_VOLUME;
  return Math.min(1, Math.max(0, value));
}

/** Obrazovky, kde hudba na pozadí nikdy nehraje (trénink a vstup). */
const MUSIC_BLOCKED_SCREENS: ReadonlySet<Screen["name"]> = new Set([
  "landing",
  "installPwa",
  "dial",
  "call",
  "freeCall",
  "score",
]);

/**
 * Smí hudba na pozadí hrát na téhle obrazovce při tomhle nastavení?
 * Čistá funkce — testovatelná bez prohlížeče.
 */
export function isBackgroundMusicAllowed(
  screenName: Screen["name"],
  settings: Pick<Settings, "musicEnabled" | "calmMode">,
): boolean {
  if (!settings.musicEnabled) return false;
  if (settings.calmMode) return false;
  return !MUSIC_BLOCKED_SCREENS.has(screenName);
}

/* ------------------------------------------------------------------ */
/* Sdílený přehrávač                                                   */
/* ------------------------------------------------------------------ */

type PlaybackMode = "background" | "song" | null;

let audio: HTMLAudioElement | null = null;
let mode: PlaybackMode = null;
let currentSongId: string | null = null;
let ducked = false;
/** Uživatel hudbu sám pozastavil (mini přehrávač / obrazovka písniček). */
let pausedByUser = false;
/** Písnička pozastavená kvůli číselníku/hovoru/hodnocení — po návratu pokračuje. */
let suspendedByScreen = false;
/** Hudbu na pozadí uživatel zastavil křížkem — sama se znovu nepustí. */
let backgroundStoppedByUser = false;
let userVolume = DEFAULT_MUSIC_VOLUME;
let fadeTimer: ReturnType<typeof setInterval> | null = null;
let userInteracted = false;
const listeners = new Set<() => void>();

function notify(): void {
  updateMediaSession();
  for (const fn of listeners) fn();
}

/** Odběr změn stavu přehrávání (pro obrazovku písniček). */
export function subscribeMusic(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export interface MusicState {
  mode: PlaybackMode;
  songId: string | null;
  playing: boolean;
  /** Pozastaveno uživatelem — mini přehrávač zůstává vidět. */
  pausedByUser: boolean;
}

export function musicState(): MusicState {
  return {
    mode,
    songId: currentSongId,
    playing: !!audio && !audio.paused && !audio.ended,
    pausedByUser,
  };
}

/**
 * Má být vidět mini přehrávač? Jen když si hudbu člověk pustil
 * (písničku, nebo hudbu na pozadí zapnutou v nastavení) a není
 * na obrazovce tréninku (číselník, hovor, hodnocení, vstup).
 * Čistá funkce — testovatelná bez prohlížeče.
 */
export function isMiniPlayerVisible(
  state: Pick<MusicState, "mode" | "songId" | "playing" | "pausedByUser">,
  screenName: Screen["name"],
): boolean {
  if (!state.mode || !state.songId) return false;
  if (MUSIC_BLOCKED_SCREENS.has(screenName)) return false;
  return state.playing || state.pausedByUser;
}

/* ------------------------------------------------------------------ */
/* Media Session — ovládání ze zámku obrazovky / systému               */
/* ------------------------------------------------------------------ */

function updateMediaSession(): void {
  try {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const song = SONGS.find((x) => x.id === currentSongId);
    if (!mode || !song) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
      return;
    }
    if (typeof MediaMetadata !== "undefined") {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title,
        artist: "Bezpečně se Samem",
        album: "Písničky se Samem",
      });
    }
    navigator.mediaSession.playbackState =
      audio && !audio.paused ? "playing" : "paused";
    navigator.mediaSession.setActionHandler("play", () => resumeMusic());
    navigator.mediaSession.setActionHandler("pause", () => pauseMusic());
    navigator.mediaSession.setActionHandler("stop", () => stopMusicByUser());
  } catch {
    /* Media Session není dostupná — mini přehrávač stačí */
  }
}

/** První interakce uživatele — teprve pak smí startovat hudba na pozadí. */
export function markUserInteracted(): void {
  if (userInteracted) return;
  userInteracted = true;
  notify();
}

export function hasUserInteracted(): boolean {
  return userInteracted;
}

/** Cílová hlasitost prvku (ducking = ticho, jinak volba uživatele). */
function targetVolume(): number {
  return ducked ? 0 : userVolume;
}

/** Pozvolná změna hlasitosti — žádný náhlý zvuk. */
function fadeTo(target: number, ms: number, done?: () => void): void {
  const el = audio;
  if (!el) {
    done?.();
    return;
  }
  if (fadeTimer) clearInterval(fadeTimer);
  const from = el.volume;
  if (ms <= 0 || Math.abs(target - from) < 0.01) {
    el.volume = target;
    done?.();
    return;
  }
  const started = Date.now();
  fadeTimer = setInterval(() => {
    const t = Math.min(1, (Date.now() - started) / ms);
    el.volume = from + (target - from) * t;
    if (t >= 1) {
      if (fadeTimer) clearInterval(fadeTimer);
      fadeTimer = null;
      done?.();
    }
  }, 50);
}

/**
 * Nastaví hlasitost písniček (posuvník v UI; ukládá se do nastavení).
 * Když právě hraje, hlasitost se plynule přizpůsobí.
 */
export function setMusicVolume(value: number | undefined): void {
  userVolume = clampMusicVolume(value);
  if (audio && !audio.paused) fadeTo(targetVolume(), 300);
}

export function musicVolume(): number {
  return userVolume;
}

function ensureAudio(): HTMLAudioElement | null {
  if (typeof Audio === "undefined") return null;
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
    audio.addEventListener("play", notify);
    audio.addEventListener("pause", notify);
    audio.addEventListener("ended", () => {
      if (mode === "song") {
        mode = null;
        currentSongId = null;
        pausedByUser = false;
        suspendedByScreen = false;
      }
      notify();
    });
  }
  return audio;
}

function playFile(song: Song, nextMode: PlaybackMode, loop: boolean): void {
  const el = ensureAudio();
  if (!el) return;
  const url = songUrl(song);
  if (!el.src.endsWith(url)) el.src = url;
  el.loop = loop;
  mode = nextMode;
  currentSongId = song.id;
  pausedByUser = false;
  suspendedByScreen = false;
  /* Start vždy z ticha s pozvolným náběhem — nikdo se nesmí leknout. */
  el.volume = 0;
  void el
    .play()
    .then(() => fadeTo(targetVolume(), MUSIC_FADE_IN_MS))
    .catch(() => {
      /* prohlížeč přehrání odmítl (autoplay) — ticho, žádná chyba */
    });
  notify();
}

/** Zastaví jakékoli přehrávání (písničku i hudbu na pozadí), plynule. */
export function stopMusic(): void {
  const el = audio;
  mode = null;
  currentSongId = null;
  pausedByUser = false;
  suspendedByScreen = false;
  if (el && !el.paused) {
    fadeTo(0, 400, () => {
      /* Mezitím mohla začít jiná skladba — tu nezastavovat. */
      if (mode === null) {
        try {
          el.pause();
        } catch {
          /* ignore */
        }
      }
    });
  }
  notify();
}

/**
 * Zastavení uživatelem (křížek mini přehrávače / tlačítko Zastavit).
 * Hudba na pozadí se po něm sama znovu nepustí — až když ji rodič
 * v nastavení vypne a zase zapne.
 */
export function stopMusicByUser(): void {
  if (mode === "background") backgroundStoppedByUser = true;
  stopMusic();
}

/** Pozastavení uživatelem — skladba zůstává v mini přehrávači. */
export function pauseMusic(): void {
  const el = audio;
  if (!el || !mode || el.paused) return;
  pausedByUser = true;
  suspendedByScreen = false;
  fadeTo(0, 400, () => {
    if (pausedByUser) el.pause();
  });
  notify();
}

/** Pokračování po pozastavení uživatelem — pozvolný náběh z ticha. */
export function resumeMusic(): void {
  const el = audio;
  if (!el || !mode || !el.paused) return;
  markUserInteracted();
  pausedByUser = false;
  suspendedByScreen = false;
  el.volume = 0;
  void el
    .play()
    .then(() => fadeTo(targetVolume(), MUSIC_FADE_IN_MS))
    .catch(() => {});
  notify();
}

/**
 * Přehrát/pozastavit skladbu na obrazovce písniček. Stejná skladba
 * se pozastaví/obnoví, jiná se pustí od začátku. Hudba na pozadí
 * se tím přebije — po odchodu z obrazovky ji App zase synchronizuje.
 */
export function toggleSong(song: Song): void {
  markUserInteracted();
  const el = ensureAudio();
  if (!el) return;
  if (mode === "song" && currentSongId === song.id) {
    if (el.paused) {
      resumeMusic();
    } else {
      pauseMusic();
    }
    notify();
    return;
  }
  if (!el.paused) {
    /* Přepnutí skladby: stará plynule ztichne, nová naběhne z ticha. */
    fadeTo(0, 500, () => playFile(song, "song", false));
    return;
  }
  playFile(song, "song", false);
}

/**
 * Synchronizace hudby na pozadí podle obrazovky a nastavení.
 * Volá App při každé změně obrazovky/nastavení. Když právě hraje
 * skladba z obrazovky písniček, pozadí se do ní neplete.
 */
export function syncBackgroundMusic(
  screenName: Screen["name"],
  settings: Pick<Settings, "musicEnabled" | "calmMode" | "musicTrack" | "musicVolume">,
): void {
  setMusicVolume(settings.musicVolume);
  /* Klidný režim vypíná hudbu na pozadí. Písničku, kterou si člověk
     sám pustil na obrazovce Písniček, ale nezastaví — hraje dál
     i po odchodu a ovládá ji mini přehrávač (1.18.9, P1 z auditu:
     klidný režim je výchozí zapnutý, takže dřív každá písnička po
     odchodu ztichla a mini přehrávač zmizel). */
  if (settings.calmMode && mode !== "song") {
    backgroundStoppedByUser = false;
    if (mode) stopMusic();
    return;
  }
  if (!settings.musicEnabled) backgroundStoppedByUser = false;
  if (mode === "song") {
    /* Písnička hraje dál i po odchodu z obrazovky Písniček (ovládá
       ji mini přehrávač); na číselníku, v hovoru a při hodnocení
       se pozastaví a po návratu sama pokračuje — pokud ji mezitím
       nepozastavil uživatel. */
    if (MUSIC_BLOCKED_SCREENS.has(screenName)) {
      if (audio && !audio.paused && !pausedByUser) {
        suspendedByScreen = true;
        audio.pause();
        notify();
      }
    } else if (suspendedByScreen && !pausedByUser) {
      suspendedByScreen = false;
      resumeMusic();
    }
    return;
  }
  const allowed =
    isBackgroundMusicAllowed(screenName, settings) &&
    userInteracted &&
    !backgroundStoppedByUser;
  if (!allowed) {
    if (mode === "background") stopMusic();
    return;
  }
  const song = backgroundSong(settings.musicTrack as MusicTrackChoice | undefined);
  if (mode === "background" && currentSongId === song.id) {
    /* Už hraje, nebo ji uživatel pozastavil — nepouštět znovu. */
    if (audio && !audio.paused) return;
    if (pausedByUser) return;
  }
  if (mode === "background" && pausedByUser) {
    /* Jiná skladba zvolená v nastavení, ale pozastavená zůstává. */
    const el = ensureAudio();
    if (el) {
      el.src = songUrl(song);
      el.loop = true;
      currentSongId = song.id;
      notify();
    }
    return;
  }
  playFile(song, "background", true);
}

/**
 * Ducking při předčítání: hudba ztichne, dokud hlas mluví.
 * Počítadlo, aby víc souběžných promluv hudbu nevrátilo předčasně.
 */
let duckCount = 0;
export function duckMusic(): void {
  duckCount += 1;
  if (duckCount === 1) {
    ducked = true;
    if (audio && !audio.paused) fadeTo(0, 300);
  }
}
export function unduckMusic(): void {
  duckCount = Math.max(0, duckCount - 1);
  if (duckCount === 0) {
    ducked = false;
    /* Obnovení po ztichnutí taky pozvolna, ne skokem. */
    if (audio && !audio.paused) fadeTo(targetVolume(), MUSIC_FADE_IN_MS);
  }
}

/* ------------------------------------------------------------------ */
/* Offline stažení do aplikace                                         */
/* ------------------------------------------------------------------ */

export function offlineCacheAvailable(): boolean {
  return typeof caches !== "undefined";
}

/** Které skladby už jsou uložené pro offline (id). */
export async function cachedSongIds(): Promise<string[]> {
  if (!offlineCacheAvailable()) return [];
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const ids: string[] = [];
    for (const song of SONGS) {
      if (await cache.match(songUrl(song))) ids.push(song.id);
    }
    return ids;
  } catch {
    return [];
  }
}

/**
 * Uloží všechny písničky do cache pro offline poslech.
 * Vrací počet úspěšně uložených; onProgress(done, total) průběžně.
 */
export async function downloadSongsForOffline(
  onProgress?: (done: number, total: number) => void,
): Promise<number> {
  if (!offlineCacheAvailable()) return 0;
  const cache = await caches.open(AUDIO_CACHE_NAME);
  let done = 0;
  for (const song of SONGS) {
    try {
      const url = songUrl(song);
      if (!(await cache.match(url))) {
        const res = await fetch(url);
        if (res.ok) await cache.put(url, res.clone());
      }
      done += 1;
    } catch {
      /* jedna skladba selhala — ostatní se uloží dál */
    }
    onProgress?.(done, SONGS.length);
  }
  return done;
}
