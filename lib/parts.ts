import type { Excerpt } from "./types";

/** The chairs an audition can ask for, in score order. */
export const PARTS = ["Oboe 1", "Oboe 2", "English horn"] as const;
export type Part = (typeof PARTS)[number];

/** Which parts an excerpt is for. The chorale in Brahms's Haydn Variations is asked of both oboes. */
export function partsOf(e: Pick<Excerpt, "instrument" | "part">): Part[] {
  if (e.instrument === "english horn") return ["English horn"];
  const named = PARTS.filter((p) => p !== "English horn" && e.part?.includes(p));
  return named.length ? named : ["Oboe 1"];
}

/** "Oboe 1 and 2" */
export const partNames = (parts: Part[]) => parts.join(" and ").replace("and Oboe ", "and ");
