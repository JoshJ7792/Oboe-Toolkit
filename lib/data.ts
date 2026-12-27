import excerptData from "@/data/excerpts.json";
import repertoireData from "@/data/repertoire.json";
import auditionData from "@/data/audition-packets.json";
import { byImportance } from "./format";
import type { Audition, AuditionPiece, AuditionView, Excerpt, ExcerptSummary, Piece } from "./types";

// scripts/check-data.mjs checks these files before every build.
export const excerpts = (excerptData as unknown as Excerpt[]).toSorted(byImportance);
export const pieces = repertoireData as unknown as Piece[];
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
