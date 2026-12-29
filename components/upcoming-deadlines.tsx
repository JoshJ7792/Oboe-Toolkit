"use client";

import Link from "next/link";
import { isOpen } from "@/lib/calendar";
import { capitalize, longDate } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import type { Audition } from "@/lib/types";

const SHOWN = 3;

/** The next few dates to apply by, for the home page. */
export function UpcomingDeadlines({ auditions }: { auditions: Audition[] }) {
  const now = useNow();
  const next = now
    ? auditions
        .filter((a) => isOpen(a, now))
        .sort((a, b) => a.deadline!.localeCompare(b.deadline!))
        .slice(0, SHOWN)
    : [];
  if (now && !next.length) return <p>No application deadlines are coming up.</p>;
  return (
    <ul className="next-dates">
      {next.map((a) => (
        <li key={a.id}>
          <Link href={`/auditions#p-${a.id}`}>
            {/* The year goes without saying for the next few. */}
            <time dateTime={a.deadline}>{longDate(a.deadline!).split(",")[0]}</time>
            <h3>{a.organization}</h3>
            <p className="soft">{a.position || capitalize(a.kind)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
