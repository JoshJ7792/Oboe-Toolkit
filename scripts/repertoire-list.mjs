// Reads a plain list of pieces and compares it with the repertoire already on the site.
// The command line part is in add-repertoire.mjs.

/** What a piece needs before it can go on the site. */
export const REQUIRED = ['composer', 'title', 'category', 'period', 'sources'];
/** Worth finding, but the site simply hides them when they are missing. */
export const WANTED = ['year', 'forces', 'key', 'movements', 'scoreUrl', 'recordings', 'note'];
export const CATEGORIES = ['concerto', 'sonata', 'solo', 'with piano', 'chamber', 'english horn'];
export const PERIODS = ['baroque', 'classical', 'romantic', '20th century', 'contemporary'];

const plain = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/ø/g, 'o');
const norm = s => plain(s).replace(/[^a-z0-9]+/g, ' ').trim();
const main = name => String(name ?? '').replace(/\(.*?\)|,? (arr\.|attributed).*/g, '').trim();
const surname = name => /vaughan williams$/i.test(main(name)) ? 'vaughan williams' : norm(main(name).split(/\s+/).pop());
const given = name => norm(main(name)).split(' ').slice(0, -surname(name).split(' ').length);

/** "J. S. Bach" and "Johann Sebastian Bach" can be the same person; "C. P. E. Bach" can't. */
export function sameComposer(a, b) {
  if (surname(a) !== surname(b)) return false;
  const letters = n => given(n).flatMap(w => /[aeiouy]/.test(w) || w.length === 1 ? [w] : [...w]);
  const x = letters(a), y = letters(b);
  if (!x.length || !y.length) return true;
  const fits = (p, q) => p.startsWith(q) || q.startsWith(p);
  return x.length === y.length ? x.every((w, i) => fits(w, y[i])) : fits(x[0], y[0]);
}

const HEADINGS = [
  ['english horn', /^(english horn|cor anglais)( (works|solos|repertoire|pieces))?$/], ['concerto', /^(oboe )?concert(os?|i|osos?)( .{0,20}orchestra)?$/],
  ['sonata', /^(oboe )?sonatas?( .{0,20}piano)?$/], ['solo', /^(solo oboe|solo|unaccompanied( (oboe|works|solos|pieces))?|oboe alone)$/],
  ['with piano', /^((oboe )?(with|and) piano|(works|pieces|short pieces) with piano)$/], ['chamber', /^chamber( music| works)?$/],
];
const headingFor = line => HEADINGS.find(([, re]) => re.test(norm(line)))?.[0];

function categoryFrom(title) {
  const t = norm(title);
  if (/english horn|cor anglais/.test(t)) return 'english horn';
  if (/unaccompanied|solo oboe|oboe (solo|alone)/.test(t)) return 'solo';
  if (/\b(trio|quartet|quintet|sextet|octet|quartett|quintett)\b/.test(t)) return 'chamber';
  if (/\b(concerto|concertino|konzert)\b/.test(t)) return 'concerto';
  if (/\b(sonata|sonate|sonatina|sonatine)\b/.test(t)) return 'sonata';
}

const WORK = /\d|\b(concert\w*|konzert\w*|sonat\w*|suite|fantas\w*|trio|quartet|quintet|romances?|pieces?|studies|études?|variations?|op|k|bwv|in|for|from|after|the|de|et|and)\b/i;
const flip = name => { const m = /^([^,]+),\s*([^,]+)$/.exec(name); return m ? `${m[2]} ${m[1]}` : name; };

/** Splits "Composer: Title" and its common variants. */
function split(line, known) {
  const m = /^(.*?)\s*(?:\t+|\s\|\s|:\s|\s[-–—]\s)\s*(.+)$/.exec(line);
  if (m) return [flip(m[1].trim()), m[2].trim()];
  const parts = line.split(/,\s*/);
  if (parts.length < 2) return null;
  // "Mozart, Wolfgang Amadeus, Concerto in C" against "Mozart, Concerto in C, K. 314"
  if (parts.length > 2 && !WORK.test(parts[1])) {
    const name = `${parts[1]} ${parts[0]}`;
    const initials = /^(\p{Lu}\.?\s*)+$/u.test(parts[1]);
    if (initials || known.some(c => sameComposer(c, name) && given(c).length)) return [name, parts.slice(2).join(', ')];
  }
  return [parts[0], parts.slice(1).join(', ')];
}

/** Turns the text of a list into { composer, title, year, category } rows, and the lines it could not read. */
export function readList(text, pieces = []) {
  const known = [...new Set(pieces.map(p => p.composer))], rows = [], unread = [];
  const isKnown = s => known.some(c => sameComposer(c, flip(s)));
  let category, composer;
  text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((raw, i) => {
    const bullet = /^\s+\S|^\s*([•*–—-]|\d+[.)])\s/.test(raw);
    const line = raw.trim().replace(/^([•*–—-]|\d+[.)])\s+/, '').trim();
    if (!line || /^composer\s*[\t,|:-]\s*(title|work|piece)/i.test(line)) return;
    const heading = headingFor(line.replace(/^#+\s*/, '').replace(/:$/, ''));
    if (heading) { category = heading; composer = undefined; return; }
    const alone = line.replace(/^#+\s*/, '').replace(/:$/, '');
    if (!bullet && (line.endsWith(':') || line.startsWith('#') || isKnown(alone))) { composer = flip(alone); return; }
    let pair = split(line, known);
    if (composer && (bullet || !pair) && !(pair && isKnown(pair[0]))) pair = [composer, line];
    else if (pair && !bullet) composer = undefined;
    if (!pair || !pair[0] || !pair[1]) { unread.push({ line: i + 1, text: line }); return; }
    let [who, title] = pair, year;
    title = title.replace(/\s*[([](\d{4})[)\]]\s*$/, (_, y) => { year = Number(y); return ''; }).replace(/\t+/g, ', ').trim();
    const found = known.filter(c => sameComposer(c, who));
    rows.push({ line: i + 1, composer: found.length === 1 ? found[0] : who, title, year, category, ...(found.length > 1 ? { which: found } : {}) });
  });
  return { rows, unread };
}

/** "Op. 7 No. 6" as "op7 no6", or "" without a catalogue number. */
function catalogue(title) {
  const t = norm(title);
  let m = /\btwv (\d+ [a-z]*\d+)/.exec(t);
  if (m) return `twv${m[1].replace(' ', ':')}`;
  m = /\b(op|opus|bwv|woo|rv|hwv|kv|k|d|h|fp|wq)\s?(\d+[a-z]?)\b/.exec(t);
  if (!m) return '';
  const kind = { opus: 'op', kv: 'k' }[m[1]] ?? m[1], no = kind === 'op' ? /\b(?:no|nr) (\d+)/.exec(t.slice(m.index))?.[1] : undefined;
  return `${kind}${m[2]}${no ? ` no${no}` : ''}`;
}
const keyOf = title => { const m = /\b(?:in )?([A-H])([- ]?(flat|sharp))?[- ](major|minor)\b/i.exec(title); return m ? `${m[1].toUpperCase()}${m[3] ? `-${m[3].toLowerCase()}` : ''} ${m[4].toLowerCase()}` : undefined; };
const FILLER = new Set('oboe english horn cor anglais for and the a in of with piano orchestra strings string solo major minor flat sharp op no k bwv from by unaccompanied c d e f g b'.split(' '));
const words = title => norm(title.replace(/\(.*?\)/g, '')).split(' ').map(w => ({ sonate: 'sonata', concert: 'concerto', konzert: 'concerto', fantasie: 'fantasia', fantasy: 'fantasia' })[w] ?? w.replace(/(?<=\w{3}[^s])s$/, '')).filter(w => !FILLER.has(w) && !/^\d+$/.test(w));

/** "same", "maybe" or "" for two pieces. "maybe" means a person has to look. */
export function compare(a, b) {
  if (!sameComposer(a.composer, b.composer)) return '';
  if (norm(a.title) === norm(b.title)) return 'same';
  const x = catalogue(a.title), y = catalogue(b.title);
  if (x && y) {
    if (x === y) return 'same';
    // Bach's reconstructed works are "BWV 1055R", often written without the R.
    if (x.replace(/r$/, '') === y.replace(/r$/, '')) return 'same';
    // One of them may leave out "No. 6".
    if (x.split(' ')[0] === y.split(' ')[0] && (!x.includes(' no') || !y.includes(' no'))) return 'maybe';
    return x.replace(/\d.*/, '') === y.replace(/\d.*/, '') ? '' : similar(a, b);
  }
  return similar(a, b);
}
function similar(a, b) {
  const j = keyOf(a.title) ?? a.key, k = keyOf(b.title) ?? b.key;
  if (j && k && j !== k) return '';
  const x = words(a.title), y = words(b.title);
  const [few, many] = x.length < y.length ? [x, y] : [y, x];
  return few.length ? (few.every(w => many.includes(w)) ? 'maybe' : '') : 'maybe';
}

function idFor(composer, title, taken) {
  const base = `${surname(composer)} ${norm(title.replace(/\(.*?\)/g, ''))}`.split(' ').filter(w => !['in', 'for', 'and', 'the', 'major', 'of'].includes(w)).slice(0, 7).join('-');
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

/** What still stops a draft from going on the site. */
export function blockers(draft) {
  const missing = REQUIRED.filter(k => !draft[k] || (Array.isArray(draft[k]) && !draft[k].length));
  const out = missing.map(k => `needs ${k}`);
  if (draft.category && !CATEGORIES.includes(draft.category)) out.push(`category must be one of: ${CATEGORIES.join(', ')}`);
  if (draft.period && !PERIODS.includes(draft.period)) out.push(`period must be one of: ${PERIODS.join(', ')}`);
  if (draft.sources?.some?.(s => !s.title || !/^https?:\/\//.test(s.url ?? ''))) out.push('every source needs a title and a web address');
  if (draft.maybeSameAs?.length) out.push(`may be the same as ${draft.maybeSameAs.join(', ')}`);
  if (draft.whichComposer?.length) out.push(`which composer: ${draft.whichComposer.join(' or ')}`);
  return out;
}

/** Sorts the rows of a list into new drafts and pieces that are already there. */
export function sortRows(rows, pieces, drafts = []) {
  const taken = new Set([...pieces, ...drafts].map(p => p.id)), fresh = [], already = [];
  for (const row of rows) {
    const others = [...pieces, ...drafts, ...fresh];
    const same = others.find(p => compare(row, p) === 'same');
    if (same) { already.push({ ...row, id: same.id }); continue; }
    const maybe = others.filter(p => compare(row, p) === 'maybe').map(p => p.id);
    // Dates and period come from the composer's other pieces, when those agree.
    const theirs = pieces.filter(p => p.composer === row.composer);
    const agreed = k => { const all = [...new Set(theirs.map(p => p[k]))]; return all.length === 1 ? all[0] : undefined; };
    fresh.push(JSON.parse(JSON.stringify({
      id: idFor(row.composer, row.title, taken), composer: row.composer, dates: agreed('dates'), title: row.title, year: row.year,
      category: row.category ?? categoryFrom(row.title), period: agreed('period'), key: keyOf(row.title), sources: [],
      maybeSameAs: maybe.length ? maybe : undefined, whichComposer: row.which,
    })));
  }
  return { fresh, already };
}
