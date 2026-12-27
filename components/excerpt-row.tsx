"use client";

import Link from "next/link";
import { capitalize, howOften } from "@/lib/format";
import { usePracticeList } from "@/lib/practice-list";
import type { ExcerptSummary } from "@/lib/types";

export function ExcerptRow({ excerpt: e }: { excerpt: ExcerptSummary }) {
  const saved = usePracticeList().includes(e.id);
  return (
    <li>
      <Link className="row" href={`/excerpts/${e.id}`}>
        <div>
          <h3>{e.composer}, {e.work}</h3>
          <div className="soft">{[e.movement, e.name, e.location].filter(Boolean).join(", ")}</div>
        </div>
        <div className="side">
          {e.instrument !== "oboe" && <div>{capitalize(e.instrument)}</div>}
          <div>{howOften(e)}</div>
          {saved && <div>On your practice list</div>}
        </div>
      </Link>
    </li>
  );
}
