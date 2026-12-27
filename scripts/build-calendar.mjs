// Writes deadlines.ics from data/audition-packets.json so people can subscribe once the site has a public address.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const root = new URL('..', import.meta.url);
const { ics, eventsFrom, isDue } = createRequire(import.meta.url)('../js/calendar.js');
const packets = JSON.parse(readFileSync(new URL('data/audition-packets.json', root), 'utf8'));
const events = eventsFrom(packets).filter(isDue); // audition days stay out so the feed is only things to send in
writeFileSync(new URL('deadlines.ics', root), ics(events));
console.log('deadlines.ics', events.length, 'dates');
