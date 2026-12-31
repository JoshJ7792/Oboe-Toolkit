// Following a printed score while a recording plays.
// Two lists meet at the bar numbers: where each beat is printed, and when each beat is heard.

/**
 * Bars in a row, starting with bar `from`. Each bar holds one number for every beat, evenly spaced in the music.
 * One number for a whole bar is fine too. `end` is where the last bar stops.
 * On paper the numbers are thousandths of the page's width. In a recording they are seconds.
 */
export type Stretch = { from: number; bars: number[][]; end: number };
/** One line of music on a page, or one system of a full score. `top` and `bottom` are thousandths of the page's height. */
export type Line = Stretch & { top: number; bottom: number };
/** One recording. A repeat or a cut starts another stretch, so bar numbers may jump. */
export type Timing = Stretch[];

type Knots = { bar: number[]; at: number[] };
const known = new WeakMap<Stretch, Knots>();

function knots(s: Stretch) {
  let k = known.get(s);
  if (!k) {
    k = { bar: [], at: [] };
    for (const [i, beats] of s.bars.entries()) for (const [j, at] of beats.entries()) {
      k.bar.push(s.from + i + j / beats.length);
      k.at.push(at);
    }
    k.bar.push(s.from + s.bars.length);
    k.at.push(s.end);
    known.set(s, k);
  }
  return k;
}

function between(from: number[], to: number[], x: number) {
  let i = from.findLastIndex((v) => v <= x);
  if (i < 0) return undefined;
  if (i === from.length - 1) i--;
  return to[i] + ((x - from[i]) / (from[i + 1] - from[i])) * (to[i + 1] - to[i]);
}

/** The place in the music at a moment of the recording: 12.5 is halfway through bar 12. Undefined outside the timed bars. */
export function barAt(timing: Timing, seconds: number) {
  const s = timing.find(({ bars, end }) => seconds >= bars[0][0] && seconds < end);
  if (!s) return undefined;
  const k = knots(s);
  return between(k.at, k.bar, seconds);
}

/** The moment a bar is first heard. */
export function timeOf(timing: Timing, bar: number) {
  const s = timing.find(({ from, bars }) => bar >= from && bar < from + bars.length);
  if (!s) return undefined;
  const k = knots(s);
  return between(k.bar, k.at, bar);
}

/** The line that holds a bar, and how far along the page it is. */
export function placeOf(lines: Line[] | undefined, bar: number) {
  const line = lines?.find(({ from, bars }) => bar >= from && bar < from + bars.length);
  if (!line) return undefined;
  const k = knots(line);
  return { line, x: between(k.bar, k.at, bar)! };
}

/** The place of the first bar of a recording that these lines hold. */
export function firstPlace(timing: Timing, lines: Line[] | undefined) {
  for (const { from, bars } of timing) for (const i of bars.keys()) {
    const place = placeOf(lines, from + i);
    if (place) return place;
  }
  return undefined;
}
