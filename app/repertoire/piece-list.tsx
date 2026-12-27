"use client";

import { Browse } from "@/components/browse";
import { ComposerIndex } from "@/components/composer-index";
import { ExternalLink } from "@/components/external-link";
import { Facts } from "@/components/facts";
import { OpenFromAddress } from "@/components/open-from-address";
import { Recordings } from "@/components/recordings";
import { capitalize, CATEGORIES, matches } from "@/lib/format";
import type { Piece } from "@/lib/types";

export function PieceList({ pieces }: { pieces: Piece[] }) {
  return (
    <Browse
      items={pieces}
      search={(p, q) => matches(q, [p.composer, p.title, p.category])}
      filters={[
        {
          name: "category", label: "Type", all: "All", buttons: true,
          options: Object.entries(CATEGORIES).map(([value, label]) => ({ value, label })),
          test: (p, v) => p.category === v,
        },
      ]}
    >
      {(found) => (
        <>
          <ComposerIndex heading="h2" items={found}>
            {(byComposer) => byComposer
              .toSorted((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }))
              .map((p) => <PieceEntry key={p.id} piece={p} />)}
          </ComposerIndex>
          <OpenFromAddress />
        </>
      )}
    </Browse>
  );
}

const CATEGORY_OF_ONE: Record<string, string> = {
  concerto: "Concerto", sonata: "Sonata", solo: "Solo oboe", "with piano": "With piano", chamber: "Chamber music", "english horn": "English horn",
};

function PieceEntry({ piece: p }: { piece: Piece }) {
  return (
    <details id={`r-${p.id}`}>
      <summary>
        <h3>{p.title}</h3>
        <div className="side">{[CATEGORY_OF_ONE[p.category], p.yearText || p.year].filter(Boolean).join(", ")}</div>
      </summary>
      <div className="open">
        {p.note && <p>{p.note}</p>}
        <Facts
          rows={[
            ["Composer", [p.composer, p.dates].filter(Boolean).join(", ")],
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
