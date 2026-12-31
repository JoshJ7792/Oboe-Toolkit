"use client";

import { useSyncExternalStore } from "react";

// Whether the player's own line is coloured in full scores. One choice for the whole site, kept in this browser.
const KEY = "highlight-line";
let off: boolean | undefined;
const listeners = new Set<() => void>();

function shown() {
  if (off === undefined) {
    try {
      off = localStorage.getItem(KEY) === "off";
    } catch {
      off = false;
    }
  }
  return !off;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useHighlight = () => useSyncExternalStore(subscribe, shown, () => true);

export function setHighlight(on: boolean) {
  off = !on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // It still changes, but won't be remembered.
  }
  listeners.forEach((listener) => listener());
}
