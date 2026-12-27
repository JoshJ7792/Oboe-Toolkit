// Checks data/*.json. Runs before every build, or on its own with: npm run check-data
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../data/', import.meta.url), bad = [];
const read = f => JSON.parse(readFileSync(new URL(f, root), 'utf8'));
const need = { 'excerpts.json': ['id', 'composer', 'work', 'instrument'], 'repertoire.json': ['id', 'composer', 'title', 'category', 'period'], 'audition-packets.json': ['id', 'organization', 'kind', 'year'] };
const all = {};
for (const [f, keys] of Object.entries(need)) {
  const rows = all[f] = read(f), ids = new Set();
  rows.forEach((r, i) => {
    for (const k of keys) if (r[k] == null || r[k] === '') bad.push(`${f} #${i} (${r.id}): missing ${k}`);
    if (!/^[a-z0-9-]+$/.test(r.id)) bad.push(`${f} #${i}: bad id ${r.id}`);
    if (ids.has(r.id)) bad.push(`${f}: duplicate id ${r.id}`); ids.add(r.id);
  });
  console.log(f, rows.length, 'records');
}
const x = new Set(all['excerpts.json'].map(e => e.id));
for (const e of all['excerpts.json']) for (const m of e.music || []) if (m.image && !existsSync(new URL('../public/' + m.image, root))) bad.push(`${e.id}: image not found ${m.image}`);
for (const p of all['audition-packets.json']) for (const r of p.repertoire || []) for (const id of [...(r.excerptIds || []), ...(r.relatedIds || [])]) if (!x.has(id)) bad.push(`${p.id}: unknown excerpt ${id}`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
