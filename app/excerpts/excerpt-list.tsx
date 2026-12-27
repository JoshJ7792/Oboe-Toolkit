"use client";

import Link from "next/link";
import { Browse } from "@/components/browse";
import { ComposerIndex } from "@/components/composer-index";
import { capitalize, howOften, matches, placeOf, unique } from "@/lib/format";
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
          name: "instrument", label: "Instrument", all: "All", buttons: true,
          options: unique(excerpts.map((e) => e.instrument)).sort().reverse().map((i) => ({ value: i, label: capitalize(i) })),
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
      {(found) => (
        <ComposerIndex items={found}>
          {(byComposer) => unique(byComposer.map((e) => e.work)).map((work) => (
            <div key={work} className="work-entry">
              <h3>{work}</h3>
              <ul>
                {byComposer.filter((e) => e.work === work).map((e) => (
                  <li key={e.id}>
                    <Link href={`/excerpts/${e.id}`}>
                      {placeOf(e)}
                    </Link>
                    <span className="soft">
                      {[e.instrument !== "oboe" && capitalize(e.instrument), howOften(e), saved.includes(e.id) && "On your practice list"]
                        .filter(Boolean).join(", ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </ComposerIndex>
      )}
    </Browse>
  );
}
