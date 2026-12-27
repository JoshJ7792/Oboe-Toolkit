import assert from 'node:assert/strict';
import test from 'node:test';
import { recordingsToConfirm } from './recordings-to-confirm.mjs';

test('lists each recording that needs a check once, estimates first', () => {
  const video = 'https://www.youtube.com/watch?v=abcdefghijk', track = 'https://open.spotify.com/track/xyz1';
  const excerpts = [{ id: 'a', composer: 'A', work: 'B', recordings: [
    { performers: 'P', url: video, spotifyUrl: track, youtubeStart: 74, youtubeStartStatus: 'estimated', spotifyStart: 0, spotifyStartStatus: 'confirmed' },
    { performers: 'P', url: video }, { performers: 'O', url: 'https://youtu.be/opensthesol', youtubeStart: 0 },
    { performers: 'L', url: 'https://youtu.be/latestimate', youtubeStart: 300, youtubeStartStatus: 'estimated' }, { performers: 'Q', url: 'https://youtu.be/12345678901?t=3' },
  ] }];
  const repertoire = [{ id: 'c', composer: 'C', title: 'D', category: 'concerto', recordings: [{ performers: 'R', url: track }] }, { id: 's', composer: 'C', title: 'E', category: 'sonata', recordings: [{ performers: 'R', url: track }] }];
  const rows = recordingsToConfirm(excerpts, repertoire);
  assert.deepEqual(rows.map(r => [r.key, r.guess]), [['a youtube latestimate', 300], ['a youtube abcdefghijk', 74], ['a youtube 12345678901', undefined], ['c spotify xyz1', undefined]]);
});
