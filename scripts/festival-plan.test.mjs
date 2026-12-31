import assert from 'node:assert/strict';
import test from 'node:test';
import { festivalPlan, planHtml, planText } from '../lib/festival-plan.ts';
import { dueDates, seasonNote, whenOf } from '../lib/festival-text.ts';

const now = new Date('2026-12-29T18:00:00Z');
const camp = {
  id: 'camp-2027', name: 'Reeds & <Scales>', place: 'Somewhere', entry: 'open', year: 2027, start: '2027-06-11', end: '2027-06-18', cost: '$780',
  teachers: [{ id: 'a', name: 'Ann', role: 'Principal Oboe', season: 2026, note: 'Guest' }], dated: [], auditions: [], apply: 'Sign up from February 1.', pageUrl: 'https://example.com/?a=1&b=2', checked: '2026-12-29',
};
const record = (deadline, more = {}) => ({ id: 'x', organization: 'X', kind: 'festival', year: 2027, deadline, ...more });
const facts = (plan) => Object.fromEntries(plan.filter((b) => b.kind === 'facts').flatMap((b) => b.rows));

test('dates read naturally and say when they are missing', () => {
  assert.equal(whenOf(camp), 'June 11 to 18, 2027');
  assert.equal(whenOf({ start: '2027-06-26', end: '2027-08-14' }), 'June 26 to August 14, 2027');
  assert.equal(whenOf({ datesNote: 'Mid-May to June 13.' }), 'Mid-May to June 13');
  assert.equal(whenOf({}), 'Dates not posted yet');
});

test('a festival is closed only when its last deadline has passed', () => {
  assert.equal(dueDates({ dated: [record('2026-12-03')] }, now).closed, true);
  assert.equal(dueDates({ dated: [record('2027-01-11', { moreDates: [{ type: 'deadline', date: '2026-12-14' }] })] }, now).closed, false);
  assert.equal(dueDates({ dated: [] }, now).closed, false);
});

test('the summary gives the next deadline that is still ahead', () => {
  const dated = [record('2027-02-04', { moreDates: [{ type: 'deadline', date: '2026-12-01' }, { type: 'deadline', date: '2027-01-21' }] })];
  const table = festivalPlan([{ ...camp, dated }], now).find((b) => b.kind === 'table');
  assert.equal(table.rows[0][2], 'January 21, 2027');
  assert.equal(festivalPlan([camp], now).find((b) => b.kind === 'table').rows[0][2], 'Sign up from February 1.');
});

test('teachers from another year or an undated page say so', () => {
  assert.deepEqual(facts(festivalPlan([camp], now)).Teachers, ['Ann, Principal Oboe (Guest, 2026 list)']);
  assert.equal(seasonNote(undefined, 2027), 'list gives no year');
  assert.equal(seasonNote(2027, 2027), '');
});

test('the copy for Google Docs escapes names and links', () => {
  const plan = festivalPlan([camp], now), html = planHtml(plan);
  assert.ok(html.includes('<h2>Reeds &amp; &lt;Scales&gt;</h2>'));
  assert.ok(html.includes('href="https://example.com/?a=1&amp;b=2"'));
  assert.ok(planText(plan).includes('Reeds & <Scales>'));
});
