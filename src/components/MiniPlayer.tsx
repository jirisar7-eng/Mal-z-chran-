import { useEffect, useState } from "react";
import { SONGS } from "../data/songs";
import {
  isMiniPlayerVisible,
  musicState,
  pauseMusic,
  resumeMusic,
  stopMusicByUser,
  subscribeMusic,
} from "../lib/music";
import type { Screen } from "../types";
import { IconMusic } from "./MenuIcons";

interface Props {
  screenName: Screen["name"];
}

/**
 * Mini přehrávač (1.18.8) — plovoucí lišta nahoře, když si člověk
 * pustil písničku nebo má zapnutou hudbu na pozadí a odejde
 * z obrazovky Písniček. Hudba hraje dál a jde ovládat odkudkoli:
 * pozastavit/pokračovat a zastavit křížkem. Když si hudbu nikdo
 * nepustil, lišta se neukazuje. Na číselníku, v hovoru a při
 * hodnocení se neukazuje a hudba je pozastavená (lib/music).
 * Jedna instance v App — stav přežije navigaci mezi obrazovkami.
 */
export default function MiniPlayer({ screenName }: Props) {
  const [, setTick] = useState(0);
  useEffect(() => subscribeMusic(() => setTick((t) => t + 1)), []);

  const state = musicState();
  if (!isMiniPlayerVisible(state, screenName)) return null;
  const song = SONGS.find((s) => s.id === state.songId);
  if (!song) return null;

  return (
    <div className="mini-player" role="region" aria-label="Právě hraje">
      <span className="mini-player-note" aria-hidden="true">
        <IconMusic size={22} />
      </span>
      <span className="mini-player-title">
        {song.title}
        <small>{state.playing ? "Právě hraje" : "Hudba pozastavená"}</small>
      </span>
      <button
        type="button"
        className="mini-player-btn"
        aria-label={state.playing ? "Pozastavit hudbu" : "Pokračovat v přehrávání"}
        onClick={() => (state.playing ? pauseMusic() : resumeMusic())}
      >
        <span aria-hidden="true">{state.playing ? "⏸" : "▶"}</span>
      </button>
      <button
        type="button"
        className="mini-player-btn"
        aria-label="Zastavit hudbu"
        onClick={stopMusicByUser}
      >
        <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
}
