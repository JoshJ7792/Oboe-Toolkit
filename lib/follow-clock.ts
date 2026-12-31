import type { Source } from "./playback";

// YouTube only tells the time a few times a second. This fills in the moments between, so that a bar can glide.
let last: { source: string; told: number; heard: number; asked: number } | undefined;
const JUMP = 0.6;
const STALE = 1000;

/** Seconds into the recording at this very moment. */
export function timeNow(source: Source, clock = performance.now()) {
  const told = source.getTime();
  if (!source.playing || !last || last.source !== source.id || clock - last.asked > STALE) {
    last = { source: source.id, told, heard: told, asked: clock };
    return told;
  }
  if (clock === last.asked) return last.heard;
  let heard = last.heard + (clock - last.asked) / 1000;
  if (told !== last.told) {
    const off = told - heard;
    // A large difference is a jump to another place. A small one is evened out over a few updates.
    heard = Math.abs(off) > JUMP ? told : heard + off * 0.2;
  } else if (heard - told > JUMP) {
    heard = last.heard; // it is loading, so wait with it
  }
  last = { source: source.id, told, heard, asked: clock };
  return heard;
}
