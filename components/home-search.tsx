"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CATEGORIES, closest, lastName, matches, together, unique } from "@/lib/format";
import { partsOf } from "@/lib/parts";
import { hideKeyboard, scrollToElement } from "@/lib/scroll";
import type { Audition, ExcerptSummary, Piece } from "@/lib/types";
import { ExcerptRow } from "./excerpt-row";

type Props = {
  excerpts: ExcerptSummary[];
  pieces: Pick<Piece, "id" | "composer" | "title" | "category">[];
  auditions: (Pick<Audition, "id" | "organization" | "position" | "place" | "year"> & { works: string[] })[];
  /** Oboists who teach at summer festivals. */
  teachers: { id: string; name: string; festivals: string }[];
  /** Whether there is a teacher to take lessons with. */
  lessons: boolean;
};

const SHOWN = 8;

const LESSONS = { href: "/lessons", title: "Private lessons", about: "Find a teacher, online or in person", words: "lesson teacher study learn tutor reeds" };

/** Everything the cards above the search don't lead to. */
const ELSEWHERE = [["/repertoire", "Solo pieces"], ["/scores", "Full scores and parts"], ["/calendar", "Application deadlines"], ["/festivals", "Summer festivals"]];

/** Pages that a search for a task, such as "fingering" or "deadline", should find. */
const PAGES = [
  { href: "/repair", title: "The Oboe", about: "Fingerings for every note, and the adjustment screws", words: "fingering chart notes flat sharp keys 3d repair adjusting" },
  { href: "/auditions/mock", title: "Mock audition", about: "Draws a short list and stops you like a real panel", words: "practice round excerpts" },
  { href: "/scores", title: "Score library", about: "Complete parts and scores", words: "sheet music pdf imslp download" },
  { href: "/festivals", title: "Summer festivals and camps", about: "Who teaches there, dates, costs and how you get in", words: "summer program camp masterclass tuition no audition" },
  { href: "/festivals/teachers", title: "Find a teacher", about: "See which festivals and camps an oboist teaches at", words: "festival professor faculty study with" },
  { href: "/calendar", title: "Deadline calendar", about: "Application deadlines and audition dates", words: "due apply festivals" },
];

export function HomeSearch({ excerpts, pieces, auditions, teachers, lessons }: Props) {
  const [text, setText] = useState("");
  const results = useRef<HTMLElement>(null);
  const query = text.trim();
  const found = query
    ? {
        excerpts: excerpts.filter((e) => matches(query, [e.composer, e.work, e.movement, e.name, e.instrument, partsOf(e).map((p) => [p, p === "Oboe 2" && "second oboe"]), e.skills])),
        pages: [...(lessons ? [LESSONS] : []), ...PAGES].filter((p) => matches(query, [p.title, p.about, p.words])),
        teachers: teachers.filter((t) => matches(query, [t.name])),
        pieces: pieces.filter((p) => matches(query, [p.composer, p.title, p.category])),
        auditions: auditions.filter((a) => matches(query, [a.organization, a.position, a.place, a.year, a.works])),
      }
    : null;
  const total = found ? found.excerpts.length + found.pieces.length + found.auditions.length + found.teachers.length + found.pages.length : 0;
  const nothing = found && !total;
  const meant = nothing && closest(query, unique([...excerpts, ...pieces].map((p) => lastName(p.composer)).concat(teachers.map((t) => lastName(t.name)))));

  return (
    <>
      <section className="home-find band">
        <h2 id="find">Looking for something else?</h2>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            hideKeyboard();
            scrollToElement(results.current);
          }}
        >
          <label>
            Type a composer, piece or audition
            <input type="search" placeholder="Try Brahms" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
        </form>
        {/* The links make way for the results. */}
        {!found && (
          <nav aria-labelledby="find">
            <ul className="links">{ELSEWHERE.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </nav>
        )}
        <p className="hidden" role="status">{found && !nothing && `${total} ${total === 1 ? "result" : "results"}`}</p>
      </section>
      <section className="band" ref={results} hidden={!found}>
        {nothing && (
          <p role="status">
            Nothing matches “{query}”. {meant
              ? <>Did you mean <button type="button" className="text" onClick={() => setText(meant)}>{meant}</button>?</>
              : "Try a composer’s last name."}
          </p>
        )}
        {found && !nothing && (
          <div className="cols">
            {found.excerpts.length > 0 && (
              <div>
                <h2>Excerpts</h2>
                <ul className="rows">{found.excerpts.map((e) => <ExcerptRow key={e.id} excerpt={e} />)}</ul>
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
                {found.pieces.length > SHOWN && <Link className="more" href={`/repertoire?q=${encodeURIComponent(query)}`}>See all {found.pieces.length} pieces</Link>}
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
                {found.auditions.length > SHOWN && <Link className="more" href={`/auditions?q=${encodeURIComponent(query)}`}>See all {found.auditions.length} auditions</Link>}
              </div>
            )}
            {found.teachers.length > 0 && (
              <div>
                <h2>Teachers at summer festivals</h2>
                <ul className="rows">
                  {found.teachers.slice(0, SHOWN).map((t) => (
                    <li key={t.id}><Link className="row" href={`/festivals/teachers#${t.id}`}><div><h3>{t.name}</h3><div className="soft">{t.festivals}</div></div></Link></li>
                  ))}
                </ul>
              </div>
            )}
            {found.pages.length > 0 && (
              <div>
                <h2>Tools</h2>
                <ul className="rows">
                  {found.pages.map((p) => (
                    <li key={p.href}><Link className="row" href={p.href}><div><h3>{p.title}</h3><div className="soft">{p.about}</div></div></Link></li>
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
