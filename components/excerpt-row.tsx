"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { howOften, placeOf, together } from "@/lib/format";
import { partNames, partsOf } from "@/lib/parts";
import { usePracticeList } from "@/lib/practice-list";
import type { ExcerptSummary } from "@/lib/types";

/** `children` is a button beside the link, for the practice list itself. */
export function ExcerptRow({ excerpt: e, children }: { excerpt: ExcerptSummary; children?: ReactNode }) {
  const saved = usePracticeList().includes(e.id);
  const parts = partNames(partsOf(e));
  return (
    <li className={children ? "saved-row" : undefined}>
      <Link className="row" href={`/excerpts/${e.id}`}>
        <div>
          <h3>{e.composer}, {together(e.work)}</h3>
          <div className="soft">{placeOf(e)}</div>
        </div>
        <div className="side">
          {parts !== "Oboe 1" && <div>{parts}</div>}
          <div>{howOften(e)}</div>
          {saved && !children && <div>On your practice list</div>}
        </div>
      </Link>
      {children}
    </li>
  );
}
