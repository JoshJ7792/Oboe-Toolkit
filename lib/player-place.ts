"use client";

import { useSyncExternalStore } from "react";

export type Corner = "top-left" | "top-right" | "bottom-right" | "bottom-left";
export type Place = { corner: Corner; small: boolean };

const CLOCKWISE: Corner[] = ["top-left", "top-right", "bottom-right", "bottom-left"];
const KEY = "player-place";
const START: Place = { corner: "bottom-right", small: false };

// Where the visitor last put the player, and whether they shrank it. This browser remembers it.
let place: Place | undefined;
const listeners = new Set<() => void>();

function read() {
  if (place) return place;
  place = START;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (CLOCKWISE.includes(saved?.corner)) place = { corner: saved.corner, small: saved.small === true };
  } catch {
    // Storage is off or unreadable, so the player starts in its usual corner.
  }
  return place;
}

export function setPlace(change: Partial<Place>) {
  place = { ...read(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(place));
  } catch {
    // It still moves, but won't be remembered.
  }
  listeners.forEach((listener) => listener());
}

const ACROSS: Record<Corner, Corner> = {
  "top-left": "bottom-left", "bottom-left": "top-left", "top-right": "bottom-right", "bottom-right": "top-right",
};

/** On a phone the full-size player spans the screen, so left and right look the same: it only goes up and down. */
export const nextCorner = (corner: Corner, spans: boolean) =>
  spans ? ACROSS[corner] : CLOCKWISE[(CLOCKWISE.indexOf(corner) + 1) % CLOCKWISE.length];

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const usePlace = () => useSyncExternalStore(subscribe, read, () => START);
