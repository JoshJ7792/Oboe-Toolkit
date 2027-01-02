import { lastName } from "./format.ts";
import type { Excerpt } from "./types";

// What search engines show for a page. People type "brahms violin concerto oboe solo", not keys and opus numbers,
// so titles leave those out and say which instrument the page is for.

type Named = Pick<Excerpt, "composer" | "work" | "movement" | "name" | "instrument" | "part">;

/** "Violin Concerto in D major, Op. 77" as "Violin Concerto". Nicknames in brackets stay. */
export const shortWork = (work: string) =>
  work.replace(/,? (?:Op|BWV|K|D|M)\.? ?\d+[a-z]?(?: No\. \d+)?/g, "").replace(/ in [A-G](?:-flat|-sharp)? (?:major|minor)/, "");

/** The movement when it has a number, or else the name oboists know the solo by. */
const which = (e: Named) => (/^[IVX]+\. /.test(e.movement ?? "") ? e.movement : (e.name ?? e.movement));

export function excerptTitle(e: Named) {
  const player = e.instrument === "english horn" ? "English horn" : e.part === "Oboe 2" ? "second oboe" : "oboe";
  return [`${lastName(e.composer)} ${shortWork(e.work)}: ${player} excerpt`, which(e)].filter(Boolean).join(", ");
}

/** Names only what the page really has. */
export function excerptDescription(e: Excerpt) {
  const has = [
    e.music?.length && "sheet music",
    e.recordings?.length && "recordings",
    (e.strategies?.length || e.pitfalls?.length) ? "practice advice" : e.focus?.length && "what to focus on",
  ].filter((x) => typeof x === "string");
  const list = has.length > 1 ? `${has.slice(0, -1).join(", ")} and ${has.at(-1)}` : has[0];
  const player = e.instrument === "english horn" ? "English horn" : "Oboe";
  return [list && `${player} excerpt with ${list}.`, e.context].filter(Boolean).join(" ");
}
