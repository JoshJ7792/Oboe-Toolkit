// Checks data/*.json. Runs before every build, or on its own with: npm run check-data
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { PERIODS } from './repertoire-list.mjs';
const root = new URL('../data/', import.meta.url), bad = [];
const read = f => JSON.parse(readFileSync(new URL(f, root), 'utf8'));
const need = { 'excerpts.json': ['id', 'composer', 'work', 'instrument'], 'repertoire.json': ['id', 'composer', 'title', 'category', 'period'], 'audition-packets.json': ['id', 'organization', 'kind', 'year'], 'teachers.json': ['id', 'name'] };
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
// A piece with an unknown era would be left out when the list is sorted by era.
for (const p of all['repertoire.json']) if (p.period && !PERIODS.includes(p.period)) bad.push(`${p.id}: unknown period ${p.period}`);
// Start times are whole seconds, and an estimate has to say so, because the site shows it.
for (const f of ['excerpts.json', 'repertoire.json']) for (const e of all[f]) for (const r of e.recordings || []) for (const site of ['youtube', 'spotify']) {
  const at = r[`${site}Start`], status = r[`${site}StartStatus`];
  if (at !== undefined && !(Number.isInteger(at) && at >= 0)) bad.push(`${e.id}: ${site}Start must be whole seconds: ${at}`);
  if (status !== undefined && (at === undefined || !['confirmed', 'published', 'estimated'].includes(status))) bad.push(`${e.id}: ${site}StartStatus "${status}" is unknown or has no time`);
}
const withMusic = [...all['excerpts.json'], ...all['repertoire.json']];
const x = new Set(all['excerpts.json'].map(e => e.id));
for (const e of withMusic) for (const m of e.music || []) if (m.image && !existsSync(new URL('../public/' + m.image, root))) bad.push(`${e.id}: image not found ${m.image}`);
// The repository is public: every image needs confirmed rights, and nothing else may sit in public/sheet.
const cleared = new Set();
for (const e of withMusic) for (const m of e.music || []) if (m.image) {
  if (!/^sheet\/[\w.-]+$/.test(m.image)) bad.push(`${e.id}: image must be directly in sheet/: ${m.image}`);
  if (m.imageCleared === true && m.rights) cleared.add(m.image); else bad.push(`${e.id}: rights not confirmed for ${m.image}`);
}
const sheet = new URL('../public/sheet/', import.meta.url);
if (existsSync(sheet)) for (const f of readdirSync(sheet)) if (!cleared.has(`sheet/${f}`)) bad.push(`public/sheet/${f}: no entry with confirmed rights`);
// The score library: every file belongs to works on this site, and a modern edition names the license its editor chose.
const works = new Map([...all['excerpts.json'].map(e => [e.id, `${e.composer}: ${e.work}`]), ...all['repertoire.json'].map(p => [p.id, `${p.composer}: ${p.title}`])]), scores = read('scores.json'), files = new Set();
console.log('scores.json', scores.length, 'records');
for (const s of scores) {
  const at = `scores.json ${s.file}`;
  for (const k of ['imslp', 'file', 'label', 'edition', 'url', 'pages', 'bytes']) if (!s[k]) bad.push(`${at}: missing ${k}`);
  if (!/^[a-z0-9-]+\.pdf$/.test(s.file)) bad.push(`${at}: bad file name`);
  if (files.has(s.file)) bad.push(`${at}: used twice`); files.add(s.file);
  if (!['part', 'score'].includes(s.kind)) bad.push(`${at}: unknown kind ${s.kind}`);
  const names = new Set((s.for || []).map(id => works.get(id)));
  if (names.size !== 1 || names.has(undefined)) bad.push(`${at}: "for" must name excerpts or pieces of one work`);
  if (/^modern edition/.test(s.edition) && !/^https:\/\/creativecommons\.org\/(licenses\/by(-sa)?|publicdomain\/zero)\/\d\.\d\/$/.test(s.license || '')) bad.push(`${at}: a modern edition needs a license that allows this site to host it`);
}
for (const p of all['audition-packets.json']) for (const r of p.repertoire || []) for (const id of [...(r.excerptIds || []), ...(r.relatedIds || [])]) if (!x.has(id)) bad.push(`${p.id}: unknown excerpt ${id}`);
// A teacher's page goes public only when it is complete. Contact details never belong in this public repository.
for (const t of all['teachers.json']) {
  if (!t.draft) for (const k of ['headline', 'about', 'photo', 'photoAlt', 'levels', 'availability', 'price']) if (!t[k]?.length) bad.push(`${t.id}: needs ${k} before it can stop being a draft`);
  if (!t.online && !t.areas?.length) bad.push(`${t.id}: needs online or areas`);
  if (t.photo && !existsSync(new URL('../public/' + t.photo, root))) bad.push(`${t.id}: photo not found ${t.photo}`);
  if (/[^\s@"]+@[^\s@"]+\.\w|\+?\d[\d\s().-]{8,}\d/.test(JSON.stringify({ ...t, clipUrl: undefined }))) bad.push(`${t.id}: looks like it has an email address or phone number, which must stay out of the repository`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
