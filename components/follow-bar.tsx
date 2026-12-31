"use client";

import { createContext, useContext, useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { barAt, placeOf, type Line, type Timing } from "@/lib/follow";
import { timeNow } from "@/lib/follow-clock";
import { useTimings } from "@/lib/own-timings";
import { usePlayback } from "@/lib/playback";

/** When each bar is heard, by recording. */
export type Timings = Record<string, Timing>;
const Here = createContext<Timings | undefined>(undefined);

export function FollowTimings({ timings, piece, children }: { timings?: Timings; piece?: string; children: ReactNode }) {
  return <Here value={useTimings(piece, timings)}>{children}</Here>;
}

/** Calls back for every frame with the bar that is sounding, or undefined when this recording isn't timed there. */
export function useFollowing(timings: Timings | undefined, each: (bar: number | undefined, ahead: number | undefined) => void) {
  const source = usePlayback();
  const timing = source && timings?.[source.id];
  const look = useEffectEvent(each);
  useEffect(() => {
    if (!source || !timing) return look(undefined, undefined);
    let next = 0;
    const frame = () => {
      const now = timeNow(source);
      look(barAt(timing, now), barAt(timing, now + EARLY));
      next = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(next);
  }, [source, timing]);
}

/** Players read ahead, and a page takes a moment to turn. */
const EARLY = 0.4;

/** The bar that moves over the printed music as it is played. Goes inside a box that is exactly the size of the scan. */
export function FollowBar({ lines }: { lines?: Line[] }) {
  const bar = useRef<HTMLSpanElement>(null);
  const timings = useContext(Here);
  useFollowing(lines && timings, (at) => {
    const own = bar.current;
    if (!own) return;
    const place = at === undefined ? undefined : placeOf(lines, at);
    own.hidden = !place;
    if (!place) return;
    own.style.left = `${place.x / 10}%`;
    own.style.top = `${place.line.top / 10}%`;
    own.style.height = `${(place.line.bottom - place.line.top) / 10}%`;
  });
  return lines && timings ? <span ref={bar} className="follow-bar" hidden aria-hidden="true" /> : null;
}
