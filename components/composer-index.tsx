"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { byLastName, indexName, plain, unique } from "@/lib/format";
import { scrollToElement } from "@/lib/scroll";

const letterOf = (composer: string) => plain(indexName(composer))[0].toUpperCase();

/** A list grouped by composer from A to Z, with a bar that jumps to a letter. */
export function ComposerIndex<T extends { composer: string }>({ items, children }: { items: T[]; children: (items: T[]) => ReactNode }) {
  const composers = unique(items.map((i) => i.composer)).sort(
    (a, b) => byLastName(a, b) || indexName(a).localeCompare(indexName(b), "en"),
  );
  const letters = unique(composers.map(letterOf));
  const shown = letters.join("");
  const list = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState("");

  // Marks the letter whose composers are just under the bar.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: "-25% 0px -74% 0px" },
    );
    for (const section of list.current!.children) observer.observe(section);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <>
      {letters.length > 1 && (
        <nav className="letters" aria-label="Jump to a composer’s last initial">
          {letters.map((l) => (
            <button
              key={l}
              type="button"
              aria-current={current === `letter-${l}` || undefined}
              onClick={() => scrollToElement(list.current?.querySelector(`#letter-${l}`))}
            >
              {l}
            </button>
          ))}
        </nav>
      )}
      <div ref={list}>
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
      </div>
    </>
  );
}
