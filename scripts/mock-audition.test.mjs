import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { licenseIn } from '../lib/license.ts';
import { answerTo, chosenFrom, drawRound, forInstrument, longListFrom, makeLongList, pagesFor, pieceFrom, questionFor, sheetsFor } from '../lib/mock-audition.ts';
import { partNames, partsOf } from '../lib/parts.ts';

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const excerpts = read('excerpts.json'), lists = read('audition-packets.json').flatMap(a => longListFrom(a, excerpts, new Set()) ?? []);
const own = excerpts.map(e => pieceFrom(e, ''));
const whole = id => lists.find(l => l.id === id), list = id => whole(id).pieces;
const seeds = Array.from({ length: 300 }, (_, i) => i + 1);

test('every real list can be drawn from in every round', () => {
  assert.ok(lists.length > 20);
  for (const { id, pieces } of lists) for (const round of ['first', 'semifinal', 'final']) for (const seed of seeds.slice(0, 40)) {
    const { asked, heard } = drawRound(pieces, round, seed);
    assert.equal(new Set(asked.map(p => p.id)).size, asked.length, id);
    assert.equal(asked.filter(p => p.type === 'solo').length, pieces.some(p => p.type === 'solo') ? 1 : 0, id);
    assert.ok(asked.filter(p => p.type === 'excerpt').length >= 3 && heard >= 3 && heard <= asked.length, id);
    if (round === 'first') assert.ok(asked.length < pieces.length, `${id} cuts something`);
  }
});

test('the same draw always gives the same audition, and another gives a different one', () => {
  const pieces = list('winnipeg-symphony-principal-oboe-2027');
  assert.deepEqual(drawRound(pieces, 'first', 7), drawRound(pieces, 'first', 7));
  assert.equal(new Set(seeds.map(s => drawRound(pieces, 'first', s).asked.map(p => p.id).join())).size > 290, true);
});

test('everything on a list comes up about as often', () => {
  const pieces = list('winnipeg-symphony-principal-oboe-2027').filter(p => p.type === 'excerpt'), count = {};
  for (let s = 1; s <= 3000; s++) for (const p of drawRound(pieces, 'first', s).asked) count[p.id] = (count[p.id] ?? 0) + 1;
  const times = pieces.map(p => count[p.id] ?? 0);
  assert.ok(Math.min(...times) > 0.8 * Math.max(...times), times.join());
});

test('only later rounds ask to hear something again', () => {
  const pieces = list('winnipeg-symphony-principal-oboe-2027'), again = r => seeds.some(s => drawRound(pieces, r, s).asked.some(p => p.again));
  assert.equal(again('first'), false); assert.equal(again('final'), true);
});

test('knows which instrument a passage is for', () => {
  const ny = list('new-york-philharmonic-english-horn-2027'), mer = ny.find(p => /La mer/.test(p.title));
  assert.ok(ny.every(p => p.instrument === 'english horn'));
  assert.deepEqual(mer.study, []); // this site covers the oboe's solo in La mer
  const ham = list('hamilton-philharmonic-second-oboe-2027');
  assert.equal(ham.find(p => /Bacewicz/.test(p.title)).part, 'Oboe 2');
  assert.ok(forInstrument(ham, 'oboe').every(p => p.instrument === 'oboe'));
  assert.equal(list('national-repertory-orchestra-english-horn-2027')[0].instrument, 'oboe');
});

test('a made-up long list favours what auditions ask for', () => {
  const count = {};
  for (const s of seeds) {
    const long = makeLongList(own, 'oboe', s);
    assert.equal(long.length, 14); assert.ok(long.every(p => p.instrument === 'oboe'));
    for (const p of long) count[p.id] = (count[p.id] ?? 0) + 1;
  }
  assert.ok(count['ravel-tombeau-prelude'] > 1.5 * count['haydn-96-trio']);
  assert.equal(makeLongList(own, 'english horn', 1).length, 7);
});

test('shows the part before a score, and only pages from one edition', () => {
  const sheets = id => sheetsFor(excerpts.find(e => e.id === id));
  assert.equal(sheets('ravel-tombeau-prelude').kind, 'part'); assert.equal(sheets('ravel-tombeau-prelude').pages.length, 2);
  // Made up, so that adding a real part to the site doesn't change the answer.
  const page = kind => ({ kind, label: kind, image: `sheet/${kind}.png`, imageCleared: true, source: kind, rights: 'Public domain' });
  const best = (...kinds) => sheetsFor({ ...excerpts[0], music: kinds.map(page) }).kind;
  assert.equal(best('reduction', 'score', 'part'), 'part');
  assert.equal(best('reduction', 'score'), 'score');
  assert.equal(best('reduction'), 'reduction');
  assert.equal(sheets('rossini-scala-di-seta-allegro').kind, 'part');
  assert.equal(licenseIn(sheets('rossini-scala-di-seta-allegro').rights).name, 'CC BY 3.0');
  assert.deepEqual(sheets('berlioz-symphonie-fantastique-scene-aux-champs').pages.map(p => p.src),
    ['/sheet/berlioz-symphonie-fantastique-scene-aux-champs-english-horn-part-1.png']);
  const none = sheets('stravinsky-pulcinella-serenata');
  assert.equal(none.pages.length, 0); assert.match(none.link, /^https:/);
  for (const e of excerpts) assert.ok(sheetsFor(e).pages.length || sheetsFor(e).link, e.id);
});

test('a concerto shows the movement the list asks for', () => {
  const { title, music } = read('repertoire.json').find(p => p.id === 'mozart-concerto-k314');
  const shown = detail => pagesFor({ detail }, sheetsFor({ work: title, music })).pages.map(p => p.movement).join();
  for (const first of ['I, exposition', 'I, mm. 32-97 (exposition)', 'Exposition', 'I', undefined]) assert.equal(shown(first), 'I,I,I', first);
  assert.equal(shown('II, beginning to m. 50'), 'II');
  const [tombeau] = excerpts.filter(e => e.id === 'ravel-tombeau-prelude').map(sheetsFor);
  assert.deepEqual(pagesFor({ detail: 'IV, beginning' }, tombeau), tombeau);
});

test('knows the first oboe from the second', () => {
  const parts = id => partNames(partsOf(excerpts.find(e => e.id === id)));
  assert.equal(parts('brahms-1-andante'), 'Oboe 1'); assert.equal(parts('brahms-2-adagio'), 'Oboe 2');
  assert.equal(parts('brahms-haydn-variations-theme'), 'Oboe 1 and 2'); assert.equal(parts('dvorak-9-largo'), 'English horn');
  // Lists name the part in three ways.
  const oslo = list('oslo-philharmonic-co-principal-oboe-2027').find(p => /Finlandia/.test(p.title));
  assert.deepEqual([oslo.part, oslo.detail], ['Oboe 2', 'mm. 132-155']);
  const pannon = list('pannon-philharmonic-second-oboe-english-horn-2027');
  assert.ok(pannon.some(p => p.part === 'Oboe 1') && pannon.some(p => p.part === 'Oboe 2'));
  assert.ok(pannon.every(p => !/oboe:/.test(p.detail ?? '')));
  const ham = forInstrument(list('hamilton-philharmonic-second-oboe-2027'), 'oboe 2').filter(p => p.type === 'excerpt');
  assert.equal(ham.length, 3); assert.ok(ham.every(p => p.part === 'Oboe 2'));
});

test('each player gets their own page', () => {
  const haydn = sheetsFor(excerpts.find(e => e.id === 'brahms-haydn-variations-theme')), shown = part => pagesFor({ part }, haydn).pages.map(p => p.part).join();
  assert.equal(shown('Oboe 1'), 'Oboe 1'); assert.equal(shown('Oboe 2'), 'Oboe 2'); assert.equal(shown(undefined), 'Oboe 1,Oboe 2');
  // Both oboes of La mer are printed on one page.
  assert.equal(pagesFor({ part: 'Oboe 2' }, sheetsFor(excerpts.find(e => e.id === 'debussy-la-mer-jeux-de-vagues'))).pages.length, 2);
});

test('a second oboe list has second oboe parts and principal solos', () => {
  const long = makeLongList(own, 'oboe 2', 3), second = long.filter(p => p.part === 'Oboe 2');
  assert.equal(second.length, excerpts.filter(e => partsOf(e).includes('Oboe 2')).length);
  assert.equal(long.length, second.length + 8); assert.ok(long.every(p => p.instrument === 'oboe'));
  assert.ok(seeds.every(s => !makeLongList(own, 'oboe', s).some(p => p.id === 'brahms-2-adagio')));
});

test('asks before including anything a list leaves up to the player', () => {
  const nyo = whole('nyo-usa-2027'), horns = pieces => pieces.filter(p => p.instrument === 'english horn').length;
  assert.match(questionFor(nyo).ask, /English horn is optional/);
  assert.equal(horns(chosenFrom(nyo, 'yes')), 1); assert.equal(horns(chosenFrom(nyo, 'no')), 0); assert.equal(horns(chosenFrom(nyo)), 0);
  assert.equal(answerTo(questionFor(nyo), 'both'), undefined); assert.equal(answerTo(questionFor(nyo), 'no'), 'no');
  const canada = whole('nyo-canada-2027'), all = canada.pieces.length;
  assert.deepEqual(['no', 'oboe', 'english horn'].map(c => all - chosenFrom(canada, c).length), [3, 2, 1]);
  const spoleto = whole('spoleto-festival-usa-oboe-2027');
  assert.equal(horns(chosenFrom(spoleto, 'oboe')), 0); assert.ok(chosenFrom(spoleto, 'english horn').every(p => p.type === 'solo' || p.instrument === 'english horn'));
  // The English horn is part of this job, so there is nothing to ask.
  assert.equal(questionFor(whole('hamilton-philharmonic-second-oboe-2027')), undefined);
  // The practice list button says that everything left up to the player is for English horn.
  for (const a of read('audition-packets.json')) for (const r of a.repertoire ?? []) if (/optional/i.test(r.detail ?? '')) for (const id of r.excerptIds ?? []) assert.equal(excerpts.find(e => e.id === id).instrument, 'english horn', a.id);
});
