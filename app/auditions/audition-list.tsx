"use client";

import Link from "next/link";
import { Browse } from "@/components/browse";
import { ExternalLink } from "@/components/external-link";
import { Facts } from "@/components/facts";
import { OpenFromAddress } from "@/components/open-from-address";
import { eventName, eventsFrom, eventWhen, isOpen } from "@/lib/calendar";
import { capitalize, longDate, matches, unique } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import type { AuditionView } from "@/lib/types";
import { PracticeAll } from "./practice-all";

const byName = (a: AuditionView, b: AuditionView) => a.organization.localeCompare(b.organization, "en");

export function AuditionList({ auditions }: { auditions: AuditionView[] }) {
  const now = useNow();
  // Until the visitor's clock is known, every audition with a deadline counts, so few entries move once it is.
  const open = (a: AuditionView) => (now ? isOpen(a, now) : !!a.deadline);
  const years = unique(auditions.map((a) => a.year)).sort((a, b) => b - a);
  return (
    <Browse
      items={auditions}
      search={(a, q) => matches(q, [a.organization, a.position, a.place, a.year, a.repertoire.map((r) => r.title)])}
      filters={[
        {
          name: "kind", label: "Type", all: "All types",
          options: unique(auditions.map((a) => a.kind)).sort().map((k) => ({ value: k, label: capitalize(k) })),
          test: (a, v) => a.kind === v,
        },
        {
          name: "year", label: "Year", all: "All years",
          options: years.map((y) => ({ value: String(y), label: String(y) })),
          test: (a, v) => String(a.year) === v,
        },
      ]}
    >
      {(found) => {
        const groups = [
          { title: "Open for applications", list: found.filter(open).sort((a, b) => a.deadline!.localeCompare(b.deadline!) || byName(a, b)) },
          ...years.map((y) => ({ title: String(y), list: found.filter((a) => a.year === y && !open(a)).sort(byName) })),
        ];
        return (
          <>
            {groups.filter((g) => g.list.length).map((g) => (
              <div className="group" key={g.title}>
                <h2>{g.title}</h2>
                {g.list.map((a) => <AuditionEntry key={a.id} audition={a} />)}
              </div>
            ))}
            <OpenFromAddress />
          </>
        );
      }}
    </Browse>
  );
}

function AuditionEntry({ audition: a }: { audition: AuditionView }) {
  const now = useNow();
  let status = capitalize(a.kind);
  if (a.deadline && !now) status = `Deadline ${longDate(a.deadline)}`;
  else if (a.deadline && now) status = isOpen(a, now) ? `Apply by ${longDate(a.deadline)}` : "Applications closed";
  return (
    <details id={`p-${a.id}`}>
      <summary>
        <div><h3>{a.organization}</h3><div className="soft">{[a.position, a.place].filter(Boolean).join(", ")}</div></div>
        <div className="side">{status}</div>
      </summary>
      <div className="open">
        <Facts
          rows={[
            ["Season", a.season],
            ...eventsFrom([a]).map((e): [string, string] => [eventName(e), eventWhen(e)]),
            ...(a.missingDates ?? []).map((d): [string, string] => [d, "Not posted yet"]),
          ]}
        />
        {a.repertoire.length ? (
          <ul className="rows">
            {a.repertoire.map((r, i) => (
              <li key={i} className="row">
                <div><b>{r.title}</b><div className="soft">{r.detail}</div></div>
                <div className="side">
                  {r.links.length
                    ? r.links.map((l) => <div key={l.href}><Link href={l.href}>{l.label}</Link></div>)
                    : capitalize(r.type)}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="soft">No repertoire list on file for this one.</p>
        )}
        {a.excerptIds.length + a.extraIds.length > 0 && <PracticeAll ids={a.excerptIds} extra={a.extraIds} of={[a.organization, a.position, a.year].filter(Boolean).join(", ")} />}
        {a.mock && <p><Link className="more" href={`/auditions/mock?list=${a.id}`}>Run a mock audition from this list</Link></p>}
        {a.notes && <p>{a.notes}</p>}
        <div className="links">
          <ExternalLink href={a.packetUrl}>Open the packet</ExternalLink>
          <ExternalLink href={a.repertoireListUrl}>Repertoire list (PDF)</ExternalLink>
          <ExternalLink href={a.pageUrl}>Audition page</ExternalLink>
          {a.datesUrl !== a.pageUrl && <ExternalLink href={a.datesUrl}>Where the dates are posted</ExternalLink>}
        </div>
        {a.checked && <p className="soft">Links checked {longDate(a.checked)}</p>}
      </div>
    </details>
  );
}
