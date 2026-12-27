// Adds pieces to the repertoire from a plain list. The README explains the steps.
//   npm run add-repertoire -- list.txt            shows what is new, what is already there and what is unclear
//   npm run add-repertoire -- list.txt --save     also saves the new pieces as drafts, which the site doesn't show
//   npm run add-repertoire -- --publish           moves the drafts that have everything they need onto the site
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blockers, readList, sortRows, WANTED } from './repertoire-list.mjs';

const args = process.argv.slice(2), list = args.find(a => !a.startsWith('--')), has = f => args.includes(f);
const data = join(dirname(fileURLToPath(import.meta.url)), '../data'), site = join(data, 'repertoire.json'), waiting = join(data, 'repertoire-drafts.json');
const read = f => existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : [];
const save = (f, rows) => writeFileSync(f, JSON.stringify(rows, null, 1) + '\n');
const name = p => `${p.composer}: ${p.title}`;
const show = (title, lines) => lines.length && console.log(`\n${title} (${lines.length})\n${lines.map(l => `  ${l}`).join('\n')}`);
const pieces = read(site), drafts = read(waiting);

if (has('--publish')) {
  const ready = drafts.filter(d => !blockers(d).length), rest = drafts.filter(d => blockers(d).length);
  const ids = new Set(pieces.map(p => p.id)), clash = ready.filter(d => ids.has(d.id));
  if (clash.length) { console.error(`Already on the site, so nothing was moved: ${clash.map(d => d.id).join(', ')}`); process.exit(1); }
  if (ready.length) { save(site, [...pieces, ...ready.map(({ maybeSameAs, whichComposer, ...p }) => p)]); save(waiting, rest); }
  show('Now on the site', ready.map(d => `${name(d)}${WANTED.some(k => !d[k]) ? ` (still without ${WANTED.filter(k => !d[k]).join(', ')})` : ''}`));
  show('Still waiting', rest.map(d => `${name(d)}: ${blockers(d).join('; ')}`));
  if (!drafts.length) console.log('There are no drafts.');
} else if (list) {
  const { rows, unread } = readList(readFileSync(list, 'utf8'), pieces), { fresh, already } = sortRows(rows, pieces, drafts);
  const doubtful = fresh.filter(d => d.maybeSameAs);
  show('New', fresh.filter(d => !d.maybeSameAs).map(d => `${name(d)}: ${blockers(d).join('; ') || 'ready'}`));
  show('May already be there, please check', doubtful.map(d => `${name(d)}: ${blockers(d).join('; ')}`));
  show('Already there', already.map(r => `${name(r)} (${r.id})`));
  show('Could not read', unread.map(u => `line ${u.line}: ${u.text}`));
  if (has('--save') && fresh.length) { save(waiting, [...drafts, ...fresh]); console.log(`\nSaved ${fresh.length} drafts in data/repertoire-drafts.json. The site doesn't show them yet.`); }
  else if (fresh.length) console.log('\nNothing was saved. Add --save to keep the new pieces as drafts.');
} else {
  console.log('Usage: npm run add-repertoire -- <list.txt> [--save]\n       npm run add-repertoire -- --publish');
  process.exit(1);
}
