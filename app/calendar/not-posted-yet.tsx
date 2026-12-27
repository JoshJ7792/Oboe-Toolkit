"use client";

import type { ReactNode } from "react";
import { useNow } from "@/lib/use-now";

/** Lists auditions from this year on whose dates aren't out. */
export function NotPostedYet({ auditions }: { auditions: { year: number; row: ReactNode }[] }) {
  const now = useNow();
  const waiting = auditions.filter((a) => !now || a.year >= now.getFullYear());
  if (!waiting.length) return null;
  return (
    <div className="group">
      <h2>Not posted yet</h2>
      <ul className="rows">{waiting.map((a) => a.row)}</ul>
    </div>
  );
}
