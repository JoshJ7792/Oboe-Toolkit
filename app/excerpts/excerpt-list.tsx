import Link from "next/link";
import { ComposerIndex } from "@/components/composer-index";
import { placeOf, together, unique } from "@/lib/format";
import { PARTS, partsOf } from "@/lib/parts";
import type { ExcerptSummary } from "@/lib/types";
import { PartJumps } from "./part-jumps";

const idOf = (part: string) => `excerpts-${part.toLowerCase().replace(" ", "-")}`;

/** Every excerpt on one page: oboe 1, oboe 2, then English horn, each by composer. One for both oboes is under each. */
export function ExcerptList({ excerpts }: { excerpts: ExcerptSummary[] }) {
  return PARTS.map((part) => (
    <section key={part} className="part">
      <h2 id={idOf(part)} tabIndex={-1}>{part}</h2>
      {part === PARTS[0] && <PartJumps parts={PARTS.slice(1).map((p) => ({ id: idOf(p), name: `Go to ${p}` }))} />}
      <div className="columns">
        <ComposerIndex heading="h3" items={excerpts.filter((e) => partsOf(e).includes(part))}>
          {(byComposer) => unique(byComposer.map((e) => e.work)).map((work) => (
            <div key={work} className="work-entry">
              <h4>{together(work)}</h4>
              <ul>
                {byComposer.filter((e) => e.work === work).map((e) => (
                  <li key={e.id}><Link href={`/excerpts/${e.id}`}>{placeOf(e)}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </ComposerIndex>
      </div>
    </section>
  ));
}
