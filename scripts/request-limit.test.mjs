import assert from 'node:assert/strict';
import test from 'node:test';
import { countRequest, PER_TEACHER, PER_VISITOR, visitorOf } from '../lib/request-limit.ts';

const HOUR = 3600e3;

test('stops one visitor after a few requests, and lets them back in an hour later', () => {
  for (let i = 0; i < PER_VISITOR; i++) assert.ok(countRequest('1.1.1.1', 'a', i));
  assert.equal(countRequest('1.1.1.1', 'b', 10), undefined);
  assert.ok(countRequest('2.2.2.2', 'a', 10));
  assert.ok(countRequest('1.1.1.1', 'a', HOUR));
});

test('stops a flood to one teacher from many places', () => {
  const start = 10 * HOUR;
  for (let i = 0; i < PER_TEACHER; i++) assert.ok(countRequest(`v${i}`, 'c', start));
  assert.equal(countRequest('someone else', 'c', start), undefined);
  assert.ok(countRequest('someone else', 'd', start));
});

test('a request that was not sent does not count', () => {
  const at = 20 * HOUR;
  for (let i = 0; i < PER_VISITOR * 2; i++) countRequest('3.3.3.3', 'e', at + i)();
  assert.ok(countRequest('3.3.3.3', 'e', at + 50));
});

test('tells visitors apart by address, with an IPv6 block as one', () => {
  const from = h => visitorOf(new Headers(h));
  assert.equal(from({ 'x-forwarded-for': '5.5.5.5, 10.0.0.1' }), '5.5.5.5');
  assert.equal(from({ 'x-real-ip': '6.6.6.6', 'x-forwarded-for': '5.5.5.5' }), '6.6.6.6');
  assert.equal(from({ 'x-real-ip': '2001:db8:1:2:3:4:5:6' }), from({ 'x-real-ip': '2001:db8:1:2:9:9:9:9' }));
  assert.equal(from({}), 'unknown');
});
