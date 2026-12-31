"use client";

import { useSyncExternalStore } from "react";
import type { Line, Timing } from "./follow";
import type { Track } from "./now-playing";

/** One line of music on a scan: left, right, top at the left end, top at the right end, height. In thousandths of the page. */
export type Stave = [number, number, number, number, number];
export type StandPage = { src: string; alt: string; width: number; height: number; staves?: Stave[]; /** Where each bar is printed, for the bar that follows a recording. */ lines?: Line[] };

/** One edition: either scans of its pages or a PDF. */
export type Book = { id: string; title: string; source?: string; rights?: string; url?: string; pages?: StandPage[]; pdf?: string; /** Whose line `staves` mark: "oboe". */ player?: string };

export type Music = { title: string; books: Book[]; tracks?: Track[]; /** When each bar is heard, by recording. */ timings?: Record<string, Timing>; /** The excerpt's id, to find times that were tapped in this browser. */ piece?: string };
export type OnStand = Music & { book: number; page: number; path: string; opener: Element | null };

// One reader for the whole site. It sits in the layout beside the player, so both can be used at once.
let current: OnStand | null = null;
const listeners = new Set<() => void>();

function set(next: typeof current) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useStand = () => useSyncExternalStore(subscribe, () => current, () => null);

/** Opens the reader, and adds a step to the browser's history so that Back closes it instead of leaving the page. */
export function openStand(music: Music, book = 0, page = 0) {
  if (current) return;
  // After a reload with the reader open, that step is still there. A second one would make Close go back to the first and do nothing.
  if (!window.history.state?.stand) window.history.pushState({ stand: true }, "");
  set({ ...music, book, page, path: window.location.pathname, opener: document.activeElement });
}

/** Closes the reader by going back over the step it added. */
export function closeStand() {
  if (window.history.state?.stand) window.history.back();
  else set(null);
}

/** Call when the browser has already moved. */
export const standLeft = () => set(null);
