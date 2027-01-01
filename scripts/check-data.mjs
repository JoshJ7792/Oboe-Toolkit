// Checks data/*.json. Runs before every build, or on its own with: npm run check-data
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { PERIODS } from './repertoire-list.mjs';
const root = new URL('../data/', import.meta.url), bad = [];
const read = f => JSON.parse(readFileSync(new URL(f, root), 'utf8'));
const need = { 'excerpts.json': ['id', 'composer', 'work', 'instrument'], 'repertoire.json': ['id', 'composer', 'title', 'category', 'period'], 'audition-packets.json': ['id', 'organization', 'kind', 'year'], 'teachers.json': ['id', 'name'], 'festivals.json': ['id', 'name', 'place', 'entry', 'cost', 'pageUrl', 'checked'] };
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
// Spotify gives most visitors short clips, so a piece without a video can't be heard here.
const silent = [...all['excerpts.json'], ...all['repertoire.json']].filter(e => !e.recordings?.some(r => !r.linkOnly && /youtu\.?be/.test(r.url || '')));
if (silent.length) console.log(`No YouTube recording that plays here: ${silent.map(e => e.id).join(', ')}`);
// Exercises and advice always name a person and link to where they said it.
for (const e of all['excerpts.json']) for (const field of ['strategies', 'pitfalls']) {
  const seen = new Set(), people = [];
  for (const a of e[field] || []) {
    const at = `${e.id}: ${field} "${a.point?.slice(0, 40)}"`;
    for (const k of ['point', 'who', 'sourceTitle']) if (!a[k]) bad.push(`${at}: missing ${k}`);
    if (!/^https:\/\//.test(a.url || '')) bad.push(`${at}: url must start with https`);
    const [min, sec] = (a.time || '').split(':').map(Number);
    if (a.time && !(/^\d+:[0-5]\d$/.test(a.time) && a.url?.endsWith(`&t=${min * 60 + sec}s`))) bad.push(`${at}: the link does not start at ${a.time}`);
    if (seen.has(a.point)) bad.push(`${at}: listed twice`); seen.add(a.point);
    const person = `${a.who}, ${a.sourceTitle}`;
    if (people.at(-1) !== person) { if (field === 'pitfalls' && people.includes(person)) bad.push(`${at}: keep the points from ${a.who} together`); people.push(person); }
  }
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
// Where the player's own line is on each full score. A page without marks still shows, so that only gets a note.
const staves = read('oboe-staves.json'), scorePages = new Set(all['excerpts.json'].flatMap(e => e.music || []).filter(m => m.image && m.kind === 'score').map(m => m.image.replace('sheet/', '')));
for (const [image, lines] of Object.entries(staves)) {
  if (!scorePages.has(image)) console.log(`oboe-staves.json: ${image} is not a full score page of any excerpt yet`);
  if (!lines.length || !lines.every(l => l.length === 5 && l.every(n => n >= 0 && n <= 1000) && l[0] < l[1] && Math.max(l[2], l[3]) + l[4] <= 1000)) bad.push(`oboe-staves.json: ${image} has a line outside the page`);
}
const unmarked = [...scorePages].filter(image => !staves[image]);
if (unmarked.length) console.log(`No highlighted line yet: ${unmarked.join(', ')}`);
// The bar that follows a recording: both the page and the recording must only move forward, and every sound file must be here.
const follow = read('follow.json'), sounds = new Set();
const stretch = (at, { from, bars, end }) => {
  const all = [...bars.flat(), end];
  if (!Number.isInteger(from) || !bars.length || bars.some(b => !b.length)) bad.push(`${at}: needs a first bar and a number for every bar`);
  if (all.some((n, i) => !(n >= 0) || (i && n <= all[i - 1]))) bad.push(`${at}: goes backward or stands still`);
};
for (const [image, lines] of Object.entries(follow.lines)) {
  if (!cleared.has(`sheet/${image}`)) bad.push(`follow.json: unknown page ${image}`);
  for (const l of lines) {
    stretch(`follow.json ${image} bar ${l.from}`, l);
    if (l.end > 1000 || !(l.top >= 0 && l.top < l.bottom && l.bottom <= 1000)) bad.push(`follow.json ${image} bar ${l.from}: outside the page`);
  }
}
for (const [id, { recordings = [], timings = {} }] of Object.entries(follow.excerpts)) {
  if (!x.has(id)) bad.push(`follow.json: unknown excerpt ${id}`);
  for (const r of recordings) {
    sounds.add(r.audio);
    if (!existsSync(new URL(`../public${r.audio}`, root))) bad.push(`follow.json ${id}: no sound file ${r.audio}`);
    if (!r.performers || !r.url || !timings[r.audio]) bad.push(`follow.json ${id}: ${r.audio} needs performers, a source and bar times`);
  }
  for (const [source, timing] of Object.entries(timings)) timing.forEach(s => stretch(`follow.json ${id} ${source}`, s));
}
// The repository is public, so only recordings that are free of copyright may sit in public/follow.
for (const f of readdirSync(new URL('../public/follow/', import.meta.url))) if (!sounds.has(`/follow/${f}`)) bad.push(`public/follow/${f}: no entry in follow.json`);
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
// Festivals: links to audition records and teachers resolve, and every date is a real day in the festival's year.
const people = read('festival-teachers.json'), person = new Set(people.map(p => p.id)), records = new Set(all['audition-packets.json'].map(a => a.id)), taught = new Set();
const day = d => /^\d{4}-\d\d-\d\d$/.test(d) && new Date(`${d}T00:00Z`).toISOString().startsWith(d);
for (const p of people) if (!p.name) bad.push(`festival-teachers.json ${p.id}: missing name`);
if (person.size !== people.length) bad.push('festival-teachers.json: duplicate id');
for (const f of all['festivals.json']) {
  if (!/-20\d\d$/.test(f.id)) bad.push(`${f.id}: a festival's id ends with its year`);
  if (!['open', 'application', 'audition'].includes(f.entry)) bad.push(`${f.id}: unknown entry ${f.entry}`);
  for (const d of [f.start, f.end, f.checked, ...(f.dates || []).map(d => d.date)]) if (d && !day(d)) bad.push(`${f.id}: not a date: ${d}`);
  if (f.start && f.end && f.end < f.start) bad.push(`${f.id}: ends before it starts`);
  if (!(f.start && f.end) && !f.datesNote && !f.missing) bad.push(`${f.id}: needs dates, datesNote or missing`);
  if (f.entry === 'audition' && !f.auditionIds?.length && !f.apply) bad.push(`${f.id}: needs auditionIds or apply`);
  for (const k of ['pageUrl', 'costUrl', 'teachersUrl']) if (f[k] && !/^https:\/\//.test(f[k])) bad.push(`${f.id}: ${k} must start with https`);
  for (const id of f.auditionIds || []) if (!records.has(id)) bad.push(`${f.id}: unknown audition ${id}`);
  for (const t of f.teachers || []) { taught.add(t.id); if (!person.has(t.id)) bad.push(`${f.id}: unknown teacher ${t.id}`); }
}
for (const id of person) if (!taught.has(id)) bad.push(`festival-teachers.json ${id}: teaches at no festival`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
