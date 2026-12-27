"use client";

import { useSyncExternalStore } from "react";

// The practice list stays in this browser. It is kept as the stored text so React can compare it.
const KEY = "oboe-practice";
const EMPTY = "[]";
const listeners = new Set<() => void>();
let current: string | null = null;

function read() {
  if (current === null) {
    try {
      current = localStorage.getItem(KEY) ?? EMPTY;
    } catch {
      current = EMPTY; // storage is blocked, so the list lasts until the page closes
    }
  }
  return current;
}

function parse(text: string): string[] {
  try {
    const ids = JSON.parse(text);
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function changed() {
  listeners.forEach((listener) => listener());
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY) return;
  current = e.newValue ?? EMPTY;
  changed();
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

export function togglePractice(id: string) {
  const ids = parse(read());
  current = JSON.stringify(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  try {
    localStorage.setItem(KEY, current);
  } catch {}
  changed();
}

export const usePracticeList = () => parse(useSyncExternalStore(subscribe, read, () => EMPTY));
