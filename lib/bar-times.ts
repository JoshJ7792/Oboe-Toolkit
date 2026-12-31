// Timing the bars of a recording by tapping along, and putting single taps right afterwards.
import type { Timing } from "./follow";

/** When each bar starts, by bar number. A bar can also hold the time of each of its beats. The tap after the last bar is where that bar ends. */
export type Taps = Record<number, number[]>;

const barsOf = (taps: Taps) => Object.keys(taps).map(Number).sort((a, b) => a - b);
const round = (seconds: number) => Math.round(seconds * 100) / 100;
const inOrder = (taps: Taps) => barsOf(taps).flatMap((bar) => taps[bar]).every((t, i, all) => t >= 0 && (!i || t > all[i - 1]));

/** Bars that are heard twice keep only the last time they are heard. */
export function tapsOf(timing: Timing = []): Taps {
  const taps: Taps = {};
  for (const { from, bars, end } of timing) {
    bars.forEach((beats, i) => { taps[from + i] = beats; });
    taps[from + bars.length] ??= [end];
  }
  return taps;
}

/** Taps for neighbouring bars become one stretch. A tap with no neighbour says nothing yet. */
export function timingOf(taps: Taps): Timing {
  const timing: Timing = [];
  for (const bar of barsOf(taps)) {
    const last = timing.at(-1);
    if (last && last.from + last.bars.length === bar) last.bars.push(taps[bar]);
    else timing.push({ from: bar, bars: [taps[bar]], end: 0 });
  }
  return timing.flatMap(({ from, bars }) => (bars.length > 1 ? [{ from, bars: bars.slice(0, -1), end: bars.at(-1)![0] }] : []));
}

/** Sets where a bar starts. Older taps that can't be right any more, because time would run backward, go away. */
export function tapAt(taps: Taps, bar: number, seconds: number): Taps {
  const at = round(seconds);
  const kept = barsOf(taps).filter((b) => (b < bar ? taps[b][0] < at : b > bar && taps[b][0] > at));
  // The beats measured in the bar before may now reach past its end.
  return { ...Object.fromEntries(kept.map((b) => [b, b < bar ? taps[b].filter((t) => t < at) : taps[b]])), [bar]: [at] };
}

/** Moves one bar earlier or later, or all of them. Nothing changes if a bar would then pass its neighbour. */
export function moveBy(taps: Taps, by: number, only?: number): Taps {
  const next = Object.fromEntries(barsOf(taps).map((b) => [b, only === undefined || b === only ? taps[b].map((t) => round(t + by)) : taps[b]]));
  return inOrder(next) ? next : taps;
}

/** Bars that last much longer or shorter than both bars beside them: often a missed tap or an extra one, sometimes real rubato. */
export function oddBars(taps: Taps): number[] {
  return timingOf(taps).flatMap(({ from, bars, end }) => {
    const starts = [...bars.map((b) => b[0]), end];
    const lasts = bars.map((_, i) => starts[i + 1] - starts[i]);
    return lasts.flatMap((l, i) => {
      const beside = [lasts[i - 1], lasts[i + 1]].filter((x) => x !== undefined);
      return beside.length === 2 && (beside.every((x) => l > x * 1.5) || beside.every((x) => l < x / 1.5)) ? [from + i] : [];
    });
  });
}
