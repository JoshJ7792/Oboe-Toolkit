import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { barAt, firstPlace, placeOf, timeOf } from '../lib/follow.ts';
import { timeNow } from '../lib/follow-clock.ts';

const { lines, excerpts } = JSON.parse(readFileSync(new URL('../data/follow.json', import.meta.url), 'utf8'));
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test('the bar moves evenly between beats, and rests outside the timed bars', () => {
  const timing = [{ from: 5, bars: [[10, 11, 13], [14]], end: 18 }];
  near(barAt(timing, 10), 5);
  near(barAt(timing, 12), 5.5);
  near(barAt(timing, 16), 6.5);
  assert.equal(barAt(timing, 9.9), undefined);
  assert.equal(barAt(timing, 18), undefined);
  near(timeOf(timing, 6.5), 16);
});

test('a repeat goes back to bars already played', () => {
  const timing = [{ from: 1, bars: [[0], [2]], end: 4 }, { from: 1, bars: [[4], [6.5]], end: 9 }];
  near(barAt(timing, 3), 2.5);
  near(barAt(timing, 4), 1);
});

test('each line starts where the one before it ends', () => {
  const page = [{ from: 1, bars: [[100, 200]], end: 300, top: 0, bottom: 100 }, { from: 2, bars: [[50]], end: 400, top: 200, bottom: 300 }];
  near(placeOf(page, 1.5).x, 200);
  assert.equal(placeOf(page, 2).line, page[1]);
  assert.equal(placeOf(page, 3), undefined);
  assert.equal(firstPlace([{ from: 0, bars: [[0], [1], [2]], end: 3 }], [page[1]]).line, page[1]);
});

test('the clock glides between YouTube’s updates and follows a jump', () => {
  let told = 10;
  const source = { id: 'test', playing: true, getTime: () => told };
  near(timeNow(source, 0), 10);
  near(timeNow(source, 100), 10.1);
  told = 10.25;
  const heard = timeNow(source, 250);
  near(heard, 10.25, 0.01);
  told = 60;
  near(timeNow(source, 300), 60);
});

test('every timed bar is printed somewhere, except a bar of lead-in', () => {
  for (const [id, { timings }] of Object.entries(excerpts)) for (const [source, timing] of Object.entries(timings)) for (const s of timing) {
    const own = Object.entries(lines).filter(([image]) => image.startsWith(id)).flatMap(([, l]) => l);
    const lost = s.bars.map((_, i) => s.from + i).filter(bar => !placeOf(own, bar));
    assert.ok(!lost.length || (lost.length === 1 && lost[0] === s.from), `${source}: bars ${lost} aren't on any page`);
  }
});

test('no bar in a recording lasts less than half or more than twice as long as its neighbours', () => {
  for (const { timings } of Object.values(excerpts)) for (const [source, timing] of Object.entries(timings)) for (const s of timing) {
    // An upbeat has fewer beats, and the last bar can be cut or held.
    const starts = s.bars.map(b => b[0]).slice(s.bars[0].length < s.bars[1].length ? 1 : 0), long = starts.slice(1).map((t, i) => t - starts[i]);
    long.slice(1).forEach((l, i) => assert.ok(l / long[i] > 0.5 && l / long[i] < 2, `${source}: bar ${s.from + i + 1}`));
  }
});
