// Puts bar times that were tapped on /timing into data/follow.json: npm run add-bar-times -- times.txt
// The file holds what "Copy the times" copied, one recording on each line.
import { readFileSync, writeFileSync } from 'node:fs';

const at = new URL('../data/follow.json', import.meta.url), follow = JSON.parse(readFileSync(at, 'utf8'));
const lines = readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l.trim().startsWith('{'));
for (const line of lines) {
  const { excerpt, source, timing } = JSON.parse(line);
  if (!excerpt || !source || !Array.isArray(timing) || !timing.length) throw new Error(`Not a set of bar times: ${line.slice(0, 80)}`);
  const own = follow.excerpts[excerpt] ??= {};
  (own.timings ??= {})[source] = timing;
  console.log(`${excerpt}: ${source}, bars ${timing.map(s => `${s.from} to ${s.from + s.bars.length - 1}`).join(' and ')}`);
}
// One entry on each line keeps changes readable.
writeFileSync(at, JSON.stringify(follow).replace('"excerpts":', '\n"excerpts":').replaceAll('],"', '],\n "') + '\n');
console.log('Now run npm run check-data.');
