"use client";

import { Browse } from "@/components/browse";
import { ExcerptRow } from "@/components/excerpt-row";
import { byLastName, capitalize, matches, unique } from "@/lib/format";
import { usePracticeList } from "@/lib/practice-list";
import type { ExcerptSummary } from "@/lib/types";

export function ExcerptList({ excerpts }: { excerpts: ExcerptSummary[] }) {
  const saved = usePracticeList();
  return (
    <Browse
      items={excerpts}
      search={(e, q) => matches(q, [e.composer, e.work, e.movement, e.name, e.instrument, e.skills])}
      filters={[
        {
          name: "composer", label: "Composer", all: "All composers",
          options: unique(excerpts.map((e) => e.composer)).sort(byLastName).map((c) => ({ value: c, label: c })),
          test: (e, v) => e.composer === v,
        },
        {
          name: "skill", label: "What it tests", all: "Anything",
          options: unique(excerpts.flatMap((e) => e.skills ?? [])).sort().map((s) => ({ value: s, label: capitalize(s) })),
          test: (e, v) => !!e.skills?.includes(v),
        },
        {
          name: "instrument", label: "Instrument", all: "All",
          options: unique(excerpts.map((e) => e.instrument)).map((i) => ({ value: i, label: capitalize(i) })),
          test: (e, v) => e.instrument === v,
        },
      ]}
      toggle={{
        name: "mine",
        label: "My practice list",
        test: (e) => saved.includes(e.id),
        empty: saved.length
          ? "Nothing on your practice list matches these filters."
          : "Your practice list is empty. Open an excerpt and choose “Add to practice list”.",
      }}
    >
      {(found) => <ul className="rows">{found.map((e) => <ExcerptRow key={e.id} excerpt={e} />)}</ul>}
    </Browse>
  );
}
