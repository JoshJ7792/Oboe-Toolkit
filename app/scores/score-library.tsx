"use client";

import Link from "next/link";
import { Browse } from "@/components/browse";
import { ComposerIndex } from "@/components/composer-index";
import { ScoreFiles } from "@/components/score-files";
import { StandMusic } from "@/components/stand-music";
import { booksOfFiles } from "@/lib/books";
import { CATEGORIES, matches, together } from "@/lib/format";
import type { ScoreWork } from "@/lib/types";

export function ScoreLibrary({ works }: { works: ScoreWork[] }) {
  return (
    <Browse
      items={works}
      search={(w, q) => matches(q, [w.composer, w.title, CATEGORIES[w.type], w.files.map((f) => [f.kind, f.label, f.edition])])}
      filters={[
        {
          name: "type", label: "Music for", all: "All", buttons: true,
          options: Object.entries({ excerpt: "Orchestral excerpts", ...CATEGORIES })
            .filter(([value]) => works.some((w) => w.type === value))
            .map(([value, label]) => ({ value, label })),
          test: (w, v) => w.type === v,
        },
      ]}
    >
      {(found) => (
        <ComposerIndex heading="h2" items={found}>
          {(byComposer) => byComposer
            .toSorted((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }))
            .map((w) => (
              <article key={w.id} className="score-work">
                <h3>{together(w.title)}</h3>
                <StandMusic music={{ title: `${w.composer}, ${w.title}`, books: booksOfFiles(w.files), tracks: w.tracks }}>
                  <ScoreFiles files={w.files} of={`${w.composer}, ${w.title}`} />
                </StandMusic>
                <div className="links">{w.links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</div>
              </article>
            ))}
        </ComposerIndex>
      )}
    </Browse>
  );
}
