{
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const url = u => /^https?:\/\//i.test(u || '') ? esc(u) : '';
const fold = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const list = v => Array.isArray(v) ? v : v ? [v] : [];
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const last = n => { const s = String(n || '').replace(/\(.*?\)|, arr.*/g, '').trim(); return /Vaughan Williams$/.test(s) ? 'Vaughan Williams' : s.split(' ').pop(); };
const ext = (u, label) => url(u) ? `<a href="${url(u)}" target="_blank" rel="noopener">${esc(label)}</a>` : '';
const main = $('#main');
const db = { excerpts: [], repertoire: [], packets: [] };
const FREQ = { core: 'Core', common: 'Common', occasional: 'Occasional' };
const RANK = { core: 0, common: 1, occasional: 2 };
const CATS = ['concerto', 'sonata', 'solo', 'with piano', 'chamber', 'english horn'];
const CATNAME = { concerto: 'Concertos', sonata: 'Sonatas', solo: 'Solo oboe', 'with piano': 'With piano', chamber: 'Chamber music', 'english horn': 'English horn' };
const filters = { excerpts: {}, repertoire: {}, packets: {} };

// Practice list: kept in this browser only.
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('oboe-practice') || '[]')); } catch {}
const toggleSaved = id => { saved.has(id) ? saved.delete(id) : saved.add(id); try { localStorage.setItem('oboe-practice', JSON.stringify([...saved])); } catch {} };

const LISTS = 16; // audition lists surveyed for listCount
const asked = e => e.listCount ? `On ${e.listCount} of ${LISTS} lists` : FREQ[e.frequency] || '';
const packetsFor = id => db.packets.filter(p => list(p.repertoire).some(r => list(r.excerptIds).includes(id)));
const byImportance = (a, b) => (RANK[a.frequency] ?? 3) - (RANK[b.frequency] ?? 3) || (b.listCount || 0) - (a.listCount || 0) || last(a.composer).localeCompare(last(b.composer));
const date = d => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : esc(d); };
const facts = rows => { const r = rows.filter(x => x[1]); return r.length ? `<dl>${r.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''; };
const sample = items => items.some(x => x.sample) ? '<p class="soft">These are sample entries. The full list is being gathered.</p>' : '';
const head = (title, sub, extra = '') => `<section class="head band">${extra}<h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</section>`;

const excerptRow = e => `<li><a class="row" href="#x-${esc(e.id)}"><div><h3>${esc(e.composer)}, ${esc(e.work)}</h3><div class="soft">${[e.movement, e.name, e.location].filter(Boolean).map(esc).join(', ')}</div></div><div class="side">${e.instrument && e.instrument !== 'oboe' ? esc(cap(e.instrument)) + '<br>' : ''}${esc(asked(e))}${saved.has(e.id) ? '<br>On your practice list' : ''}</div></a></li>`;

function listen(r) {
  let u = r.url;
  const t = /^(?:(\d+):)?(\d+):(\d\d)$/.exec(r.start || '');
  if (t && /^https?:\/\/(www\.)?(youtube\.com\/watch|youtu\.be\/)/.test(u || '') && !/[?&]t=/.test(u)) u += (u.includes('?') ? '&' : '?') + 't=' + ((+t[1] || 0) * 3600 + t[2] * 60 + +t[3]) + 's';
  const yt = /^https?:\/\/((www|music)\.)?(youtube\.com|youtu\.be)\//.test(u || '') ? ' on YouTube' : '';
  const at = Number.isInteger(r.spotifyStart) ? (r.spotifyStart ? `Solo at ${Math.floor(r.spotifyStart / 60)}:${String(r.spotifyStart % 60).padStart(2, '0')}` : 'Solo opens the track') : '';
  const sp = ext(r.spotifyUrl, 'Listen on Spotify');
  return [ext(u, `Listen${yt}${r.start ? ` from ${r.start}` : ''}`), sp, sp && at, sp && r.spotifyUnconfirmed ? 'Spotify track may be a different edition' : ''].filter(Boolean).map(x => `<div>${x}</div>`).join('');
}
const recordings = rs => `<ul class="rows">${rs.map(r => `<li class="row"><div><h3>${esc(r.performers)}</h3><div class="soft">${[r.oboist && 'Oboe: ' + r.oboist, r.year].filter(Boolean).map(esc).join(', ')}</div>${r.note ? `<p>${esc(r.note)}</p>` : ''}</div><div class="side">${listen(r)}</div></li>`).join('')}</ul>`;

const now = new Date(), today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
const isOpen = p => OboeCalendar.eventsFrom([p]).some(e => e.uid === `${p.id}-deadline` && !OboeCalendar.over(e, now, today));
const clock = t => { const [h, m] = t.split(':'); return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
const when = e => date(e.day) + (e.end > e.day ? ` to ${date(e.end)}` : '') + (e.time ? `, ${esc(clock(e.time))}${e.zone ? ` ${esc(e.zone.split('/').pop().replace(/_/g, ' '))} time` : ''}` : '');
// The viewer's own time, shown only where it reads differently.
const yours = e => { if (!e.at) return ''; const d = e.at.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }), t = e.at.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); return t === clock(e.time) ? '' : `${esc(t)} on ${esc(d)} where you are`; };

function home() {
  const top = [...db.excerpts].sort(byImportance).slice(0, 6);
  const soon = db.packets.filter(isOpen).sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 6);
  const packs = soon.length ? soon : [...db.packets].sort((a, b) => b.year - a.year).slice(0, 6);
  const cats = CATS.map(c => [c, db.repertoire.filter(r => r.category === c).length]).filter(c => c[1]);
  main.innerHTML = `<section class="hero band"><h1>Excerpts, repertoire and audition lists for oboists</h1>
    <form id="find" role="search"><label for="q-home">Find a composer, piece or audition</label><input type="search" id="q-home" placeholder="Try Brahms" autocomplete="off"></form></section>
    <section class="band" id="results" hidden aria-live="polite"></section>
    <section class="band cols"><div><h2>Excerpts to know first</h2><ul class="rows">${top.map(excerptRow).join('')}</ul><a class="more" href="#excerpts">See all excerpts</a>${sample(top)}</div>
    <div><h2>${soon.length ? 'Upcoming deadlines' : 'Recent audition lists'}</h2><ul class="rows">${packs.map(p => `<li><a class="row" href="#p-${esc(p.id)}"><div><h3>${esc(p.organization)}</h3><div class="soft">${esc(p.position || cap(p.kind))}</div></div><div class="side">${isOpen(p) ? date(p.deadline) : esc(p.season || p.year)}</div></a></li>`).join('')}</ul><a class="more" href="${soon.length ? '#calendar' : '#packets'}">${soon.length ? 'Open the deadline calendar' : 'See all audition lists'}</a>${sample(packs)}</div></section>
    <section class="band wood"><h2>Solo repertoire</h2><div class="kinds">${cats.map(([c, n]) => `<a href="#repertoire" data-cat="${esc(c)}"><b>${n}</b><span>${CATNAME[c]}</span></a>`).join('')}</div></section>`;
  $('.hero').append($('#oboe').content.cloneNode(true));
  const run = () => {
    const q = $('#q-home').value.trim(), box = $('#results');
    box.hidden = !q; if (!q) return;
    const x = db.excerpts.filter(e => hit(e, q)), r = db.repertoire.filter(e => hit(e, q)), p = db.packets.filter(e => hit(e, q));
    const sec = (t, a, f) => a.length ? `<div><h2>${t}</h2><ul class="rows">${a.slice(0, 8).map(f).join('')}</ul></div>` : '';
    box.innerHTML = x.length + r.length + p.length ? `<div class="cols">${sec('Excerpts', x, excerptRow)}${sec('Repertoire', r, e => `<li><a class="row" href="#r-${esc(e.id)}"><div><h3>${esc(e.composer)}, ${esc(e.title)}</h3></div><div class="side">${esc(CATNAME[e.category] || '')}</div></a></li>`)}${sec('Auditions', p, e => `<li><a class="row" href="#p-${esc(e.id)}"><div><h3>${esc(e.organization)}</h3><div class="soft">${esc(e.position)}</div></div><div class="side">${esc(e.year)}</div></a></li>`)}</div>` : `<p>Nothing matches “${esc(q)}”. Try a composer’s last name.</p>`;
  };
  $('#q-home').addEventListener('input', run);
  $('#find').addEventListener('submit', e => { e.preventDefault(); run(); $('#results').scrollIntoView(); });
  main.querySelectorAll('[data-cat]').forEach(a => a.addEventListener('click', () => { filters.repertoire = { category: a.dataset.cat }; }));
}

const text = new Map();
function hit(e, q) {
  if (!text.has(e)) text.set(e, fold([e.composer, e.work, e.title, e.movement, e.name, e.organization, e.position, e.place, e.year, e.instrument, e.category, ...list(e.skills), ...list(e.repertoire).flatMap(r => [r.composer, r.work])].join(' ')));
  return fold(q).split(/\s+/).every(w => text.get(e).includes(w));
}
const uniq = (a, f) => [...new Set(a.flatMap(f).filter(Boolean))];

// One browse page: search box, selects, results. Only the results redraw while typing.
function browse(key, title, sub, selects, draw, extra) {
  const f = filters[key];
  main.innerHTML = head(title, sub) + `<section class="band"><div class="tools"><div class="field wide"><label for="q-${key}">Search</label><input type="search" id="q-${key}" autocomplete="off"></div>
    ${selects.map(s => `<div class="field"><label for="${key}-${s.id}">${s.label}</label><select id="${key}-${s.id}"><option value="">${s.all}</option>${s.options.map(o => `<option value="${esc(o)}">${esc(s.name ? s.name(o) : cap(String(o)))}</option>`).join('')}</select></div>`).join('')}</div><div id="out" aria-live="polite"></div></section>`;
  const out = $('#out');
  const run = () => {
    const rows = db[key].filter(e => (!f.q || hit(e, f.q)) && selects.every(s => !f[s.id] || s.test(e, f[s.id])) && (!f.mine || saved.has(e.id)));
    const active = f.q || f.mine || selects.some(s => f[s.id]);
    out.innerHTML = `<div class="count"><span>${rows.length} of ${db[key].length}</span>${extra ? `<button type="button" id="mine" aria-pressed="${!!f.mine}">My practice list</button>` : ''}${active ? '<button type="button" id="clear">Clear filters</button>' : ''}</div>${sample(rows)}` +
      (rows.length ? draw(rows) : `<p class="empty">${f.mine && !saved.size ? 'Your practice list is empty. Open an excerpt and choose “Add to practice list”.' : 'Nothing matches these filters.'}</p>`);
    $('#clear')?.addEventListener('click', () => { filters[key] = {}; route(); });
    $('#mine')?.addEventListener('click', () => { f.mine = !f.mine; run(); $('#mine').focus(); });
  };
  const q = $(`#q-${key}`); q.value = f.q || '';
  q.addEventListener('input', () => { f.q = q.value.trim(); run(); });
  selects.forEach(s => { const el = $(`#${key}-${s.id}`); el.value = f[s.id] || ''; el.addEventListener('change', () => { f[s.id] = el.value; run(); }); });
  run();
}

const excerptsPage = () => browse('excerpts', 'Orchestral excerpts', `Each page brings together the music, recordings worth studying and what to listen for. The counts show how many of ${LISTS} surveyed audition lists ask for that excerpt.`, [
  { id: 'composer', label: 'Composer', all: 'All composers', options: uniq(db.excerpts, e => e.composer).sort((a, b) => last(a).localeCompare(last(b))), test: (e, v) => e.composer === v },
  { id: 'skill', label: 'What it tests', all: 'Anything', options: uniq(db.excerpts, e => list(e.skills)).sort(), test: (e, v) => list(e.skills).includes(v) },
  { id: 'instrument', label: 'Instrument', all: 'All', options: uniq(db.excerpts, e => e.instrument), test: (e, v) => e.instrument === v }
], rows => `<ul class="rows">${[...rows].sort(byImportance).map(excerptRow).join('')}</ul>`, true);

const hasImage = m => /^sheet\/[\w./-]+$/.test(m.image || '');
function excerptPage(id) {
  const all = [...db.excerpts].sort(byImportance), i = all.findIndex(e => e.id === id), e = all[i];
  if (!e) return missing('excerpts', 'excerpt');
  const music = list(e.music), packs = packetsFor(id), names = { part: 'Oboe part', score: 'Full score', reduction: 'Reduced score' };
  main.innerHTML = `<section class="head band"><a class="back" href="#excerpts">All excerpts</a><h1>${esc(e.composer)}, ${esc(e.work)}</h1><p>${[e.movement, e.name, e.location].filter(Boolean).map(esc).join(', ')}</p><p><button type="button" id="save" aria-pressed="${saved.has(id)}">${saved.has(id) ? 'On your practice list' : 'Add to practice list'}</button></p></section>
  <section class="band"><div class="detail"><div class="stackv">
    <div class="block"><h2>Sheet music</h2>${music.filter(hasImage).map(m => `<figure><button type="button" data-zoom aria-label="Enlarge: ${esc(m.label)}"><img src="data/${esc(m.image)}" alt="${esc(m.imageAlt || m.label)}"></button><figcaption>${esc([m.label, m.source].filter(Boolean).join('. '))}. ${esc(m.rights)} ${ext(m.url, 'Where it came from')}</figcaption></figure>`).join('')}
      ${music.some(m => !hasImage(m)) ? `<ul class="rows">${music.filter(m => !hasImage(m)).map(m => `<li class="row"><div><h3>${esc(names[m.kind] || m.kind)}</h3><div class="soft">${[m.label, m.source].filter(Boolean).map(esc).join('. ')}</div>${m.rights ? `<div class="soft">${esc(m.rights)}</div>` : ''}</div><div class="side">${[ext(m.fileUrl, 'Open PDF'), ext(m.url, /imslp\.org/.test(m.url) ? 'IMSLP page' : 'Open page')].filter(Boolean).join('<br>')}</div></li>`).join('')}</ul>` : ''}${music.length ? '' : '<p class="empty">No sheet music linked yet.</p>'}</div>
    <div class="block"><h2>Recordings to learn from</h2>${list(e.recordings).length ? recordings(e.recordings) : '<p class="empty">No recordings chosen yet.</p>'}</div>
    ${list(e.pitfalls).length ? `<div class="block"><h2>Common pitfalls</h2><ul class="points">${e.pitfalls.map(p => `<li>${esc(p.point)} <span class="soft">${esc([p.who, p.sourceTitle].filter(Boolean).join(', '))}</span> ${ext(p.url, p.time ? 'Watch at ' + p.time : 'Source')}</li>`).join('')}</ul></div>` : ''}
  </div><div class="stackv">
    ${e.context ? `<div class="block"><h2>In the music</h2><p>${esc(e.context)}</p></div>` : ''}
    <div class="block"><h2>At a glance</h2>${facts([['Instrument', esc(cap(e.instrument))], ['Part', esc(e.part)], ['Key', esc(e.key)], ['Tempo', esc(e.tempo)], ['Meter', esc(e.meter)], ['Composed', esc(e.year)], ['Auditions', esc(asked(e))]])}${list(e.skills).map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div>
    ${list(e.focus).length ? `<div class="block"><h2>What to focus on</h2><ul class="points">${e.focus.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    ${packs.length ? `<div class="block"><h2>Who has asked for it</h2><ul class="rows">${packs.map(p => `<li><a class="row" href="#p-${esc(p.id)}"><h3>${esc(p.organization)}</h3><div class="side">${esc(p.year)}</div></a></li>`).join('')}</ul></div>` : ''}
    ${list(e.sources).length ? `<details><summary><h3>Sources</h3><div class="side">${e.sources.length}</div></summary><ul class="open">${e.sources.map(s => `<li>${ext(s.url, s.title || s.url)}</li>`).join('')}</ul></details>` : ''}
    ${list(e.unverified).length ? `<p class="soft">Not yet confirmed: ${uniq(e.unverified, x => x).map(esc).join('; ')}.</p>` : ''}
  </div></div>${e.sample ? '<p class="soft">This is a sample entry.</p>' : ''}
  <nav class="pager" aria-label="More excerpts">${all[i - 1] ? `<a href="#x-${esc(all[i - 1].id)}">Previous: ${esc(last(all[i - 1].composer))}, ${esc(all[i - 1].work)}</a>` : '<span></span>'}${all[i + 1] ? `<a href="#x-${esc(all[i + 1].id)}">Next: ${esc(last(all[i + 1].composer))}, ${esc(all[i + 1].work)}</a>` : ''}</nav></section>`;
  $('#save').addEventListener('click', b => { toggleSaved(id); const on = saved.has(id); b.currentTarget.setAttribute('aria-pressed', on); b.currentTarget.textContent = on ? 'On your practice list' : 'Add to practice list'; });
  main.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => { const im = $('img', b); $('#zoom-img').src = im.src; $('#zoom-img').alt = im.alt; $('#zoom').showModal(); }));
}

const repItem = r => `<details id="r-${esc(r.id)}"><summary><div><h3>${esc(r.title)}</h3><div class="soft">${esc(r.composer)}${r.dates ? ` (${esc(r.dates)})` : ''}</div></div><div class="side">${esc(r.yearText || r.year || '')}</div></summary><div class="open">${r.note ? `<p>${esc(r.note)}</p>` : ''}
  ${facts([['For', esc(cap(r.forces))], ['Key', esc(r.key)], ['Movements', list(r.movements).map(esc).join('<br>')], ['Length', r.minutes ? `About ${esc(r.minutes)} minutes` : ''], ['Period', esc(cap(r.period))], ['Level', esc(cap(r.level))]])}
  ${list(r.unverified).length ? `<p class="soft">Not yet confirmed: ${list(r.unverified).map(esc).join('; ')}.</p>` : ''}${list(r.recordings).length ? recordings(r.recordings) : ''}<div class="links">${ext(r.scoreUrl, 'Score' + (r.scoreSource ? ' on ' + r.scoreSource : ''))}${list(r.sources).filter(s => s.url !== r.scoreUrl).map(s => ext(s.url, s.title)).join('')}</div></div></details>`;
const repertoirePage = () => browse('repertoire', 'Solo repertoire', 'Concertos, sonatas, unaccompanied works and more. Open a piece for its details.', [
  { id: 'category', label: 'Type', all: 'All types', options: CATS.filter(c => db.repertoire.some(r => r.category === c)), name: c => CATNAME[c], test: (e, v) => e.category === v },
  { id: 'period', label: 'Period', all: 'All periods', options: ['baroque', 'classical', 'romantic', '20th century', 'contemporary'].filter(c => db.repertoire.some(r => r.period === c)), test: (e, v) => e.period === v }
], rows => [...CATS, ...uniq(rows, r => r.category).filter(c => !CATS.includes(c))].map(c => { const g = rows.filter(r => r.category === c).sort((a, b) => last(a.composer).localeCompare(last(b.composer)) || (a.year || 0) - (b.year || 0)); return g.length ? `<div class="group"><h2>${esc(CATNAME[c] || cap(c))}</h2>${g.map(repItem).join('')}</div>` : ''; }).join(''));

const packItem = p => `<details id="p-${esc(p.id)}"><summary><div><h3>${esc(p.organization)}</h3><div class="soft">${esc([p.position, p.place].filter(Boolean).join(', '))}</div></div><div class="side">${isOpen(p) ? 'Apply by ' + date(p.deadline) : p.deadline ? 'Applications closed' : esc(cap(p.kind))}</div></summary><div class="open">
  ${p.season ? facts([['Season', esc(p.season)]]) : ''}${facts([...OboeCalendar.eventsFrom([p]).map(e => [esc(OboeCalendar.name(e)), when(e)]), ...list(p.missingDates).map(m => [esc(m), 'Not posted yet'])])}
  ${list(p.repertoire).length ? `<ul class="rows">${p.repertoire.map(r => { const xs = [...list(r.excerptIds), ...list(r.relatedIds)].map(id => db.excerpts.find(e => e.id === id)).filter(Boolean), piece = db.repertoire.find(e => e.id === r.repertoireId);
    const go = xs.length > 1 ? xs.map(x => `<a href="#x-${esc(x.id)}">${esc(x.name || x.movement || x.work)}</a>`).join('<br>') : xs.length ? `<a href="#x-${esc(xs[0].id)}">${r.excerptIds ? 'Study this excerpt' : 'From the same work'}</a>` : piece ? `<a href="#r-${esc(piece.id)}">About this piece</a>` : esc(cap(r.type));
    return `<li class="row"><div><b>${esc([r.composer, r.work].filter(Boolean).join(', '))}</b><div class="soft">${esc(r.detail)}</div></div><div class="side">${go}</div></li>`; }).join('')}</ul>` : ''}
  ${list(p.repertoire).length ? '' : '<p class="soft">No repertoire list on file for this one.</p>'}${p.notes ? `<p>${esc(p.notes)}</p>` : ''}<div class="links">${ext(p.packetUrl, 'Open the packet')}${ext(p.repertoireListUrl, 'Repertoire list (PDF)')}${ext(p.pageUrl, 'Audition page')}${p.datesUrl !== p.pageUrl ? ext(p.datesUrl, 'Where the dates are posted') : ''}</div>${p.checked ? `<p class="soft">Links checked ${date(p.checked)}</p>` : ''}</div></details>`;
const packetsPage = () => browse('packets', 'Audition packets', 'What orchestras and summer festivals have asked oboists to play, year by year.', [
  { id: 'kind', label: 'Type', all: 'All types', options: uniq(db.packets, p => p.kind).sort(), test: (e, v) => e.kind === v },
  { id: 'year', label: 'Year', all: 'All years', options: uniq(db.packets, p => p.year).sort((a, b) => b - a), test: (e, v) => String(e.year) === v }
], rows => uniq(rows, p => p.year).sort((a, b) => b - a).map(y => `<div class="group"><h2>${esc(y)}</h2>${rows.filter(p => p.year === y).sort((a, b) => a.organization.localeCompare(b.organization)).map(packItem).join('')}</div>`).join(''));

// Calendar page: a month grid beside the full list of coming dates.
let month = null, saver = null;
window.claude?.use?.('downloads').then(d => { saver = d; }).catch(() => {});
async function saveIcs(events, name, btn) {
  const label = btn.textContent, data = OboeCalendar.ics(events);
  try {
    if (saver) await saver.save({ filename: name, data });
    else {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type: 'text/calendar' })), download: name });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  } catch { btn.textContent = 'Not saved. Try again'; setTimeout(() => { btn.textContent = label; }, 2500); }
}
function calendarPage() {
  const C = OboeCalendar, f = filters.calendar ||= { type: 'due' }, pad = n => String(n).padStart(2, '0');
  const every = C.eventsFrom(db.packets), pick = a => a.filter(e => (!f.kind || e.p.kind === f.kind) && (f.type === 'all' || C.isDue(e) === (f.type === 'due')));
  const coming = every.filter(e => !C.over(e, now, today));
  month ||= (pick(coming)[0]?.day || today).slice(0, 7);
  const waiting = db.packets.filter(p => list(p.missingDates).length && p.year >= +today.slice(0, 4));
  const kinds = uniq(coming, e => e.p.kind).sort();
  main.innerHTML = head('Deadline calendar', 'Application deadlines and audition dates for orchestras and festivals. Always confirm a date with the organization before you rely on it.') + `<section class="band">
    <div class="tools"><div class="field"><label for="cal-type">Dates</label><select id="cal-type"><option value="due">Deadlines</option><option value="live">Audition days</option><option value="all">Everything</option></select></div>
    <div class="field"><label for="cal-kind">From</label><select id="cal-kind"><option value="">Orchestras and festivals</option>${kinds.map(k => `<option value="${esc(k)}">${esc(cap(k))}s only</option>`).join('')}</select></div></div>
    <div class="cal"><div id="left"><div id="grid"></div><div id="allp"><button type="button" id="all-ics">Save these dates to my calendar</button><p class="soft">Saves a file for Apple Calendar, Outlook or Google Calendar. It includes reminders a week and a day before, which some calendars ignore.</p></div><div id="feed" hidden></div></div>
    <div><h2>Coming up</h2><div id="dates"></div></div></div>
    ${waiting.length ? `<div class="group"><h2>Not posted yet</h2><ul class="rows">${waiting.map(p => `<li class="row"><div><h3><a href="#p-${esc(p.id)}">${esc(p.organization)}</a></h3><div class="soft">${esc(p.position)}</div><div>${esc(p.missingDates.join(', '))}</div></div><div class="side">${ext(p.datesUrl || p.pageUrl, 'Check their page')}</div></li>`).join('')}</ul></div>` : ''}
    <p class="soft credit">Many of the orchestra openings were found through <a href="https://orchestraplan.com" target="_blank" rel="noopener">OrchestraPLAN</a>, then checked on each organization’s own page.</p></section>`;
  const grid = () => {
    const [y, m] = month.split('-').map(Number), start = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate(), ev = pick(every);
    const cells = Array.from({ length: Math.ceil((start + days) / 7) * 7 }, (_, i) => i - start + 1);
    const names = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + i));
    $('#grid').innerHTML = `<div class="month"><button type="button" id="prev" aria-label="Previous month">‹</button><h2 aria-live="polite">${new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2><button type="button" id="next" aria-label="Next month">›</button></div>
      <table><thead><tr>${names.map(d => `<th scope="col" abbr="${d.toLocaleDateString(undefined, { weekday: 'long' })}">${d.toLocaleDateString(undefined, { weekday: 'short' })}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: cells.length / 7 }, (_, w) => `<tr>${cells.slice(w * 7, w * 7 + 7).map(d => {
        if (d < 1 || d > days) return '<td></td>';
        const day = `${month}-${pad(d)}`, on = ev.filter(e => e.day <= day && day <= e.end), show = on.length > 3 ? on.slice(0, 2) : on;
        return `<td class="${day === today ? 'today' : ''}${on.length ? ' has' : ''}${day < today ? ' past' : ''}"><span class="d">${d}</span>${show.map(e => `<a class="${C.isDue(e) ? 'due' : 'live'}" href="#p-${esc(e.id)}" aria-label="${esc(`${C.name(e)}: ${e.p.organization}, ${e.p.position || ''}`)}"><span>${esc(e.p.organization)}</span></a>`).join('')}${on.length > 3 ? `<button type="button" class="moreday" data-day="${day}" aria-label="${on.length - 2} more on ${date(day)}">+${on.length - 2}<span> more</span></button>` : ''}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table>${f.type === 'all' ? '<p class="key"><span class="due">Deadline</span><span class="live">Audition day</span></p>' : ''}`;
    const move = (id, n) => $(id).addEventListener('click', () => { const d = new Date(y, m - 1 + n, 1); month = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; grid(); $(id).focus(); });
    move('#prev', -1); move('#next', 1);
    $('#grid').querySelectorAll('.moreday').forEach(b => b.addEventListener('click', () => { const row = $(`#dates [data-on="${b.dataset.day}"]`); if (row) { row.scrollIntoView({ block: 'start' }); $('a', row).focus({ preventScroll: true }); } }));
  };
  const dates = () => {
    const ev = pick(coming);
    const row = (e, i) => {
      const left = Math.round((new Date(e.day + 'T12:00') - new Date(today + 'T12:00')) / 864e5), closed = !C.isDue(e) && e.p.deadline && !isOpen(e.p), mine = yours(e);
      return `<li class="row" data-on="${e.day}"><div><h3><a href="#p-${esc(e.id)}">${esc(e.p.organization)}</a></h3><div class="soft">${esc(e.p.position)}</div><div>${esc(C.name(e))}: <b>${when(e)}</b>${left < 0 ? ', under way' : left === 0 ? ', today' : left === 1 ? ', tomorrow' : `, in ${left} days`}</div>${mine ? `<div>That’s ${mine}.</div>` : ''}${closed ? '<div class="soft">Applications have closed.</div>' : ''}</div><div class="side add">${ext(e.p.datesUrl || e.p.pageUrl, 'Check the date')}<a href="${esc(C.google(e))}" target="_blank" rel="noopener" aria-label="Add ${esc(e.p.organization)} to Google Calendar">Google Calendar</a><button type="button" class="text" data-i="${i}" aria-label="Save ${esc(e.p.organization)} as a calendar file">Calendar file</button></div></li>`;
    };
    $('#dates').innerHTML = ev.length ? uniq(ev, e => e.day.slice(0, 7)).map(mo => `<h3 class="mo">${new Date(mo + '-01T12:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3><ul class="rows">${ev.map((e, i) => e.day.startsWith(mo) ? row(e, i) : '').join('')}</ul>`).join('') : '<p class="empty">No dates coming up for this choice.</p>';
    $('#allp').hidden = !ev.length;
    $('#all-ics').onclick = b => saveIcs(ev, 'oboe-dates.ics', b.currentTarget);
    $('#dates').querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => saveIcs([ev[b.dataset.i]], `${ev[b.dataset.i].uid}.ics`, b)));
  };
  [['#cal-kind', 'kind'], ['#cal-type', 'type']].forEach(([id, key]) => { const el = $(id); el.value = f[key] || ''; el.addEventListener('change', () => { f[key] = el.value; grid(); dates(); }); });
  grid(); dates();
  // The feed exists only on a public host, so the offer appears only where the file is served.
  fetch('deadlines.ics', { method: 'HEAD' }).then(r => {
    const box = $('#feed');
    if (!r.ok || !box) return;
    const feed = new URL('deadlines.ics', location.href.split('#')[0]).href, web = feed.replace(/^https?:/, 'webcal:');
    box.innerHTML = `<h3>Subscribe to every deadline</h3><p>New and changed dates reach your calendar on their own.</p><div class="links"><a href="${esc(web)}">Apple Calendar or Outlook</a><a href="https://calendar.google.com/calendar/render?cid=${encodeURIComponent(web)}" target="_blank" rel="noopener">Google Calendar</a></div><p class="soft">Or paste this address into your calendar app: <code>${esc(feed)}</code></p>`;
    box.hidden = false;
  }).catch(() => {});
}

const missing = (back, what) => { main.innerHTML = head(`That ${what} isn’t here`, `It may have been renamed. <a href="#${back}">See the full list</a>.`); };
let first = true;
function route() {
  const h = decodeURIComponent(location.hash.slice(1)), kind = h.slice(0, 2);
  if (h === 'main') return;
  let nav = h, open;
  if (kind === 'x-') { nav = 'excerpts'; excerptPage(h.slice(2)); }
  else if (kind === 'r-') { nav = 'repertoire'; filters.repertoire = {}; repertoirePage(); open = h; }
  else if (kind === 'p-') { nav = 'packets'; filters.packets = {}; packetsPage(); open = h; }
  else (({ excerpts: excerptsPage, repertoire: repertoirePage, packets: packetsPage, calendar: calendarPage, repair: () => OboeRepair.render(main) })[h] || home)();
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const el = open && document.getElementById(open);
  if (el) { el.open = true; el.scrollIntoView({ block: 'start' }); $('summary', el).focus({ preventScroll: true }); }
  else { scrollTo(0, 0); if (!first) main.focus({ preventScroll: true }); }
  first = false;
}
$('#zoom-close').addEventListener('click', () => $('#zoom').close());
addEventListener('hashchange', route);
const load = async f => { const r = await fetch(`data/${f}.json`); if (!r.ok) throw Error(f); const d = await r.json(); return Array.isArray(d) ? d : []; };
Promise.all(['excerpts', 'repertoire', 'audition-packets'].map(load)).then(([e, r, p]) => {
  Object.assign(db, { excerpts: e, repertoire: r, packets: p }); route();
}).catch(() => { main.innerHTML = head('The library didn’t load', 'Check your connection and reload the page. If you opened the file straight from your computer, run it through a local server instead.'); });
}
