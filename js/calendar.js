// Turns audition records into dated events and calendar files. Shared by the page and scripts/build-calendar.mjs.
const OboeCalendar = (() => {
  const good = d => /^\d{4}-\d\d-\d\d$/.test(d || '');
  // The exact moment of a date and time in a named time zone.
  const instant = (day, time, zone) => {
    if (!zone || !/^\d\d:\d\d$/.test(time || '')) return null;
    try {
      const want = Date.parse(`${day}T${time}:00Z`), fmt = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
      const shown = t => { const p = Object.fromEntries(fmt.formatToParts(t).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); };
      let t = want; for (let i = 0; i < 2; i++) t += want - shown(t);
      return new Date(t);
    } catch { return null; }
  };
  // type is "deadline", "recording" or "audition".
  const event = (p, x) => ({ id: p.id, p, ...x, end: good(x.end) && x.end > x.day ? x.end : x.day, at: instant(x.day, x.time, x.zone) });
  const eventsFrom = packets => packets.flatMap(p => [
    good(p.deadline) && event(p, { uid: `${p.id}-deadline`, day: p.deadline, type: 'deadline', time: p.deadlineTime, zone: p.deadlineZone }),
    good(p.date) && event(p, { uid: `${p.id}-audition`, day: p.date, end: p.endDate, type: 'audition' }),
    ...(p.moreDates || []).filter(m => good(m.date)).map(m => event(p, { uid: `${p.id}-${m.type}-${m.date}`, day: m.date, end: m.endDate, type: m.type, label: m.label, time: m.time, zone: m.zone }))
  ].filter(Boolean)).sort((a, b) => a.day.localeCompare(b.day) || a.p.organization.localeCompare(b.p.organization));
  const isDue = e => e.type !== 'audition';
  const over = (e, now, today) => e.at ? e.at < now : e.end < today;
  const compact = d => d.replace(/-/g, '');
  const next = d => new Date(Date.parse(d + 'T00:00Z') + 864e5).toISOString().slice(0, 10); // all-day events end on the following date
  const stamp = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
  const name = e => e.label || { deadline: 'Application deadline', recording: 'Recording due', audition: 'Audition' }[e.type] || 'Date';
  const title = e => `${name(e)}: ${e.p.organization}${e.p.position ? ', ' + e.p.position : ''}`;
  const about = e => [e.time && `Due by ${e.time}${e.zone ? ` (${e.zone})` : ''}`, e.p.notes, e.p.datesUrl || e.p.pageUrl, 'Confirm the date with the organization.'].filter(Boolean).join('\n');
  // A deadline with a stated time zone fills the half hour before it; anything else lasts all day.
  const span = e => e.at ? [stamp(e.at - 18e5), stamp(e.at)] : [compact(e.day), compact(next(e.end))];
  const escIcs = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  // Calendar files limit each line to 75 bytes.
  const fold = line => { const out = []; let cur = '', n = 0; for (const c of line) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { out.push(cur); cur = ' '; n = 1; } cur += c; n += b; } return [...out, cur].join('\r\n'); };
  const ics = events => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Oboe toolkit//Deadlines//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Oboe deadlines',
    ...events.flatMap(e => { const [from, to] = span(e), v = e.at ? '' : ';VALUE=DATE'; return ['BEGIN:VEVENT', `UID:${e.uid}@oboe-toolkit`, `DTSTAMP:${compact(good(e.p.checked) ? e.p.checked : e.day)}T000000Z`,
      `DTSTART${v}:${from}`, `DTEND${v}:${to}`, `SUMMARY:${escIcs(title(e))}`, `DESCRIPTION:${escIcs(about(e))}`,
      ...(e.p.place ? [`LOCATION:${escIcs(e.p.place)}`] : []), 'TRANSP:TRANSPARENT',
      ...[7, 1].flatMap(n => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escIcs(title(e))}`, `TRIGGER:-P${n}D`, 'END:VALARM']), 'END:VEVENT']; }),
    'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  const google = e => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: title(e), dates: span(e).join('/'), details: about(e), location: e.p.place || '' });
  return { eventsFrom, isDue, over, name, ics, google };
})();
if (typeof module !== 'undefined') module.exports = OboeCalendar;
