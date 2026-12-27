// A page on your own computer for confirming where each solo starts: npm run confirm-starts
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { recordingsToConfirm } from './recordings-to-confirm.mjs';

const at = p => new URL(p, import.meta.url), PORT = Number(process.env.PORT) || 4321;
const read = f => JSON.parse(readFileSync(at(`../data/${f}`), 'utf8'));

createServer((request, response) => {
  if (request.url !== '/') return response.writeHead(404).end();
  const list = recordingsToConfirm(read('excerpts.json'), read('repertoire.json'));
  // "<" is escaped so that nothing in the data can end the script it sits in.
  const page = readFileSync(at('./confirm-starts.html'), 'utf8').replace('/* LIST */[]', () => JSON.stringify(list).replace(/</g, '\\u003c'));
  // YouTube refuses to play for a page that hides its address.
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Referrer-Policy': 'strict-origin-when-cross-origin' }).end(page);
}).on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is busy. It may already be open at http://localhost:${PORT}` : e.message);
  process.exit(1);
}).listen(PORT, '127.0.0.1', () => console.log(`Open http://localhost:${PORT} in your browser. Press Ctrl+C here when you are done.`));
