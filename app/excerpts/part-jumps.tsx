"use client";

import { scrollToElement } from "@/lib/scroll";

/** Goes straight to one part's excerpts, because the first oboe's fill several screens. */
export function PartJumps({ parts }: { parts: { id: string; name: string }[] }) {
  const show = (id: string) => {
    const heading = document.getElementById(id);
    scrollToElement(heading);
    heading?.focus({ preventScroll: true });
  };
  return (
    <p className="part-jumps">
      {parts.map((p) => <button key={p.id} type="button" onClick={() => show(p.id)}>{p.name}</button>)}
    </p>
  );
}
