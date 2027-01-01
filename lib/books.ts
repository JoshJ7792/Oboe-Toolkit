import type { Line } from "./follow";
import { capitalize } from "./format";
import type { Book, Stave } from "./music-stand";
import type { Music, ScoreFile } from "./types";

/** The scans of one edition as a book for the music stand. `staves` finds the player's own line by image file name. */
export function bookOfScans(title: string, scans: Music[], player?: string, staves: Record<string, Stave[]> = {}, lines: Record<string, Line[]> = {}): Book {
  const [{ image, source, rights, url }] = scans;
  const own = (m: Music) => staves[m.image!.replace("sheet/", "")];
  return {
    id: image!, title, source, rights, url, player: scans.some(own) ? player : undefined,
    pages: scans.map((m, i) => ({
      src: `/${m.image}`,
      alt: (m.imageAlt || m.label) + (scans.length > 1 ? `, page ${i + 1} of ${scans.length}` : ""),
      width: m.imageWidth ?? 1900,
      height: m.imageHeight ?? 2400,
      staves: own(m),
      lines: lines[m.image!.replace("sheet/", "")],
    })),
  };
}

/** The complete parts and scores that this site can open itself. */
export const booksOfFiles = (files: ScoreFile[]): Book[] => files.filter((s) => s.pdf).map((s) => ({
  id: s.file, title: `Complete: ${s.label}`, source: capitalize(s.edition), url: s.url, pdf: s.pdf,
  rights: s.license?.includes("/licenses/") ? s.license : undefined,
}));
