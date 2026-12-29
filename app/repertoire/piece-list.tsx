"use client";

import { useEffect, useRef, useState } from "react";
import { Browse } from "@/components/browse";
import { ComposerIndex } from "@/components/composer-index";
import { ExternalLink } from "@/components/external-link";
import { Facts } from "@/components/facts";
import { OpenFromAddress } from "@/components/open-from-address";
import { RandomPlayer } from "@/components/random-player";
import { Recordings } from "@/components/recordings";
import { ScoreFiles } from "@/components/score-files";
import { StandMusic } from "@/components/stand-music";
import { booksOfFiles } from "@/lib/books";
import { capitalize, CATEGORIES, matches, together } from "@/lib/format";
import { onOpenPiece } from "@/lib/open-piece";
import { scrollToElement } from "@/lib/scroll";
import type { Piece, ScoreFile } from "@/lib/types";
import { EraIndex } from "./era-index";

type PieceWithFiles = Piece & { files: ScoreFile[] };

const trackOf = (p: Piece) => ({ title: `${p.composer}, ${p.title}`, href: `/repertoire#r-${p.id}` });

export function PieceList({ pieces }: { pieces: PieceWithFiles[] }) {
  const [opened, setOpened] = useState("");
  useEffect(() => onOpenPiece(open), []);
  function open(id: string) {
    // Clears any filters, which could be hiding the piece, but keeps the order.
    const sort = new URLSearchParams(window.location.search).get("sort");
    window.history.replaceState(null, "", `/repertoire${sort ? `?${new URLSearchParams({ sort })}` : ""}#r-${id}`);
    setOpened(id);
  }
  const byComposer = (items: PieceWithFiles[], heading: "h2" | "h3") => (
    <ComposerIndex heading={heading} items={items}>
      {(sameComposer) => sameComposer
        .toSorted((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }))
        .map((p) => <PieceEntry key={p.id} piece={p} heading={heading === "h2" ? "h3" : "h4"} show={p.id === opened} onShown={() => setOpened("")} />)}
    </ComposerIndex>
  );
  return (
    <>
      <div className="band random-band">
        <RandomPlayer
          noun="concerto"
          onOpen={open}
          choices={pieces.filter((p) => p.category === "concerto" && p.recordings?.length).map((p) => ({
            ...trackOf(p), id: p.id, recordings: p.recordings!,
          }))}
        />
      </div>
      <Browse
        items={pieces}
        search={(p, q) => matches(q, [p.composer, p.title, p.category, p.period])}
        filters={[
          {
            name: "category", label: "Type", all: "All", buttons: true,
            options: Object.entries(CATEGORIES).map(([value, label]) => ({ value, label })),
            test: (p, v) => p.category === v,
          },
        ]}
        sort={{ usual: "Composer", options: [{ value: "era", label: "Era" }] }}
      >
        {(found, sort) => (
          <>
            {sort === "era"
              ? <EraIndex items={found}>{(inEra) => byComposer(inEra, "h3")}</EraIndex>
              : byComposer(found, "h2")}
            <OpenFromAddress />
          </>
        )}
      </Browse>
    </>
  );
}

const CATEGORY_OF_ONE: Record<string, string> = {
  concerto: "Concerto", sonata: "Sonata", solo: "Solo oboe", "with piano": "With piano", chamber: "Chamber music", "english horn": "English horn",
};

function PieceEntry({ piece: p, heading: Heading, show, onShown }: { piece: PieceWithFiles; heading: "h3" | "h4"; show: boolean; onShown: () => void }) {
  const entry = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!show) return;
    entry.current!.open = true;
    entry.current!.querySelector("summary")!.focus({ preventScroll: true });
    scrollToElement(entry.current);
    onShown();
  }, [show, onShown]);
  return (
    <details id={`r-${p.id}`} ref={entry}>
      <summary>
        <Heading>{together(p.title)}</Heading>
        <div className="side">
          {p.files.length > 0 && <span className="tag has-score">Sheet music</span>}
          {[CATEGORY_OF_ONE[p.category], p.yearText || p.year].filter(Boolean).join(", ")}
        </div>
      </summary>
      <div className="open">
        <div className={p.recordings?.length ? "with-recordings" : undefined}>
          {!!p.recordings?.length && <Recordings recordings={p.recordings} of={trackOf(p)} />}
          <div className="open-facts">
            {p.note && <p>{p.note}</p>}
            {p.files.length > 0 && (
              <StandMusic music={{ title: `${p.composer}, ${p.title}`, books: booksOfFiles(p.files), tracks: p.recordings?.map((recording) => ({ ...trackOf(p), recording })) }}>
                <ScoreFiles files={p.files} of={`${p.composer}, ${p.title}`} />
              </StandMusic>
            )}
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
          </div>
        </div>
        <div className="links">
          <ExternalLink href={p.scoreUrl}>Score{p.scoreSource && ` on ${p.scoreSource}`}</ExternalLink>
          {p.sources?.filter((s) => s.url !== p.scoreUrl).map((s, i) => <ExternalLink key={i} href={s.url}>{s.title}</ExternalLink>)}
        </div>
      </div>
    </details>
  );
}
