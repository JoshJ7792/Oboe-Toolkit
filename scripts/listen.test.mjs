import assert from 'node:assert/strict';
import test from 'node:test';
import { playerFor, withLeadIn } from '../lib/listen.ts';

const performers = 'P', url = 'https://www.youtube.com/watch?v=abcdefghijk', spotifyUrl = 'https://open.spotify.com/track/xyz1';

test('plays YouTube videos, from the solo when its time is known', () => {
  assert.deepEqual(playerFor({ performers, url, spotifyUrl, youtubeStart: 74 }), { id: 'abcdefghijk', start: { at: 74, estimated: false } });
  assert.equal(playerFor({ performers, url })?.start.at, undefined);
});

test('leaves Spotify, and videos that only play on YouTube, as links', () => {
  assert.equal(playerFor({ performers, spotifyUrl }), null);
  assert.equal(playerFor({ performers, url, linkOnly: true }), null);
});

test('starts a recording a little before the solo, but never before the video', () => {
  const from = (r) => playerFor(withLeadIn({ performers, url, ...r }, 12)).start.at;
  assert.equal(from({ youtubeStart: 28 }), 16);
  assert.equal(from({ start: '0:05' }), 0);
  assert.equal(from({}), undefined);
});
