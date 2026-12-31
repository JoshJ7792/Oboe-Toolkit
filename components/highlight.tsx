"use client";

import { setHighlight, useHighlight } from "@/lib/highlight";
import type { Stave } from "@/lib/music-stand";

/** Colour over the player's own line. Goes inside a box that is exactly the size of the scan. */
export function Highlight({ staves }: { staves?: Stave[] }) {
  const on = useHighlight();
  if (!on || !staves?.length) return null;
  return (
    <svg className="own-line" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
      {staves.map(([left, right, atLeft, atRight, height]) => (
        <polygon key={atLeft} points={`${left},${atLeft} ${right},${atRight} ${right},${atRight + height} ${left},${atLeft + height}`} />
      ))}
    </svg>
  );
}

/** `player` is whose line it is, such as "oboe". */
export function HighlightButton({ player, className, short }: { player: string; className?: string; short?: boolean }) {
  const on = useHighlight();
  return <button type="button" className={className} aria-pressed={on} aria-label={`Highlight ${player}`} onClick={() => setHighlight(!on)}>{short ? "Highlight" : `Highlight ${player}`}</button>;
}
