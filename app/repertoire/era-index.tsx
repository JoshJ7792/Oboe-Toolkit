import type { ReactNode } from "react";
import { capitalize, PERIODS } from "@/lib/format";
import { scrollToElement } from "@/lib/scroll";

const idOf = (period: string) => `era-${period.replace(" ", "-")}`;

function goTo(period: string) {
  const heading = document.getElementById(idOf(period));
  heading?.focus({ preventScroll: true });
  scrollToElement(heading);
}

/** A list grouped by era, from the earliest, with a way to jump to each one. */
export function EraIndex<T extends { period: string }>({ items, children }: { items: T[]; children: (items: T[]) => ReactNode }) {
  const eras = PERIODS.map((period) => ({ period, pieces: items.filter((i) => i.period === period) })).filter((e) => e.pieces.length);
  return (
    <>
      {eras.length > 1 && (
        <nav className="eras" aria-label="Jump to an era">
          {eras.map(({ period, pieces }) => (
            <button key={period} type="button" onClick={() => goTo(period)}>{capitalize(period)} <span className="soft">{pieces.length}</span></button>
          ))}
        </nav>
      )}
      {eras.map(({ period, pieces }) => (
        <section key={period} className="era">
          <h2 id={idOf(period)} tabIndex={-1}>{capitalize(period)}</h2>
          {children(pieces)}
        </section>
      ))}
    </>
  );
}
