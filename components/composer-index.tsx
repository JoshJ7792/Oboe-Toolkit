import type { ReactNode } from "react";
import { byLastName, indexName, unique } from "@/lib/format";

/** A list grouped by composer, in order of last name. */
export function ComposerIndex<T extends { composer: string }>({ items, heading: Heading, children }: { items: T[]; heading: "h2" | "h3"; children: (items: T[]) => ReactNode }) {
  const composers = unique(items.map((i) => i.composer)).sort(
    (a, b) => byLastName(a, b) || indexName(a).localeCompare(indexName(b), "en"),
  );
  return composers.map((c) => (
    <section key={c} className="composer">
      <Heading>{indexName(c)}</Heading>
      <div>{children(items.filter((i) => i.composer === c))}</div>
    </section>
  ));
}
