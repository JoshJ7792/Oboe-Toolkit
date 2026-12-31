"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Timing } from "./follow";

type Timings = Record<string, Timing>;

// Bar times that someone tapped themselves, on /timing. They stay in this browser, one entry for each piece.
const key = (piece: string) => `bar-times:${piece}`;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function saved(piece: string) {
  try {
    return localStorage.getItem(key(piece)) ?? "";
  } catch {
    return "";
  }
}

function read(text: string): Timings {
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

/** Keeps the bar times of one recording, or forgets them. */
export function saveTiming(piece: string, source: string, timing?: Timing) {
  const all = read(saved(piece));
  if (timing) all[source] = timing;
  else delete all[source];
  try {
    if (Object.keys(all).length) localStorage.setItem(key(piece), JSON.stringify(all));
    else localStorage.removeItem(key(piece));
  } catch {
    // The page still shows them until it is closed.
  }
  listeners.forEach((listener) => listener());
}

/** The times on the site, with this browser's own ones in their place. */
export function useTimings(piece: string | undefined, timings: Timings | undefined) {
  const text = useSyncExternalStore(subscribe, () => (piece ? saved(piece) : ""), () => "");
  return useMemo(() => (text ? { ...timings, ...read(text) } : timings), [text, timings]);
}
