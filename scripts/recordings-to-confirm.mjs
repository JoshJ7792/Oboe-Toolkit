const youtubeId = url => /^https?:\/\/(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be)\/.*?(?:[?&]v=|(?<=youtu\.be\/))([\w-]{11})(?![\w-])/.exec(url || '')?.[1];
const spotifyId = url => /^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?track\/(\w+)/.exec(url || '')?.[1];

// Estimates first, the latest in the recording before the others, because those drift the most.
const ORDER = ['estimated', undefined, 'published'];

/**
 * One row for each recording the site plays whose start nobody has confirmed. The site plays the video when there is one,
 * so a Spotify track only counts without it. Solos that open the recording need no check, and only concertos come from the repertoire.
 */
export function recordingsToConfirm(excerpts, repertoire) {
  const rows = [], seen = new Set();
  const add = (piece, detail) => {
    for (const r of piece.recordings || []) {
      const video = youtubeId(r.url), site = video ? 'youtube' : 'spotify', id = video || spotifyId(r.spotifyUrl) || spotifyId(r.url);
      const key = `${piece.id} ${site} ${id}`, guess = r[`${site}Start`], status = r[`${site}StartStatus`];
      if (r.linkOnly || !id || seen.has(key) || status === 'confirmed' || (guess === 0 && !status)) continue;
      seen.add(key);
      rows.push({
        key, piece: piece.id, site, id, title: `${piece.composer}, ${piece.work || piece.title}`, detail,
        performers: [r.performers, r.year].filter(Boolean).join(', '), guess, status, from: r[`${site}StartFrom`],
      });
    }
  };
  for (const e of excerpts) add(e, [e.movement, e.name, e.location].filter(Boolean).join(', '));
  for (const p of repertoire) if (p.category === 'concerto') add(p, 'First oboe entrance');
  return rows.sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || (b.guess ?? 0) - (a.guess ?? 0));
}
