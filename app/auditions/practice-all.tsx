"use client";

import Link from "next/link";
import { useState } from "react";
import { addToPractice, removeFromPractice, usePracticeList } from "@/lib/practice-list";

type Props = {
  ids: string[];
  /** Excerpts the player can leave out, such as optional English horn. They get a button of their own. */
  extra: string[];
  /** Names the audition for screen readers. */
  of: string;
};

const count = (n: number, kind: string) => (n === 1 ? `1 ${kind}excerpt` : `${n} ${kind}excerpts`);

/** Puts every excerpt an audition asks for on the practice list, or takes them off again. */
export function PracticeAll({ ids, extra, of }: Props) {
  return (
    <div className="practice-all">
      {ids.length > 0 && <AddAll ids={ids} of={of} kind="" />}
      {/* Everything a list leaves up to the player that has a page here is for English horn. */}
      {extra.length > 0 && <AddAll ids={extra} of={of} kind="English horn " />}
      <span className="soft">Only pieces with an excerpt page here can be added.</span>
    </div>
  );
}

function AddAll({ ids, of, kind }: { ids: string[]; of: string; kind: string }) {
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

  let label = `Add ${missing.length === ids.length ? count(ids.length, kind) : missing.length === 1 ? `the other ${kind}excerpt` : `the other ${count(missing.length, kind)}`} to my practice list`;
  if (all) label = added.length ? "Undo" : `Take ${ids.length === 1 ? "it" : "them"} off`;
  return (
    <>
      <button type="button" onClick={change}>{label}<span className="hidden">: {of}</span></button>
      <span role="status">
        {all && <>{ids.length === 1 ? `The ${kind}excerpt is` : `All ${count(ids.length, kind)} are`} on <Link href="/excerpts">your practice list</Link>.</>}
      </span>
    </>
  );
}
