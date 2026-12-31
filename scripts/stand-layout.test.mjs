import assert from 'node:assert/strict';
import test from 'node:test';
import { around, layOut } from '../lib/stand-layout.ts';

const box = (width, height) => ({ x: 0, y: 0, width, height });
const ipad = { tall: box(796, 1000), wide: box(1156, 640) };
const score = 1.4, strip = 0.4;

test('an iPad on its side shows two tall pages, upright it shows one', () => {
  assert.equal(layOut([score, score, score], [ipad.wide]).up, 2);
  assert.equal(layOut([score, score, score], [ipad.tall]).up, 1);
});

test('a single short scan fills the width', () => {
  const { paper, up } = layOut([strip], [ipad.wide]);
  assert.equal(up, 1);
  assert.equal(paper.width, 1156);
});

test('short scans share a page when they stay readable', () => {
  assert.deepEqual(layOut([strip, strip], [ipad.tall]).pages, [[0, 1]]);
});

test('two half pages of a score go on one page', () => {
  assert.deepEqual(layOut([0.684, 0.711, 1.363, 0.669, 1.371, 1.361, 1.372, 0.731], [ipad.wide]).pages[0], [0, 1]);
});

test('every scan is there once, in order, and fits', () => {
  for (const ratios of [[0.52, 1.42, 1.4], [0.68, 0.71, 1.36, 0.67, 1.37, 1.36, 1.37, 0.73], [0.2], [1.65, 1.6, 1.62]]) {
    for (const area of [ipad.tall, ipad.wide, box(366, 520), box(1880, 900), box(700, 250)]) {
      const { pages, paper, up } = layOut(ratios, [area]);
      assert.deepEqual(pages.flat(), ratios.map((_, i) => i));
      assert.ok(paper.width * up <= area.width && paper.height <= area.height);
    }
  }
});

test('the pages of a PDF never share a page', () => {
  assert.deepEqual(layOut([0.4, 0.4, 0.4], [ipad.tall], true).pages, [[0], [1], [2]]);
});

test('the music stays clear of the player', () => {
  const player = { x: 780, y: 300, width: 356, height: 300 };
  const areas = around(ipad.wide, player);
  assert.equal(areas.length, 2); // the slivers to its right and below are too narrow for music
  for (const { area } of [layOut([score], areas), layOut([strip], areas)]) {
    assert.ok(area.x + area.width <= player.x || area.y + area.height <= player.y || area.x >= player.x + player.width || area.y >= player.y + player.height);
  }
  assert.deepEqual(around(ipad.wide, { ...player, x: 2000 }), [ipad.wide]);
});

test('a player that leaves no room does not break the layout', () => {
  const small = box(366, 150), player = { x: -12, y: -40, width: 390, height: 300 };
  assert.deepEqual(around(small, player), [small]);
  assert.equal(layOut([score, score], around(small, player)).pages.length, 2);
});
