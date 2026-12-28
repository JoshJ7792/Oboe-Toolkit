import assert from 'node:assert/strict';
import test from 'node:test';
import { matchTeachers, requestLink } from '../lib/match-teachers.ts';

const both = { id: 'both', name: 'Both', online: true, areas: ['Ohio'], levels: ['Beginner'] };
const online = { id: 'online', name: 'Online', online: true, levels: ['Beginner', 'Advanced'], sellsReeds: true };
const local = { id: 'local', name: 'Local', areas: ['Ohio'], sellsReeds: false };
const all = [online, both, local];
const ask = (changes) => matchTeachers(all, { meet: 'online', level: 'Beginner', reeds: false, ...changes });
const ids = (matches) => matches.map(m => m.teacher.id);

test('matches on how they meet, where and level', () => {
  assert.deepEqual(ids(ask({}).fits), ['online', 'both']);
  assert.deepEqual(ids(ask({ level: 'Advanced' }).fits), ['online']);
  assert.deepEqual(ids(ask({ meet: 'in person', area: 'Ohio' }).fits), ['both', 'local']);
  assert.deepEqual(ids(ask({ meet: 'either', area: 'Ohio' }).fits), ['both', 'local', 'online']);
});

test('offers online teachers separately when nobody is near', () => {
  const { fits, instead } = ask({ meet: 'in person' });
  assert.deepEqual(fits, []);
  assert.deepEqual(ids(instead), ['online', 'both']);
  assert.equal(instead[0].meet, 'Online');
  assert.deepEqual(ids(ask({ meet: 'either' }).fits), ['online', 'both']);
});

test('suggests nobody rather than someone who does not teach that level', () => {
  assert.deepEqual(matchTeachers([both], { meet: 'online', level: 'Professional', reeds: false }), { fits: [], instead: [] });
});

test('never says a teacher sells reeds unless they do', () => {
  const [sells, unknown] = ask({ reeds: true }).fits;
  assert.ok(sells.why.includes('Sells reeds')); assert.equal(sells.ask, undefined);
  assert.ok(!unknown.why.some(w => /reeds/.test(w))); assert.match(unknown.ask, /Hasn’t said/);
  assert.match(ask({ reeds: true, meet: 'in person', area: 'Ohio' }).fits[1].ask, /Doesn’t sell/);
  assert.ok(ask({}).fits.every(m => !m.ask));
});

test('carries the answers to the request form', () => {
  const more = { level: 'Beginner', often: 'Every week', city: 'Chicago', reeds: true };
  assert.equal(requestLink(ask({}).fits[0], more), '/lessons/online?meet=Online&level=Beginner&often=Every+week&city=Chicago&reeds=yes');
  assert.doesNotMatch(requestLink(ask({ meet: 'either', area: 'Ohio' }).fits[0], more), /meet=/);
});
