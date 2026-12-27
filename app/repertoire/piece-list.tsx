"use client";

import { Browse } from "@/components/browse";
import { ExternalLink } from "@/components/external-link";
import { Facts } from "@/components/facts";
import { OpenFromAddress } from "@/components/open-from-address";
import { Recordings } from "@/components/recordings";
import { byLastName, capitalize, CATEGORIES, matches, PERIODS } from "@/lib/format";
import type { Piece } from "@/lib/types";

export function PieceList({ pieces }: { pieces: Piece[] }) {
  return (
    <Browse
      items={pieces}
      search={(p, q) => matches(q, [p.composer, p.title, p.category])}
      filters={[
        {
          name: "category", label: "Type", all: "All types",
          options: Object.entries(CATEGORIES).map(([value, label]) => ({ value, label })),
          test: (p, v) => p.category === v,
        },
        {
          name: "period", label: "Period", all: "All periods",
          options: PERIODS.map((p) => ({ value: p, label: capitalize(p) })),
          test: (p, v) => p.period === v,
        },
      ]}
    >
      {(found) => (
        <>
          {Object.entries(CATEGORIES).map(([category, label]) => {
            const group = found
              .filter((p) => p.category === category)
              .sort((a, b) => byLastName(a.composer, b.composer) || (a.year ?? 0) - (b.year ?? 0));
            return group.length > 0 && (
              <div className="group" key={category}>
                <h2>{label}</h2>
                {group.map((p) => <PieceEntry key={p.id} piece={p} />)}
              </div>
            );
          })}
          <OpenFromAddress />
        </>
      )}
    </Browse>
  );
}

function PieceEntry({ piece: p }: { piece: Piece }) {
  return (
    <details id={`r-${p.id}`}>
      <summary>
        <div><h3>{p.title}</h3><div className="soft">{p.composer}{p.dates && ` (${p.dates})`}</div></div>
        <div className="side">{p.yearText || p.year}</div>
      </summary>
      <div className="open">
        {p.note && <p>{p.note}</p>}
        <Facts
          rows={[
            ["For", capitalize(p.forces)],
            ["Key", p.key],
            ["Movements", p.movements?.length ? p.movements.map((m, i) => <div key={i}>{m}</div>) : null],
            ["Length", p.minutes && `About ${p.minutes} minutes`],
            ["Period", capitalize(p.period)],
            ["Level", capitalize(p.level)],
          ]}
        />
        {!!p.unverified?.length && <p className="soft">Not yet confirmed: {p.unverified.join("; ")}.</p>}
        {!!p.recordings?.length && <Recordings recordings={p.recordings} />}
        <div className="links">
          <ExternalLink href={p.scoreUrl}>Score{p.scoreSource && ` on ${p.scoreSource}`}</ExternalLink>
          {p.sources?.filter((s) => s.url !== p.scoreUrl).map((s, i) => <ExternalLink key={i} href={s.url}>{s.title}</ExternalLink>)}
        </div>
      </div>
    </details>
  );
}
