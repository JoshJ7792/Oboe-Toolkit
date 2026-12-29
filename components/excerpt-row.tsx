"use client";

import Link from "next/link";
import { howOften, placeOf, together } from "@/lib/format";
import { partNames, partsOf } from "@/lib/parts";
import { usePracticeList } from "@/lib/practice-list";
import type { ExcerptSummary } from "@/lib/types";

export function ExcerptRow({ excerpt: e }: { excerpt: ExcerptSummary }) {
  const saved = usePracticeList().includes(e.id);
  const parts = partNames(partsOf(e));
  return (
    <li>
      <Link className="row" href={`/excerpts/${e.id}`}>
        <div>
          <h3>{e.composer}, {together(e.work)}</h3>
          <div className="soft">{placeOf(e)}</div>
        </div>
        <div className="side">
          {parts !== "Oboe 1" && <div>{parts}</div>}
          <div>{howOften(e)}</div>
          {saved && <div>On your practice list</div>}
        </div>
      </Link>
    </li>
  );
}
