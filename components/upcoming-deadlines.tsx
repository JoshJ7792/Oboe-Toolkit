"use client";

import Link from "next/link";
import { isOpen } from "@/lib/calendar";
import { capitalize, longDate } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import type { Audition } from "@/lib/types";

export function UpcomingDeadlines({ auditions }: { auditions: Audition[] }) {
  const now = useNow();
  const next = now
    ? auditions
        .filter((a) => isOpen(a, now))
        .sort((a, b) => a.deadline!.localeCompare(b.deadline!))
        .slice(0, 6)
    : [];
  return (
    <>
      <h2>Upcoming deadlines</h2>
      {now && !next.length && <p className="empty">No application deadlines are coming up.</p>}
      <ul className="rows">
        {next.map((a) => (
          <li key={a.id}>
            <Link className="row" href={`/auditions#p-${a.id}`}>
              <div>
                <h3>{a.organization}</h3>
                <div className="soft">{a.position || capitalize(a.kind)}</div>
              </div>
              <div className="side">{longDate(a.deadline!)}</div>
            </Link>
          </li>
        ))}
      </ul>
      <Link className="more" href="/calendar">Open the deadline calendar</Link>
    </>
  );
}
