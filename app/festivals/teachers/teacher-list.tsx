"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Browse } from "@/components/browse";
import { ENTRY, seasonNote, whenOf } from "@/lib/festival-text";
import { capitalize, matches } from "@/lib/format";
import type { FestivalPerson } from "@/lib/types";
import { SaveFestival } from "../save-festival";

export function TeacherList({ people }: { people: FestivalPerson[] }) {
  return (
    <Browse
      items={people}
      search={(p, q) => matches(q, [p.name, p.role, p.festivals.map((f) => [f.name, f.place])])}
      filters={[{
        name: "entry", label: "Teaches somewhere with", all: "Any way in",
        options: [{ value: "open", label: "No audition" }, { value: "easier", label: "No audition, or references only" }],
        test: (p, v) => p.festivals.some((f) => f.entry === "open" || (v === "easier" && f.entry === "application")),
      }]}
    >
      {(found) => (
        <div className="group">
          {found.map((p) => <Person key={p.id} person={p} />)}
          <FocusFromAddress />
        </div>
      )}
    </Browse>
  );
}

/** Moves to the person named after the # in the address, which a link inside the site doesn't do by itself. */
function FocusFromAddress() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const person = id && document.getElementById(id);
    if (!person) return;
    person.scrollIntoView({ block: "start" });
    person.focus({ preventScroll: true });
  }, []);
  return null;
}

function Person({ person: p }: { person: FestivalPerson }) {
  return (
    <section className="composer" id={p.id} tabIndex={-1} aria-label={p.name}>
      <div><h2>{p.name}</h2><p className="soft">{p.role}</p></div>
      <ul className="rows">
        {p.festivals.map((f) => (
          <li className="row" key={f.id}>
            <div>
              <h3><Link href={`/festivals#${f.id}`}>{f.name}</Link></h3>
              <div className="soft">{f.place}. {whenOf(f)}. {f.cost}.</div>
              <div>{[ENTRY[f.entry], f.note, seasonNote(f.season, Number(f.id.slice(-4)))].filter(Boolean).map((s) => capitalize(s)).join(". ")}</div>
            </div>
            <div className="side"><SaveFestival id={f.id} name={f.name} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
