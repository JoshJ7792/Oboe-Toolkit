import data from "@/data/follow.json";
import type { Line, Timing } from "./follow";
import type { Recording } from "./types";

type Followed = { recordings?: Recording[]; timings?: Record<string, Timing> };

/** Where each bar is printed, by image file name. scripts/check-data.mjs checks the file before every build. */
export const lines = data.lines as Record<string, Line[]>;

/** Our own recordings of an excerpt, and when its bars are heard in any recording. */
export const followed = (excerptId: string): Followed => (data.excerpts as Record<string, Followed>)[excerptId] ?? {};
