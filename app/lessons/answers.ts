import type { Meet } from "@/lib/match-teachers";

export type Picked = { meet?: Meet; area?: string; elsewhere?: boolean; city?: string; often?: string; level?: string; reeds?: boolean };
export type Step = "meet" | "place" | "often" | "level" | "reeds" | "result" | "all";
export type Progress = { picked: Picked; step: Step };

// Kept outside the page, so going back from a teacher shows the same suggestion. It is gone once the site is closed.
let last: Progress = { picked: {}, step: "meet" };

export const lastProgress = () => last;

export function remember(progress: Progress) {
  last = progress;
}
