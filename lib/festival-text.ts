// Words about festivals that the pages and the downloaded document share.
import { eventsFrom, isDue, isOver } from "./calendar.ts";
import { longDate } from "./format.ts";
import type { FestivalEntry, FestivalView } from "./types";

export const ENTRY: Record<FestivalEntry, string> = { open: "No audition", application: "References, no set audition", audition: "Audition" };

/** "June 11 to 18, 2027", or as much as is known. */
export function whenOf({ start, end, datesNote }: Pick<FestivalView, "start" | "end" | "datesNote">) {
  if (!start || !end) return datesNote?.replace(/\.$/, "") ?? "Dates not posted yet";
  const [from, to] = [longDate(start), longDate(end)];
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return `${from.replace(/, \d+$/, "")} to ${sameMonth ? to.replace(/^\w+ /, "") : to}`;
}

/** Everything still to send in, soonest first, and whether the last chance has gone. */
export function dueDates(festival: Pick<FestivalView, "dated">, now: Date | null) {
  const due = eventsFrom(festival.dated).filter(isDue);
  const left = now ? due.filter((e) => !isOver(e, now)) : due;
  return { left, closed: due.length > 0 && !left.length };
}

/** Says when a teacher's name doesn't come from this year's list. */
export const seasonNote = (season: number | undefined, year: number) =>
  season === undefined ? "list gives no year" : season === year ? "" : `${season} list`;
