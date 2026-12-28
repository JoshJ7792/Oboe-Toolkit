// Checks that every PDF in data/scores.json is in storage: node scripts/check-scores.mjs <folder or https address>
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const at = process.argv[2], scores = JSON.parse(readFileSync(new URL('../data/scores.json', import.meta.url), 'utf8')), bad = [];
if (!at) { console.error('Give a folder or an address.'); process.exit(1); }
for (const { file, bytes } of scores) {
  let size, type = 'application/pdf';
  if (/^https?:/.test(at)) {
    const reply = await fetch(`${at.replace(/\/$/, '')}/${file}`, { method: 'HEAD', headers: { 'accept-encoding': 'identity' } }).catch(() => undefined);
    if (reply?.ok) [size, type] = [Number(reply.headers.get('content-length')), reply.headers.get('content-type')];
  } else size = statSync(join(at, file), { throwIfNoEntry: false })?.size;
  if (size === undefined) bad.push(`${file}: not found`);
  else if (size !== bytes) bad.push(`${file}: ${size} bytes instead of ${bytes}`);
  else if (!type?.startsWith('application/pdf')) bad.push(`${file}: sent as ${type}, so browsers may not open it`);
}
console.log(`${scores.length - bad.length} of ${scores.length} files are there and complete.`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
