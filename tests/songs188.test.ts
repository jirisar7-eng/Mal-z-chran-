import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SONGS, backgroundSong, songUrl } from "../src/data/songs";
import { AUDIO_CACHE_NAME, DEFAULT_MUSIC_VOLUME, MUSIC_FADE_IN_MS, clampMusicVolume, isBackgroundMusicAllowed } from "../src/lib/music";
import { DEFAULT_SETTINGS } from "../src/lib/storage";
import { validateSettings } from "../src/lib/storageValidator";
import { PHRASES_SK } from "../src/lib/i18n";

/**
 * Písničky se Samem (1.18.8): seznam skladeb, hudba na pozadí
 * výchozí vypnutá, ducking pravidla podle obrazovky a klidného
 * režimu, offline cache mimo precache.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "package.json"))) ?? candidates[0];
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

test("seznam písniček: 15 skladeb, soubory existují v public/audio", () => {
  assert.equal(SONGS.length, 15);
  assert.equal(SONGS.filter((s) => s.kind === "anthem").length, 4);
  assert.equal(SONGS.filter((s) => s.kind === "calm").length, 4);
  assert.equal(SONGS.filter((s) => s.kind === "learn").length, 2);
  assert.equal(SONGS.filter((s) => s.kind === "jingle").length, 1);
  assert.equal(SONGS.filter((s) => s.kind === "march").length, 2);
  assert.equal(SONGS.filter((s) => s.kind === "dream").length, 2);
  assert.equal(SONGS.filter((s) => s.instrumental).length, 4);
  assert.equal(SONGS.filter((s) => !s.instrumental).length, 11);
  for (const song of SONGS) {
    if (process.env.MZ_CI_BEZ_BINAREK === "1") {
      // CI z čistého repa: mp3 nejsou v repozitáři
      // (REPRODUKOVATELNY-BUILD.md), existence souborů se neověřuje.
      if (song === SONGS[0]) console.log("POZNÁMKA CI: přeskočena kontrola existence mp3 písniček (binárky mimo repo).");
    } else {
      assert.ok(existsSync(join(root, "public", "audio", song.file)), song.file);
    }
    assert.equal(songUrl(song), `/audio/${song.file}`);
    assert.match(song.duration, /^\d+:\d{2}$/);
  }
  const ids = new Set(SONGS.map((s) => s.id));
  assert.equal(ids.size, SONGS.length);
});

test("hudba na pozadí je výchozí vypnutá, klidné místo bez zpěvu", () => {
  assert.equal(DEFAULT_SETTINGS.musicEnabled, false);
  assert.equal(DEFAULT_SETTINGS.musicTrack, "dream");
  assert.equal(backgroundSong(undefined).kind, "dream");
  assert.equal(backgroundSong("dream").kind, "dream");
  assert.equal(backgroundSong("dream").instrumental, true);
  assert.equal(backgroundSong("march").kind, "march");
  assert.equal(backgroundSong("calm").kind, "calm");
  assert.equal(backgroundSong("anthem").kind, "anthem");
});

test("validace nastavení: hudba jen známé hodnoty, staré nastavení = vypnuto", () => {
  const old = validateSettings({}, DEFAULT_SETTINGS);
  assert.equal(old.musicEnabled, false);
  assert.equal(old.musicTrack, "dream");
  const on = validateSettings({ musicEnabled: true, musicTrack: "anthem" }, DEFAULT_SETTINGS);
  assert.equal(on.musicEnabled, true);
  assert.equal(on.musicTrack, "anthem");
  for (const track of ["dream", "march", "calm"] as const) {
    assert.equal(validateSettings({ musicTrack: track }, DEFAULT_SETTINGS).musicTrack, track);
  }
  const bad = validateSettings({ musicEnabled: "ano", musicTrack: "rock" }, DEFAULT_SETTINGS);
  assert.equal(bad.musicEnabled, false);
  assert.equal(bad.musicTrack, "dream");
});

test("ducking: hudba nehraje při hovoru, číselníku, hodnocení ani v klidném režimu", () => {
  const on = { musicEnabled: true, calmMode: false };
  assert.equal(isBackgroundMusicAllowed("home", on), true);
  assert.equal(isBackgroundMusicAllowed("train", on), true);
  assert.equal(isBackgroundMusicAllowed("songs", on), true);
  for (const blocked of ["dial", "call", "freeCall", "score", "landing", "installPwa"] as const) {
    assert.equal(isBackgroundMusicAllowed(blocked, on), false, blocked);
  }
  assert.equal(isBackgroundMusicAllowed("home", { musicEnabled: false, calmMode: false }), false);
  assert.equal(isBackgroundMusicAllowed("home", { musicEnabled: true, calmMode: true }), false);
});

test("předčítání hudbu ztlumí (ducking v speakWithVoice)", () => {
  const voice = read("src/lib/voice.ts");
  assert.match(voice, /duckMusic\(\)/);
  assert.match(voice, /unduckMusic\(\)/);
});

test("offline: MP3 nejsou v precache, runtime cache mz-audio-v1 (jen PWA strom)", () => {
  const vite = read("vite.config.ts");
  assert.doesNotMatch(vite, /globPatterns:.*mp3/);
  if (vite.includes("VitePWA")) {
    assert.match(vite, /runtimeCaching/);
    assert.match(vite, new RegExp(AUDIO_CACHE_NAME));
    assert.match(vite, /CacheFirst/);
  }
});

test("obrazovka písniček a vstupy z domova i Více existují", () => {
  assert.match(read("src/components/SongsScreen.tsx"), /Písničky se Samem/);
  assert.match(read("src/components/SongsScreen.tsx"), /Stáhnout písničky do aplikace/);
  assert.match(read("src/components/HomeScreen.tsx"), /onSongs/);
  assert.match(read("src/components/MoreScreen.tsx"), /onSongs/);
  assert.doesNotMatch(read("src/components/ScenarioList.tsx"), /onSongs/);
  assert.match(read("src/App.tsx"), /SongsScreen/);
  assert.match(read("src/components/settings/SettingsSound.tsx"), /Hudba na pozadí/);
});

test("slovenština: nové texty písniček ve slovníku", () => {
  assert.equal(PHRASES_SK["Písničky se Samem"], "Pesničky so Samom");
  assert.ok(PHRASES_SK["Stáhnout písničky do aplikace"]);
  assert.ok(PHRASES_SK["Hudba na pozadí"]);
  assert.ok(PHRASES_SK["Se zpěvem"]);
  assert.ok(PHRASES_SK["Bez zpěvu"]);
  for (const song of SONGS) assert.ok(PHRASES_SK[song.title], song.title);
  for (const song of SONGS) assert.ok(PHRASES_SK[song.description], song.description);
  assert.ok(PHRASES_SK["Text písně"]);
});

test("popis a text u každé skladby; instrumentální bez textu", () => {
  for (const song of SONGS) {
    assert.ok(song.description.length > 10, song.id);
    if (song.instrumental) assert.equal(song.lyrics, undefined, song.id);
    else assert.ok((song.lyrics ?? "").length > 50, song.id);
  }
  const screen = read("src/components/SongsScreen.tsx");
  assert.match(screen, /Text písně/);
  assert.match(screen, /song\.description/);
  assert.match(screen, /data-no-translate/);
  assert.match(screen, /Se zpěvem/);
  assert.match(screen, /Bez zpěvu/);
});

test("hlasitost: výchozí tiše 25 %, fade-in aspoň 2 s, posuvníky v UI", () => {
  assert.equal(DEFAULT_MUSIC_VOLUME, 0.25);
  assert.equal(DEFAULT_SETTINGS.musicVolume, 0.25);
  assert.ok(MUSIC_FADE_IN_MS >= 2000);
  assert.equal(clampMusicVolume(undefined), 0.25);
  assert.equal(clampMusicVolume(2), 1);
  assert.equal(clampMusicVolume(-1), 0);
  assert.equal(clampMusicVolume(0.6), 0.6);
  const v = validateSettings({ musicVolume: 0.8 }, DEFAULT_SETTINGS);
  assert.equal(v.musicVolume, 0.8);
  const bad = validateSettings({ musicVolume: "nahlas" }, DEFAULT_SETTINGS);
  assert.equal(bad.musicVolume, 0.25);
  assert.match(read("src/components/SongsScreen.tsx"), /VolumeSlider/);
  assert.match(read("src/components/settings/SettingsSound.tsx"), /VolumeSlider/);
  assert.match(read("src/lib/music.ts"), /fadeTo\(targetVolume\(\), MUSIC_FADE_IN_MS\)/);
});

test("mini přehrávač: jen když si člověk hudbu pustil, ne v hovoru", async () => {
  const { isMiniPlayerVisible } = await import("../src/lib/music");
  const playing = { mode: "song" as const, songId: "hymna-1", playing: true, pausedByUser: false };
  assert.equal(isMiniPlayerVisible(playing, "home"), true);
  assert.equal(isMiniPlayerVisible(playing, "songs"), true);
  assert.equal(isMiniPlayerVisible({ ...playing, mode: "background" }, "train"), true);
  /* Pozastavená uživatelem zůstává vidět, aby šla znovu pustit. */
  assert.equal(isMiniPlayerVisible({ ...playing, playing: false, pausedByUser: true }, "home"), true);
  /* Nic puštěného = žádná lišta. */
  assert.equal(isMiniPlayerVisible({ mode: null, songId: null, playing: false, pausedByUser: false }, "home"), false);
  /* Číselník, hovor, hodnocení a vstup: lišta se neukazuje. */
  for (const blocked of ["dial", "call", "freeCall", "score", "landing", "installPwa"] as const) {
    assert.equal(isMiniPlayerVisible(playing, blocked), false, blocked);
  }
});

test("mini přehrávač je v App a odchod z Písniček hudbu nezastavuje", () => {
  const app = read("src/App.tsx");
  assert.match(app, /<MiniPlayer screenName=\{screen\.name\} \/>/);
  const mini = read("src/components/MiniPlayer.tsx");
  assert.match(mini, /aria-label="Zastavit hudbu"/);
  assert.match(mini, /Pozastavit hudbu/);
  const songs = read("src/components/SongsScreen.tsx");
  assert.doesNotMatch(songs, /mode === "song"\) stopMusic/);
  const music = read("src/lib/music.ts");
  assert.match(music, /mediaSession/);
  assert.match(music, /stopMusicByUser/);
  assert.equal(PHRASES_SK["Pozastavit hudbu"], "Pozastaviť hudbu");
  assert.equal(PHRASES_SK["Zastavit hudbu"], "Zastaviť hudbu");
});
