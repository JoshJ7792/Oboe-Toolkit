import assert from 'node:assert/strict';
import test from 'node:test';
import { closest, matches } from '../lib/format.ts';

const mozart = ['Wolfgang Amadeus Mozart', 'Oboe Concerto in C major, K. 314'];
const brahms = ['Johannes Brahms', 'Violin Concerto in D major, Op. 77'];

test('catalogue numbers match however they are typed', () => {
  for (const q of ['k314', 'K.314', 'k. 314', 'mozart 314']) assert.ok(matches(q, mozart), q);
  for (const q of ['op77', 'Op.77', 'op. 77', 'opus 77', 'brahms opus 77']) assert.ok(matches(q, brahms), q);
  assert.ok(!matches('k315', mozart));
  assert.ok(!matches('opus 78', brahms));
});

test('accents and half-typed words still match, other composers do not', () => {
  assert.ok(matches('dvorak', ['Antonín Dvořák']));
  assert.ok(matches('bra vio', brahms));
  assert.ok(!matches('brahms', mozart));
});

test('suggests the name someone probably meant', () => {
  const names = ['Mozart', 'Tchaikovsky', 'Dvořák', 'Ravel', 'Bach', 'Brahms'];
  assert.equal(closest('mozrt', names), 'Mozart');
  assert.equal(closest('Tchaikovski', names), 'Tchaikovsky');
  assert.equal(closest('dvroak', names), 'Dvořák');
  assert.equal(closest('brams', names), 'Brahms');
  assert.equal(closest('trombone', names), undefined);
  assert.equal(closest('xyz', names), undefined);
});
