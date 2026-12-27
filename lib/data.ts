import excerptData from "@/data/excerpts.json";
import repertoireData from "@/data/repertoire.json";
import auditionData from "@/data/audition-packets.json";
import { indexName } from "./format";
import type { Audition, AuditionPiece, AuditionView, Excerpt, ExcerptSummary, Piece, Recording } from "./types";

const alphabetical = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

const publicRecordings = <T extends { recordings?: Recording[] }>(rows: T[]) =>
  rows.map((row) => ({ ...row, recordings: row.recordings?.map(({ youtubeStartFrom, spotifyStartFrom, ...r }) => r) }));

/** Orders excerpts by movement, then by the first bar or rehearsal mark. */
function placeInWork(e: Excerpt) {
  const movement = NUMERALS.indexOf(/\b[IVX]+\b/.exec(e.movement ?? "")?.[0] ?? "") + 1;
  const start = e.location?.startsWith("Beginning") ? 0 : Number(/\d+/.exec(e.location ?? "")?.[0] ?? 999);
  return movement * 1000 + start;
}

// scripts/check-data.mjs checks these files before every build.
/** In the order of the excerpts page: composer, work, then place in the work. */
export const excerpts = publicRecordings(excerptData as unknown as Excerpt[]).toSorted(
  (a, b) =>
    alphabetical(indexName(a.composer), indexName(b.composer)) || alphabetical(a.work, b.work) || placeInWork(a) - placeInWork(b),
);
export const pieces = publicRecordings(repertoireData as unknown as Piece[]);
export const auditions = auditionData as unknown as Audition[];

export const excerptSummaries: ExcerptSummary[] = excerpts.map(
  ({ id, composer, work, movement, name, location, instrument, frequency, listCount, skills }) => ({
    id, composer, work, movement, name, location, instrument, frequency, listCount, skills,
  }),
);

export const auditionsAskingFor = (excerptId: string) =>
  auditions.filter((a) => a.repertoire?.some((r) => r.excerptIds?.includes(excerptId)));

function linksFor(r: AuditionPiece) {
  const found = [...(r.excerptIds ?? []), ...(r.relatedIds ?? [])].flatMap((id) => excerpts.find((e) => e.id === id) ?? []);
  if (found.length > 1) {
    return found.map((e) => ({ href: `/excerpts/${e.id}`, label: e.name || e.movement || e.work }));
  }
  if (found.length === 1) {
    return [{ href: `/excerpts/${found[0].id}`, label: r.excerptIds ? "Study this excerpt" : "From the same work" }];
  }
  return pieces.some((p) => p.id === r.repertoireId)
    ? [{ href: `/repertoire#r-${r.repertoireId}`, label: "About this piece" }]
    : [];
}

export const auditionViews: AuditionView[] = auditions.map((a) => ({
  ...a,
  repertoire: (a.repertoire ?? []).map((r) => ({
    title: [r.composer, r.work].filter(Boolean).join(", "),
    detail: r.detail,
    type: r.type,
    links: linksFor(r),
  })),
}));
