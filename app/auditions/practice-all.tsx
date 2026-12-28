"use client";

import Link from "next/link";
import { useState } from "react";
import { addToPractice, removeFromPractice, usePracticeList } from "@/lib/practice-list";

const excerpts = (count: number) => (count === 1 ? "1 excerpt" : `${count} excerpts`);

/** Puts every excerpt an audition asks for on the practice list, or takes them off again. */
export function PracticeAll({ ids, of }: { ids: string[]; /** Names the audition for screen readers. */ of: string }) {
  const saved = usePracticeList();
  // Undo takes off only what the last tap added, not what was already on the list.
  const [added, setAdded] = useState<string[]>([]);
  const missing = ids.filter((id) => !saved.includes(id));
  const all = !missing.length;

  function change() {
    if (all) removeFromPractice(added.length ? added : ids);
    else addToPractice(missing);
    setAdded(all ? [] : missing);
  }

  let label = `Add ${missing.length === ids.length ? excerpts(ids.length) : missing.length === 1 ? "the other excerpt" : `the other ${missing.length}`} to my practice list`;
  if (all) label = added.length ? "Undo" : `Take ${ids.length === 1 ? "it" : "them"} off`;
  return (
    <div className="practice-all">
      <button type="button" onClick={change}>{label}<span className="hidden">: {of}</span></button>
      <span role="status">
        {all && <>{ids.length === 1 ? "The excerpt is" : `All ${excerpts(ids.length)} are`} on <Link href="/excerpts">your practice list</Link>.</>}
      </span>
      <span className="soft">Only pieces with an excerpt page here can be added.</span>
    </div>
  );
}
