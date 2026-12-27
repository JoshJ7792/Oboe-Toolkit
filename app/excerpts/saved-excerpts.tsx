"use client";

import { ExcerptRow } from "@/components/excerpt-row";
import { usePracticeList } from "@/lib/practice-list";
import type { ExcerptSummary } from "@/lib/types";

/** The visitor's practice list, shown once there is something on it. */
export function SavedExcerpts({ excerpts }: { excerpts: ExcerptSummary[] }) {
  const saved = usePracticeList();
  const mine = excerpts.filter((e) => saved.includes(e.id));
  if (!mine.length) return null;
  return (
    <section className="part">
      <h2>My practice list</h2>
      <ul className="rows">{mine.map((e) => <ExcerptRow key={e.id} excerpt={e} />)}</ul>
    </section>
  );
}
