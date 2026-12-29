"use client";

import Link from "next/link";
import { Browse } from "@/components/browse";
import { ExternalLink } from "@/components/external-link";
import { Facts } from "@/components/facts";
import { OpenFromAddress } from "@/components/open-from-address";
import { eventName, eventWhen } from "@/lib/calendar";
import { dueDates, ENTRY, seasonNote, whenOf } from "@/lib/festival-text";
import { longDate, matches } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import type { FestivalEntry, FestivalView } from "@/lib/types";
import { SaveFestival } from "./save-festival";

export function FestivalList({ festivals }: { festivals: FestivalView[] }) {
  return (
    <Browse
      items={festivals}
      search={(f, q) => matches(q, [f.name, f.place, f.year, f.teachers.map((t) => t.name)])}
      filters={[
        {
          name: "entry", label: "How you get in", all: "Any way",
          options: Object.entries(ENTRY).map(([value, label]) => ({ value, label })),
          test: (f, v) => f.entry === (v as FestivalEntry),
        },
        {
          name: "for", label: "Cost and age", all: "All",
          options: [{ value: "free", label: "No tuition to pay" }, { value: "under18", label: "Takes players under 18" }],
          test: (f, v) => (v === "free" ? !!f.tuitionFree : !!f.under18),
        },
      ]}
    >
      {(found) => (
        <>
          <div className="group festival-list">{found.map((f) => <FestivalEntryRow key={f.id} festival={f} />)}</div>
          <OpenFromAddress />
        </>
      )}
    </Browse>
  );
}

function FestivalEntryRow({ festival: f }: { festival: FestivalView }) {
  const { left, closed } = dueDates(f, useNow());
  return (
    <details id={f.id}>
      <summary>
        <div>
          <h2>{f.name}</h2>
          <div className="soft">{f.place}</div>
          {f.teachers.length > 0 && <div>{f.teachers.map((t) => t.name).join(", ")}</div>}
        </div>
        <div className="side">{whenOf(f)}<br />{f.cost}<br />{closed ? "Applications closed" : ENTRY[f.entry]}</div>
      </summary>
      <div className="open">
        {f.about && <p>{f.about}</p>}
        <Facts
          rows={[
            ["Dates", whenOf(f)],
            ["About the dates", f.start && f.datesNote],
            ["Not posted yet", f.missing?.join(", ")],
            ...left.map((e): [string, string] => [eventName(e), eventWhen(e)]),
            ["Applications", closed && "Closed"],
            ["How to apply", f.apply],
            ["Ages and level", f.ages],
          ]}
        />
        {f.teachers.length > 0 && (
          <div>
            <h3>Oboe teachers</h3>
            <ul className="rows">
              {f.teachers.map((t) => (
                <li className="row" key={t.id}>
                  <div><Link href={`/festivals/teachers#${t.id}`}>{t.name}</Link><div className="soft">{t.role}</div></div>
                  <div className="side">{[t.note, seasonNote(t.season, f.year)].filter(Boolean).join(", ")}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
        {f.teachersNote && <p className="soft">{f.teachersNote}</p>}
        <div>
          <h3>Cost</h3>
          {f.costs ? <Facts rows={f.costs} /> : <p>{f.cost}</p>}
        </div>
        {f.costNote && <p className="soft">{f.costNote}</p>}
        {f.auditions.map((a) => (
          <p key={a.id}><Link className="more" href={`/auditions#p-${a.id}`}>What to play{a.label && `: ${a.label}`}</Link></p>
        ))}
        <SaveFestival id={f.id} name={f.name} />
        <div className="links">
          <ExternalLink href={f.pageUrl}>Festival page</ExternalLink>
          <ExternalLink href={f.costUrl}>Where the costs are posted</ExternalLink>
          <ExternalLink href={f.teachersUrl}>Where the teachers are listed</ExternalLink>
        </div>
        <p className="soft">Checked {longDate(f.checked)}</p>
      </div>
    </details>
  );
}
