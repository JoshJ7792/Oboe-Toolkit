import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { excerptDescription, excerptTitle, shortWork } from '../lib/search-text.ts';

const data = JSON.parse(readFileSync(new URL('../data/excerpts.json', import.meta.url), 'utf8'));
const excerpts = Array.isArray(data) ? data : data.excerpts;

test('titles leave out keys and catalogue numbers, and keep what people type', () => {
  assert.equal(shortWork('Symphony No. 3 in E-flat major, Op. 55 (Eroica)'), 'Symphony No. 3 (Eroica)');
  assert.equal(shortWork('The Swan of Tuonela, Op. 22 No. 2'), 'The Swan of Tuonela');
  assert.equal(shortWork('Cantata No. 82, Ich habe genug, BWV 82'), 'Cantata No. 82, Ich habe genug');
  const brahms = excerpts.find((e) => e.id === 'brahms-violin-concerto-adagio');
  assert.equal(excerptTitle(brahms), 'Brahms Violin Concerto: oboe excerpt, II. Adagio');
});

test('no two excerpts share a title, and each has a description', () => {
  assert.equal(new Set(excerpts.map(excerptTitle)).size, excerpts.length);
  for (const e of excerpts) assert.match(excerptDescription(e), /excerpt with .+\. \S/, e.id);
});
