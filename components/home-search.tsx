"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { CATEGORIES, matches, together } from "@/lib/format";
import { scrollToElement } from "@/lib/scroll";
import type { Audition, ExcerptSummary, Piece } from "@/lib/types";
import { ExcerptRow } from "./excerpt-row";

type Props = {
  excerpts: ExcerptSummary[];
  pieces: Pick<Piece, "id" | "composer" | "title" | "category">[];
  auditions: (Pick<Audition, "id" | "organization" | "position" | "place" | "year"> & { works: string[] })[];
  children: ReactNode;
};

const SHOWN = 8;

export function HomeSearch({ excerpts, pieces, auditions, children }: Props) {
  const [text, setText] = useState("");
  const results = useRef<HTMLElement>(null);
  const query = text.trim();
  const found = query
    ? {
        excerpts: excerpts.filter((e) => matches(query, [e.composer, e.work, e.movement, e.name, e.instrument, e.skills])),
        pieces: pieces.filter((p) => matches(query, [p.composer, p.title, p.category])),
        auditions: auditions.filter((a) => matches(query, [a.organization, a.position, a.place, a.year, a.works])),
      }
    : null;
  const total = found ? found.excerpts.length + found.pieces.length + found.auditions.length : 0;
  const nothing = found && !found.excerpts.length && !found.pieces.length && !found.auditions.length;

  return (
    <>
      <section className={found ? "hero band searching" : "hero band"}>
        <h1>Excerpts, repertoire and audition lists for oboists</h1>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            scrollToElement(results.current);
          }}
        >
          <label>
            Find a composer, piece or audition
            <input type="search" placeholder="Try Brahms" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
        </form>
        {/* The oboe makes way for the results, which would otherwise start off the screen on a phone. */}
        <div hidden={!!found}>{children}</div>
        <p className="hidden" role="status">{found && !nothing && `${total} ${total === 1 ? "result" : "results"}`}</p>
      </section>
      <section className="band" ref={results} hidden={!found}>
        {nothing && <p role="status">Nothing matches “{query}”. Try a composer’s last name.</p>}
        {found && !nothing && (
          <div className="cols">
            {found.excerpts.length > 0 && (
              <div>
                <h2>Excerpts</h2>
                <ul className="rows">{found.excerpts.slice(0, SHOWN).map((e) => <ExcerptRow key={e.id} excerpt={e} />)}</ul>
              </div>
            )}
            {found.pieces.length > 0 && (
              <div>
                <h2>Repertoire</h2>
                <ul className="rows">
                  {found.pieces.slice(0, SHOWN).map((p) => (
                    <li key={p.id}>
                      <Link className="row" href={`/repertoire#r-${p.id}`}>
                        <h3>{p.composer}, {together(p.title)}</h3>
                        <div className="side">{CATEGORIES[p.category]}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {found.auditions.length > 0 && (
              <div>
                <h2>Auditions</h2>
                <ul className="rows">
                  {found.auditions.slice(0, SHOWN).map((a) => (
                    <li key={a.id}>
                      <Link className="row" href={`/auditions#p-${a.id}`}>
                        <div><h3>{a.organization}</h3><div className="soft">{a.position}</div></div>
                        <div className="side">{a.year}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
