import { existsSync } from "node:fs";
import { join } from "node:path";
import scoreData from "@/data/scores.json";
import { excerpts, pieces } from "./data";
import { placeOf, unique } from "./format";
import type { Score, ScoreFile, ScoreWork } from "./types";

/** Where all the PDFs are kept, once there is such a place. Only the parts are small enough for the repository. */
const STORE = process.env.SCORES_URL?.replace(/\/$/, "");

/** Without storage, the parts in the repository open, and on a computer also what scripts/find-scores.mjs found. The rest link to IMSLP. */
function pdfOf({ file }: Score) {
  if (STORE) return `${STORE}/${file}`;
  return existsSync(join(process.cwd(), "public/scores", file)) ? `/scores/${file}` : undefined;
}

const forOboe = (s: Score) => /oboe|english horn/i.test(s.label);
const place = (s: Score) => (s.kind === "score" ? 2 : forOboe(s) ? 0 : 1);

/** The player's own part first, then other parts, then scores. */
const files: ScoreFile[] = (scoreData as Score[])
  .map((s) => ({ ...s, pdf: pdfOf(s) }))
  .toSorted((a, b) => place(a) - place(b));

export const pdfs = files.every((s) => s.pdf) ? "all" : files.some((s) => s.pdf) ? "some" : "none";

export const scoresFor = (id: string) => files.filter((s) => s.for.includes(id));

/** Every work that has files. Several excerpts can come from one work. */
export const scoreWorks: ScoreWork[] = unique(files.map((s) => s.for[0])).map((id) => {
  const own = scoresFor(id);
  const piece = pieces.find((p) => p.id === id);
  if (piece) {
    return { id, composer: piece.composer, title: piece.title, type: piece.category, links: [{ href: `/repertoire#r-${id}`, label: "About this piece" }], files: own,
      tracks: (piece.recordings ?? []).map((recording) => ({ title: `${piece.composer}, ${piece.title}`, href: `/repertoire#r-${id}`, recording })) };
  }
  const from = excerpts.filter((e) => own.some((s) => s.for.includes(e.id)));
  return {
    id,
    composer: from[0].composer,
    title: from[0].work,
    type: "excerpt",
    links: from.map((e) => ({ href: `/excerpts/${e.id}`, label: from.length > 1 ? `Excerpt: ${e.name || e.movement || placeOf(e)}` : "Study the excerpt" })),
    files: own,
    tracks: from.flatMap((e) => (e.recordings ?? []).map((recording) => ({ title: `${e.composer}, ${e.work}`, detail: placeOf(e), href: `/excerpts/${e.id}`, recording }))),
  };
});
