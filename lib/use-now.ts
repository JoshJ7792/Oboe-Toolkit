"use client";

import { useSyncExternalStore } from "react";

const MINUTE = 60 * 1000;

let now: Date | null = null;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

// A page left open should notice when a deadline passes or the day changes.
function refresh() {
  if (document.visibilityState !== "visible" || (now && Date.now() - now.getTime() < MINUTE)) return;
  now = new Date();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (!listeners.size) {
    document.addEventListener("visibilitychange", refresh);
    timer = setInterval(refresh, MINUTE);
    refresh();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    document.removeEventListener("visibilitychange", refresh);
    clearInterval(timer);
  };
}

/** The visitor's current time, or null while the page is still the copy made at build time. */
export const useNow = () => useSyncExternalStore(subscribe, () => (now ??= new Date()), () => null);
