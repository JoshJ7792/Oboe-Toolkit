"use client";

import { useSyncExternalStore } from "react";

const EMPTY = "[]";

function parse(text: string): string[] {
  try {
    const ids = JSON.parse(text);
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

/** A list of ids that stays in this browser. It is kept as the stored text so React can compare it. */
export function savedList(key: string) {
  const listeners = new Set<() => void>();
  let current: string | null = null;

  function read() {
    if (current === null) {
      try {
        current = localStorage.getItem(key) ?? EMPTY;
      } catch {
        current = EMPTY; // storage is blocked, so the list lasts until the page closes
      }
    }
    return current;
  }

  function changed() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(e: StorageEvent) {
    if (e.key !== key) return;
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

  function save(ids: string[]) {
    current = JSON.stringify(ids);
    try {
      localStorage.setItem(key, current);
    } catch {}
    changed();
  }

  const add = (ids: string[]) => save([...new Set([...parse(read()), ...ids])]);
  const remove = (ids: string[]) => save(parse(read()).filter((id) => !ids.includes(id)));
  const toggle = (id: string) => (parse(read()).includes(id) ? remove([id]) : add([id]));
  const useList = () => parse(useSyncExternalStore(subscribe, read, () => EMPTY));
  return { add, remove, toggle, useList };
}
