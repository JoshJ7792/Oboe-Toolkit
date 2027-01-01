import oboeStaves from "@/data/oboe-staves.json";
import { bookOfScans } from "./books";
import { lines } from "./follow-data";
import { capitalize, unique } from "./format";
import type { Stave } from "./music-stand";
import type { Excerpt, Music } from "./types";

const ORDER = ["score", "reduction", "part"];

/** The printed music of an excerpt: everything there is, then the scans by edition, and each edition as a book. */
export function printedMusic(e: Excerpt) {
  const music = (e.music ?? []).toSorted((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  // The player's own part comes first, then what the rest of the orchestra has.
  const images = [...music.filter((m) => m.kind === "part"), ...music.filter((m) => m.kind !== "part")].filter((m) => m.image);
  // "Oboe 2 part (mm. 1-29)" is for another player than "Oboe 1 part (mm. 1-29)", so they aren't page 1 and page 2.
  const partOf = (m: Music) => (m.kind === "part" && /^.*? part\b/.exec(m.label)?.[0]) || "";
  const editionOf = (m: Music) => [m.kind, partOf(m), m.source, m.url].join(" ");
  const editions = unique(images.map(editionOf)).map((edition) => images.filter((m) => editionOf(m) === edition));
  const kinds = { part: `${capitalize(e.instrument)} part`, score: "Full score", reduction: "Reduced score" };
  const books = editions.map((pages) => bookOfScans(partOf(pages[0]) || kinds[pages[0].kind], pages, e.instrument === "english horn" ? "English horn" : "oboe", oboeStaves as unknown as Record<string, Stave[]>, lines));
  return { music, editions, books, kinds };
}
