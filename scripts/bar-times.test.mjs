import assert from 'node:assert/strict';
import test from 'node:test';
import { moveBy, oddBars, tapAt, tapsOf, timingOf } from '../lib/bar-times.ts';

test('taps become a timing that ends at the last tap, and back again', () => {
  const taps = [2, 4, 6.004].reduce((all, t, i) => tapAt(all, 5 + i, t), {});
  const timing = [{ from: 5, bars: [[2], [4]], end: 6 }];
  assert.deepEqual(timingOf(taps), timing);
  assert.deepEqual(tapsOf(timing), taps);
  assert.deepEqual(timingOf({ 1: [3] }), []);
});

test('a gap in the tapping starts another stretch', () => {
  assert.deepEqual(timingOf({ 1: [0], 2: [2], 9: [30], 10: [32] }), [{ from: 1, bars: [[0]], end: 2 }, { from: 9, bars: [[30]], end: 32 }]);
});

test('tapping a bar again drops the taps that would run backward', () => {
  assert.deepEqual(tapAt({ 1: [0], 2: [2], 3: [4], 4: [9] }, 2, 5), { 1: [0], 2: [5], 4: [9] });
  assert.deepEqual(tapAt({ 1: [0, 1, 2], 2: [3] }, 2, 1.5), { 1: [0, 1], 2: [1.5] });
});

test('a nudge never moves a bar past its neighbour or before the start', () => {
  const taps = { 1: [0.1], 2: [2, 3], 3: [4] };
  assert.deepEqual(moveBy(taps, 0.05, 2), { 1: [0.1], 2: [2.05, 3.05], 3: [4] });
  assert.equal(moveBy(taps, 1.5, 2), taps);
  assert.equal(moveBy(taps, -0.2), taps);
  assert.deepEqual(moveBy(taps, 0.1), { 1: [0.2], 2: [2.1, 3.1], 3: [4.1] });
});

test('points out a missed tap', () => {
  assert.deepEqual(oddBars({ 1: [0], 2: [2], 3: [6], 4: [8], 5: [10] }), [2]);
  assert.deepEqual(oddBars({ 1: [0], 2: [2], 3: [4.2], 4: [6.9] }), []);
});
