"use client";

import { useSyncExternalStore } from "react";
import type { Recording } from "./types";

/** The piece a recording belongs to, and where the site writes about it. */
export type Track = { title: string; detail?: string; href: string; recording: Recording };

// One recording at a time for the whole site. It lives outside the pages, so it goes on while they change.
let current: (Track & { turn: number }) | null = null;
let turns = 0;
const listeners = new Set<() => void>();

function set(next: typeof current) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const play = (track: Track) => set({ ...track, turn: ++turns });
export const stop = () => set(null);

export const useNowPlaying = () => useSyncExternalStore(subscribe, () => current, () => null);
