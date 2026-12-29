import excerptData from "@/data/excerpts.json";
import repertoireData from "@/data/repertoire.json";
import auditionData from "@/data/audition-packets.json";
import { indexName, placeOf, unique } from "./format";
import { longListFrom, pieceFrom, sheetsFor, type MusicFor } from "./mock-audition";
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
  ({ id, composer, work, movement, name, location, instrument, part, frequency, listCount, skills }) => ({
    id, composer, work, movement, name, location, instrument, part, frequency, listCount, skills,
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

/** The real lists long enough for a mock audition, newest first. One posted again unchanged appears once. */
export const mockLists = auditions
  .toSorted((a, b) => b.year - a.year || alphabetical(a.organization, b.organization))
  .filter((a, i, all) => !all.slice(0, i).some((b) => b.organization === a.organization && JSON.stringify(b.repertoire) === JSON.stringify(a.repertoire)))
  .flatMap((a) => longListFrom(a, excerpts, new Set(pieces.map((p) => p.id))) ?? []);

/** Links for solos, pages for excerpts. */
export const mockMusic: MusicFor = Object.fromEntries([
  ...pieces.filter((p) => p.scoreUrl || p.music).map((p) => {
    const set = sheetsFor({ work: p.title, music: p.music });
    return [`/repertoire#r-${p.id}`, { ...set, link: set.link ?? p.scoreUrl }];
  }),
  ...excerpts.map((e) => [`/excerpts/${e.id}`, sheetsFor(e)]),
]);

export const mockPieces = excerptSummaries.map((e) => pieceFrom(e, placeOf(e)));

/** Splits what an audition asks for into what everyone plays and what a player can leave out. */
function askedOf(a: Audition) {
  const horn = (id: string) => excerpts.some((e) => e.id === id && e.instrument === "english horn");
  const asked = (a.repertoire ?? []).flatMap((r) => (r.excerptIds ?? []).map((id) => ({ id, extra: /\boptional\b/i.test(r.detail ?? "") || (!!a.separateLists && horn(id)) })));
  const ids = (extra: boolean) => unique(asked.filter((x) => x.extra === extra && excerpts.some((e) => e.id === x.id)).map((x) => x.id));
  const excerptIds = ids(false);
  return { excerptIds, extraIds: ids(true).filter((id) => !excerptIds.includes(id)) };
}

export const auditionViews: AuditionView[] = auditions.map((a) => ({
  ...a,
  mock: mockLists.some((l) => l.id === a.id),
  ...askedOf(a),
  repertoire: (a.repertoire ?? []).map((r) => ({
    title: [r.composer, r.work].filter(Boolean).join(", "),
    detail: r.detail,
    type: r.type,
    links: linksFor(r),
  })),
}));
