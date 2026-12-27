"use client";

import { useSyncExternalStore } from "react";

let now: Date | null = null;
const listeners = new Set<() => void>();

// Coming back to a tab left open overnight should show the right day.
function refresh() {
  if (document.visibilityState !== "visible") return;
  now = new Date();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (!listeners.size) document.addEventListener("visibilitychange", refresh);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) document.removeEventListener("visibilitychange", refresh);
  };
}

/** The visitor's current time, or null while the page is still the copy made at build time. */
export const useNow = () => useSyncExternalStore(subscribe, () => (now ??= new Date()), () => null);
