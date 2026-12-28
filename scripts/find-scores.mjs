// Puts the score library's PDFs in public/scores/ from the IMSLP downloads on this computer, so they open from the site.
// `npm run dev` runs this first. Another folder: node scripts/find-scores.mjs <folder>
// It never stops the site from starting: a file that isn't found keeps its IMSLP link.
import { constants, copyFileSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), to = join(root, 'public/scores');
const downloads = join(homedir(), 'Downloads');
const places = process.argv[2] ? [[process.argv[2], true]] : [[join(downloads, 'IMSLP'), true], [downloads, false]];
const size = path => statSync(path, { throwIfNoEntry: false })?.size;

const scores = JSON.parse(readFileSync(join(root, 'data/scores.json'), 'utf8'));
const missing = scores.filter(s => size(join(to, s.file)) !== s.bytes);
let blocked = '';
if (missing.length) {
  const found = [];
  for (const [folder, recursive] of places) {
    try {
      found.push(...readdirSync(folder, { recursive }).map(f => join(folder, String(f))).filter(f => /\.pdf$/i.test(f)));
    } catch (error) {
      if (error.code !== 'ENOENT') blocked = `${folder} (${error.code})`;
    }
  }
  for (const s of missing) {
    // Downloads keep IMSLP's number in their name. The size shows that it is the same file, and complete.
    const number = new RegExp(`IMSLP0*${s.imslp}(?!\\d)`);
    try {
      const from = found.find(f => number.test(basename(f)) && size(f) === s.bytes);
      if (!from) continue;
      mkdirSync(to, { recursive: true });
      // On a Mac this copy takes no extra space. A half-finished copy never gets the real name.
      copyFileSync(from, join(to, `${s.file}.part`), constants.COPYFILE_FICLONE);
      renameSync(join(to, `${s.file}.part`), join(to, s.file));
    } catch (error) {
      blocked = `${s.file} (${error.code ?? error.message})`;
    }
  }
}
const ready = scores.filter(s => size(join(to, s.file)) === s.bytes).length;
console.log(`Score library: ${ready} of ${scores.length} PDFs open from this computer.${ready < scores.length ? ' The rest link to IMSLP.' : ''}`);
if (blocked) console.log(`Couldn't read ${blocked}. On a Mac, allow your terminal under System Settings > Privacy & Security > Files and Folders, then run this again.`);
