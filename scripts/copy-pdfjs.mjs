// Copies what PDF.js loads by itself (its worker, image decoders and fonts) to public/pdfjs/<version>/.
// `npm run dev` and `npm run build` run this first.
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), from = join(root, 'node_modules/pdfjs-dist');
const { version } = JSON.parse(readFileSync(join(from, 'package.json'), 'utf8'));
const to = join(root, 'public/pdfjs', version);
if (!existsSync(join(to, 'done'))) {
  rmSync(join(root, 'public/pdfjs'), { recursive: true, force: true });
  for (const folder of ['wasm', 'cmaps', 'standard_fonts']) cpSync(join(from, folder), join(to, folder), { recursive: true });
  cpSync(join(from, 'legacy/build/pdf.worker.min.mjs'), join(to, 'pdf.worker.min.mjs'));
  cpSync(join(from, 'LICENSE'), join(to, 'done')); // written last, so a half-finished copy is made again
}
