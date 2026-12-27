import type { ReactNode } from "react";
import { byLastName, indexName, plain, unique } from "@/lib/format";

const letterOf = (composer: string) => plain(indexName(composer))[0].toUpperCase();

/** A list grouped by composer from A to Z, with a bar that jumps to a letter. */
export function ComposerIndex<T extends { composer: string }>({ items, children }: { items: T[]; children: (items: T[]) => ReactNode }) {
  const composers = unique(items.map((i) => i.composer)).sort(
    (a, b) => byLastName(a, b) || indexName(a).localeCompare(indexName(b), "en"),
  );
  const letters = unique(composers.map(letterOf));
  return (
    <>
      {letters.length > 1 && (
        <nav className="letters" aria-label="Jump to a composer’s last initial">
          {letters.map((l) => <a key={l} href={`#letter-${l}`}>{l}</a>)}
        </nav>
      )}
      {letters.map((l) => (
        <div key={l} id={`letter-${l}`} className="letter">
          {composers.filter((c) => letterOf(c) === l).map((c) => (
            <section key={c} className="composer">
              <h2>{indexName(c)}</h2>
              <div>{children(items.filter((i) => i.composer === c))}</div>
            </section>
          ))}
        </div>
      ))}
    </>
  );
}
