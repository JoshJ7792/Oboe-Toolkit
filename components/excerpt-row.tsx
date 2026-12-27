"use client";

import Link from "next/link";
import { capitalize, howOften, placeOf, together } from "@/lib/format";
import { usePracticeList } from "@/lib/practice-list";
import type { ExcerptSummary } from "@/lib/types";

export function ExcerptRow({ excerpt: e }: { excerpt: ExcerptSummary }) {
  const saved = usePracticeList().includes(e.id);
  return (
    <li>
      <Link className="row" href={`/excerpts/${e.id}`}>
        <div>
          <h3>{e.composer}, {together(e.work)}</h3>
          <div className="soft">{placeOf(e)}</div>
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
