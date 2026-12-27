import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { blockers, compare, readList, sameComposer, sortRows } from './repertoire-list.mjs';

const site = JSON.parse(readFileSync(new URL('../data/repertoire.json', import.meta.url), 'utf8'));
const piece = (composer, title) => ({ composer, title });
const mozart = { id: 'mozart-concerto-k314', composer: 'Wolfgang Amadeus Mozart', dates: '1756-1791', title: 'Concerto in C major, K. 314', category: 'concerto', period: 'classical' };
const bach = { id: 'bach', composer: 'Johann Sebastian Bach', title: "Concerto for Oboe d'amore in A major, BWV 1055R", category: 'concerto', period: 'baroque' };

test('tells composers with the same last name apart', () => {
  assert.ok(sameComposer('J. S. Bach', 'Johann Sebastian Bach'));
  assert.ok(sameComposer('J.S. Bach', 'Johann Sebastian Bach'));
  assert.ok(sameComposer('Mozart', 'Wolfgang Amadeus Mozart'));
  assert.ok(sameComposer('Dvorak', 'Antonín Dvořák'));
  assert.ok(!sameComposer('C. P. E. Bach', 'Johann Sebastian Bach'));
  assert.ok(!sameComposer('Richard Strauss', 'Johann Strauss'));
});

test('reads the usual ways of writing a list', () => {
  const { rows, unread } = readList(`Concertos
Mozart: Concerto in C major
Mozart, W. A., Concerto in C major
Mozart, Wolfgang Amadeus, Concerto in C major
Strauss, Richard - Oboe Concerto (1945)
Mozart\tConcerto in C major
2. Mozart, Concerto in C major, K. 314
Sonatas
nonsense
Telemann:
 - Sonata in A minor
 - Sonata in G minor`, [mozart]);
  assert.deepEqual(rows.map(r => [r.composer, r.title, r.category]), [
    ...Array(3).fill([mozart.composer, 'Concerto in C major', 'concerto']),
    ['Richard Strauss', 'Oboe Concerto', 'concerto'],
    [mozart.composer, 'Concerto in C major', 'concerto'],
    [mozart.composer, 'Concerto in C major, K. 314', 'concerto'],
    ['Telemann', 'Sonata in A minor', 'sonata'], ['Telemann', 'Sonata in G minor', 'sonata'],
  ]);
  assert.equal(rows[3].year, 1945);
  assert.deepEqual(unread, [{ line: 9, text: 'nonsense' }]);
});

test('finds duplicates by catalogue number, and asks when it is not sure', () => {
  assert.equal(compare(piece('Mozart', 'Oboe Concerto, KV 314'), mozart), 'same');
  assert.equal(compare(piece('Bach', 'Concerto in A, BWV 1055'), bach), 'same');
  assert.equal(compare(piece('Mozart', 'Oboe Concerto'), mozart), 'maybe');
  assert.equal(compare(piece('Mozart', 'Quartet in F major, K. 370'), mozart), '');
  assert.equal(compare(piece('Albinoni', 'Concerto, Op. 7 No. 3'), piece('Albinoni', 'Concerto, Op. 7 No. 6')), '');
  assert.equal(compare(piece('Albinoni', 'Concerto, Op. 7'), piece('Albinoni', 'Concerto, Op. 7 No. 6')), 'maybe');
  assert.equal(compare(piece('Telemann', 'Sonata in A minor, TWV 41:a3'), piece('Telemann', 'Sonata in G minor, TWV 41:g6')), '');
});

test('no two pieces on the site count as the same', () => {
  for (const [i, a] of site.entries()) for (const b of site.slice(i + 1)) assert.notEqual(compare(a, b), 'same', `${a.id} and ${b.id}`);
});

test('drafts take over what is known and wait for the rest', () => {
  const { fresh, already } = sortRows(readList('Mozart: Divertimento\nMozart: Concerto K. 314\nMozart: Divertimento', [mozart]).rows, [mozart]);
  assert.equal(already.length, 2);
  assert.equal(fresh.length, 1);
  assert.equal(fresh[0].period, 'classical');
  assert.deepEqual(blockers(fresh[0]), ['needs category', 'needs sources']);
  assert.deepEqual(blockers({ ...fresh[0], category: 'solo', sources: [{ title: 'IMSLP', url: 'https://imslp.org/' }] }), []);
});
