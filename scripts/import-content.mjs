// Copies gathered content into data/: node scripts/import-content.mjs <content folder>
// Drops working notes about sharing, and links audition repertoire to excerpts where the match is certain.
import { readFileSync, writeFileSync, existsSync, cpSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const from = process.argv[2], to = join(dirname(fileURLToPath(import.meta.url)), '../data');
const read = p => JSON.parse(readFileSync(p, 'utf8')), save = (f, d) => writeFileSync(join(to, f), JSON.stringify(d, null, 1) + '\n');
// This repository is public, so a sheet music image comes in only once its edition and rights are confirmed.
const publicOnly = e => ({ ...e, music: (e.music || []).filter(m => !m.image || m.imageCleared === true), unverified: (e.unverified || []).filter(u => !/cropped image/.test(u)) });
const images = join(to, '../public/sheet');
function measure(rows) {
  // A PNG's size lets the page keep room for it before it loads.
  for (const m of rows.flatMap(e => e.music ?? [])) if (/\.png$/.test(m.image || '')) {
    const png = readFileSync(join(from, m.image));
    Object.assign(m, { imageWidth: png.readUInt32BE(16), imageHeight: png.readUInt32BE(20) });
  }
  return rows;
}
if (existsSync(join(from, 'excerpts.json'))) save('excerpts.json', measure(read(join(from, 'excerpts.json')).map(publicOnly)));
if (existsSync(join(from, 'repertoire.json'))) {
  // Pieces added here with add-repertoire.mjs may not be in the content folder, so they stay.
  const rows = measure(read(join(from, 'repertoire.json')).map(p => (p.music ? publicOnly(p) : p))), ids = new Set(rows.map(p => p.id)), kept = read(join(to, 'repertoire.json')).filter(p => !ids.has(p.id));
  if (kept.length) console.log(`Kept ${kept.length} pieces that are only in this repository: ${kept.map(p => p.id).join(', ')}`);
  save('repertoire.json', [...rows, ...kept]);
}
// public/sheet holds exactly the images that the data uses.
const used = new Set(['excerpts.json', 'repertoire.json'].flatMap(f => read(join(to, f))).flatMap(e => e.music ?? []).flatMap(m => m.image ?? []));
if (existsSync(images)) for (const f of readdirSync(images)) if (!used.has(`sheet/${f}`)) rmSync(join(images, f));
for (const image of used) if (existsSync(join(from, image))) cpSync(join(from, image), join(images, basename(image)));
if (existsSync(join(from, 'score-library.json'))) {
  // Only files that arrived, were opened and may be hosted. The PDFs themselves never come into this repository.
  const files = read(join(from, 'score-library.json')).filter(s => s.received && ['host', 'host-with-credit'].includes(s.hosting));
  save('scores.json', files.map(s => ({ imslp: String(s.imslp), file: s.file, kind: s.kind, label: s.label, for: s.workId, edition: s.edition, license: s.licenseUrl, url: s.page, pages: s.pages, bytes: s.bytes })));
}
for (const f of ['festivals.json', 'festival-teachers.json']) if (existsSync(join(from, f))) save(f, read(join(from, f)));
if (existsSync(join(from, 'SCHEMA.md'))) cpSync(join(from, 'SCHEMA.md'), join(to, 'SCHEMA.md'));
if (existsSync(join(from, 'audition-packets.json'))) {
  const norm = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const surname = s => norm(s).split(' ').pop();
  // Compare works by catalogue number when both have one, otherwise by title without nicknames or "Overture to".
  const cat = s => (norm(s).match(/\b(op|bwv|d|k|kv|hob) (\d+)/) || []).slice(1).join(' ');
  const bare = s => norm(String(s || '').replace(/\(.*?\)/g, '').replace(/, M\. ?\d+\w?/, '')).replace(/^overture to | (suite|overture)$/g, '');
  const same = (a, b) => cat(a) && cat(b) ? cat(a) === cat(b) : bare(a) === bare(b);
  const ranges = s => [...String(s || '').matchAll(/(\d+)-(\d+)/g)].map(m => [+m[1], +m[2]]);
  const overlap = (a, b) => a.some(x => b.some(y => x[0] <= y[1] && y[0] <= x[1]));
  const words = s => norm(s).split(' ').filter(w => w.length > 5 && !['andante', 'allegro', 'adagio', 'opening', 'rehearsal'].includes(w));
  const roman = s => (String(s || '').match(/\b(IX|IV|V?I{1,3}|V)\b/g) || []);
  const excerpts = read(join(to, 'excerpts.json')).filter(e => !e.sample), pieces = read(join(to, 'repertoire.json')).filter(e => !e.sample), log = [];
  const packets = read(join(from, 'audition-packets.json')).map(({ rights, hosting, localFile, notes = '', ...p }) => {
    const i = notes.search(/\bSharing:/), cut = i < 0 ? '' : notes.slice(i);
    p.notes = ((i < 0 ? notes : notes.slice(0, i)).trim() + (/packet itself was not opened/.test(cut) ? ' The packet itself has not been checked.' : '')).trim() || undefined;
    p.repertoire = (p.repertoire || []).map(r => {
      if (!r.composer) return r;
      if (r.type === 'solo') {
        const m = pieces.filter(e => surname(e.composer) === surname(r.composer) && same(e.title, r.work));
        return m.length === 1 ? { ...r, repertoireId: m[0].id } : r;
      }
      let hits = excerpts.filter(e => surname(e.composer) === surname(r.composer) && same(e.work, r.work));
      const mv = roman(r.detail), bars = /mm\. ?\d/.test(r.detail || '') ? ranges(r.detail) : [];
      if (mv.length) hits = hits.filter(e => { const m = roman(e.movement); return !m.length || mv.includes(m[0]); });
      const named = hits.filter(e => words(`${e.movement || ''} ${e.name || ''}`).some(w => norm(r.detail).includes(w)));
      if (named.length) hits = named;
      let sure = hits.length === 1 || mv.length > 1 || named.length ? hits : [];
      if (bars.length && mv.length < 2) {
        const known = hits.filter(e => /mm\./.test(e.location || ''));
        if (known.length) sure = known.filter(e => overlap(bars, ranges(e.location)));
      }
      const maybe = hits.filter(e => !sure.includes(e));
      log.push(`${r.work} (${r.detail || ''}) -> ${sure.map(e => e.id).join(', ') || '-'}${!sure.length && maybe.length ? ' ? ' + maybe.map(e => e.id).join(', ') : ''}`);
      return { ...r, ...(sure.length ? { excerptIds: sure.map(e => e.id) } : maybe.length ? { relatedIds: maybe.map(e => e.id) } : {}) };
    });
    return p;
  });
  save('audition-packets.json', packets);
  console.log(log.join('\n'));
}
