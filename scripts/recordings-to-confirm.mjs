const youtubeId = url => /^https?:\/\/(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be)\/.*?(?:[?&]v=|(?<=youtu\.be\/))([\w-]{11})(?![\w-])/.exec(url || '')?.[1];
const spotifyId = url => /^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?track\/(\w+)/.exec(url || '')?.[1];

/** One row for each YouTube video and Spotify track whose start nobody has confirmed. Only concertos come from the repertoire. */
export function recordingsToConfirm(excerpts, repertoire) {
  const rows = [], seen = new Set();
  const add = (piece, detail) => {
    for (const r of piece.recordings || []) for (const [site, id] of [['youtube', youtubeId(r.url)], ['spotify', spotifyId(r.spotifyUrl) || spotifyId(r.url)]]) {
      const key = `${piece.id} ${site} ${id}`;
      if (!id || seen.has(key) || r[`${site}StartStatus`] === 'confirmed') continue;
      seen.add(key);
      rows.push({
        key, piece: piece.id, site, id, title: `${piece.composer}, ${piece.work || piece.title}`, detail,
        performers: [r.performers, r.year].filter(Boolean).join(', '), guess: r[`${site}Start`], from: r[`${site}StartFrom`],
      });
    }
  };
  for (const e of excerpts) add(e, [e.movement, e.name, e.location].filter(Boolean).join(', '));
  for (const p of repertoire) if (p.category === 'concerto') add(p, 'First oboe entrance');
  return rows;
}
