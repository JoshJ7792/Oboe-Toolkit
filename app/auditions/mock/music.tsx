import Image from "next/image";
import { Fragment, useRef } from "react";
import { ExternalLink } from "@/components/external-link";
import { licenseIn } from "@/lib/license";
import { capitalize, together } from "@/lib/format";
import { pagesFor, type MockPiece, type MusicFor, type SheetSet } from "@/lib/mock-audition";

export const musicOf = (piece: MockPiece, music: MusicFor) => piece.study.flatMap((s) => (music[s.href] ? pagesFor(piece, music[s.href]) : []));
export const hasPages = (piece: MockPiece, music: MusicFor) => musicOf(piece, music).some((set) => set.pages.length > 0);

/** "Oboe 2: II, mm. 19-26" */
export const passage = (p: MockPiece) =>
  [p.part ?? (p.instrument === "oboe" ? "" : capitalize(p.instrument)), p.detail].filter(Boolean).join(": ");

const KINDS = { part: "Part", score: "Full score", reduction: "Reduced score" };

/** The printed music for one piece, or where to find it. */
export function PieceMusic({ piece, music }: { piece: MockPiece; music: MusicFor }) {
  const sets = musicOf(piece, music);
  const shown = sets.filter((s) => s.pages.length);
  if (!shown.length) return <p className="own-part">Use your own part for this one. <PartLinks sets={sets} /></p>;
  return sets.map((set) => (
    <div key={set.name} className="sheets">
      <p className="soft">
        {[sets.length > 1 && set.name, set.kind && KINDS[set.kind], set.source].filter(Boolean).join(". ")}<Credit rights={set.rights} />
        {!set.pages.length && <>. Use your own part. <PartLinks sets={[set]} /></>}
      </p>
      {set.pages.map((p, i) => (
        <Fragment key={p.src}>
          {/* When both oboes have a page and the list doesn't say which to play, say whose is whose. */}
          {p.part && set.pages.some((other) => other.part !== p.part) && set.pages[i - 1]?.part !== p.part && <p className="soft">{p.part}</p>}
          <Image src={p.src} alt={p.alt} width={p.width} height={p.height} loading="eager" sizes="(max-width: 1000px) 100vw, 1000px" />
        </Fragment>
      ))}
    </div>
  ));
}

/** A Creative Commons scan has to name its license wherever it appears, and say that it was changed. */
function Credit({ rights }: { rights?: string }) {
  const license = licenseIn(rights);
  return license && <>, <ExternalLink href={license.url}>{license.name}</ExternalLink>{/cropped/.test(rights!) && ", cropped"}</>;
}

export function PartLinks({ sets }: { sets: SheetSet[] }) {
  return sets.map((s) => <ExternalLink key={s.name} href={s.link}>{sets.length > 1 ? `Find the music: ${s.name}` : "Find the music"}</ExternalLink>);
}

/** All the music for a round in the order it will be asked for, to warm up with or to print. */
export function Booklet({ pieces, music }: { pieces: MockPiece[]; music: MusicFor }) {
  const booklet = useRef<HTMLElement>(null);
  const print = async () => {
    // A page that hasn't loaded would print blank.
    await Promise.allSettled([...booklet.current!.querySelectorAll("img")].map((img) => img.decode()));
    window.print();
  };
  return (
    <section ref={booklet} className="booklet" aria-label="The music in order">
      <p className="print"><button type="button" onClick={print}>Print the music</button></p>
      <ol>
        {pieces.map((p, i) => (
          <li key={p.id}>
            <h3>{i + 1}. {together(p.title)}</h3>
            <p className="soft">{passage(p)}</p>
            <PieceMusic piece={p} music={music} />
          </li>
        ))}
      </ol>
    </section>
  );
}
