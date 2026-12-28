import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { LEVELS, readRequest as read, studentsAt, waysToMeet, writeEmail } from '../lib/lesson-request.ts';

const ways = waysToMeet({ online: true, areas: ['Maryland'] }), readRequest = f => read(f, ways);
const good = { who: 'adult', name: 'Ada Reed', email: 'ada@example.com', level: 'Professional', goal: 'Brahms\r\nTombeau', format: 'Online', times: 'Evenings', zone: 'America/Chicago' };
const form = (changes = {}) => { const f = new FormData(); for (const [k, v] of Object.entries({ ...good, ...changes })) f.set(k, v); return f; };

test('accepts a complete request and writes the email', () => {
  const f = form(); f.append('topics', 'Reeds'); f.append('topics', 'Something else');
  const { request, errors } = readRequest(f);
  assert.deepEqual(errors, {});
  assert.deepEqual(request.topics, ['Reeds']);
  const { subject, text } = writeEmail(request);
  assert.equal(subject, 'Lesson request from Ada Reed');
  assert.match(text, /Brahms\nTombeau/); assert.match(text, /18 or older/); assert.match(text, /ada@example\.com/);
});

test('tells the teacher when a parent or guardian is writing', () => {
  assert.match(writeEmail(readRequest(form({ who: 'guardian' })).request).text, /under 18.*parent or guardian/);
});

test('names every missing answer', () => {
  assert.deepEqual(Object.keys(readRequest(new FormData()).errors).sort(), ['email', 'format', 'goal', 'level', 'name', 'times', 'who']);
});

test('refuses bad addresses, unknown choices and overlong text', () => {
  for (const email of ['ada', 'a@b', 'a@b.com, c@d.com', 'Ada <a@b.com>']) assert.ok(readRequest(form({ email })).errors.email, email);
  assert.ok(readRequest(form({ who: 'child' })).errors.who);
  assert.ok(readRequest(form({ level: 'Wizard' })).errors.level);
  assert.ok(readRequest(form({ goal: 'x'.repeat(2001) })).errors.goal);
});

test('keeps line breaks out of the subject', () => {
  assert.doesNotMatch(writeEmail(readRequest(form({ name: 'Ada\r\nBcc: x@y.com' })).request).subject, /[\r\n]/);
});

test('offers only the ways this teacher can meet', () => {
  assert.deepEqual(ways, ['Online', 'In person, Maryland', 'Not sure yet']);
  assert.deepEqual(waysToMeet({ areas: ['Maryland'] }), ['In person, Maryland']);
  assert.deepEqual(readRequest(form({ format: 'In person, Maryland' })).errors, {});
  assert.ok(readRequest(form({ format: 'In person, Ohio' })).errors.format);
});

test('passes on how often, the city and reeds, and only when given', () => {
  const text = writeEmail(readRequest(form({ often: 'Every week', city: 'Chicago', reeds: 'yes' })).request).text;
  assert.match(text, /How often: Every week\nCity: Chicago\n/); assert.match(text, /buy reeds/);
  assert.doesNotMatch(writeEmail(readRequest(form({ often: 'Hourly' })).request).text, /How often|City|reeds/);
  assert.ok(readRequest(form({ city: 'x'.repeat(101) })).errors.city);
});

test('every teacher uses the levels the questions offer', () => {
  for (const t of JSON.parse(readFileSync(new URL('../data/teachers.json', import.meta.url), 'utf8'))) for (const l of t.levels ?? []) assert.ok(LEVELS.includes(l), `${t.id}: ${l}`);
  assert.equal(studentsAt(['Beginner', 'Intermediate', 'Advanced']), 'Beginner, intermediate and advanced students');
  assert.equal(studentsAt(['Advanced']), 'Advanced students');
});
