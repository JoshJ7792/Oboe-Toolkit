"use client";

import Link from "next/link";
import { ExcerptRow } from "@/components/excerpt-row";
import { together } from "@/lib/format";
import { removeFromPractice, usePracticeList } from "@/lib/practice-list";
import type { ExcerptSummary } from "@/lib/types";

/** The visitor's practice list, shown once there is something on it. */
export function SavedExcerpts({ excerpts }: { excerpts: ExcerptSummary[] }) {
  const saved = usePracticeList();
  const mine = excerpts.filter((e) => saved.includes(e.id));
  if (!mine.length) return null;
  return (
    <section className="part">
      <h2>My practice list</h2>
      <ul className="rows">
        {mine.map((e) => (
          <ExcerptRow key={e.id} excerpt={e}>
            <button type="button" className="text" onClick={() => removeFromPractice([e.id])}>
              Remove<span className="hidden"> {e.composer}, {together(e.work)} from your practice list</span>
            </button>
          </ExcerptRow>
        ))}
      </ul>
      <Link className="more" href="/auditions/mock?list=practice">Play a mock audition from this list</Link>
    </section>
  );
}
