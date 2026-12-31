"use client";

import { useSyncExternalStore } from "react";

/**
 * Whatever is playing now, wherever it comes from: a YouTube video today, perhaps a sound file later.
 * The player tells this store what it can do, and anything that follows the music, such as a bar over the score, reads it here.
 */
export type Source = {
  /** Names one exact recording. For YouTube, the video's id. */
  id: string;
  playing: boolean;
  /** Seconds from the start of the recording. It moves all the time, so ask again for each frame instead of keeping it. */
  getTime(): number;
  /** Jumps to a time in seconds, and leaves it playing or paused as it was. */
  seek(seconds: number): void;
  play(): void;
  pause(): void;
};

let current: Source | null = null;
const listeners = new Set<() => void>();

function set(next: Source | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Announces a source once it can be controlled. */
export function register(source: Omit<Source, "playing">) {
  let own: Source = { ...source, playing: false };
  set(own);
  return {
    /** Call when it starts or stops. */
    setPlaying(playing: boolean) {
      if (current !== own || own.playing === playing) return;
      own = { ...own, playing };
      set(own);
    },
    /** Call when it goes away. A source that has taken over since then stays. */
    unregister() {
      if (current === own) set(null);
    },
  };
}

/** Changes when another recording starts, or this one plays or pauses, but not as time passes. */
export const usePlayback = () => useSyncExternalStore(subscribe, () => current, () => null);
