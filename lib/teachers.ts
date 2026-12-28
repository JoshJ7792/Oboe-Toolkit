import teacherData from "@/data/teachers.json";
import type { Teacher } from "./types";

/** Drafts show while developing, or in a build made with SHOW_DRAFTS=1. The public site leaves them out. */
export const showDrafts = process.env.NODE_ENV === "development" || process.env.SHOW_DRAFTS === "1";

export const teachers = (teacherData as Teacher[]).filter((t) => showDrafts || !t.draft);

/** Where to go to ask about a piece. With one teacher that is their form, already filled in. */
export function lessonLink(piece: string) {
  if (!teachers.length) return undefined;
  return teachers.length === 1 ? `/lessons/${teachers[0].id}?piece=${encodeURIComponent(piece)}` : "/lessons";
}
