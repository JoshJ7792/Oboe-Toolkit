import Link from "next/link";
import { ComposerIndex } from "@/components/composer-index";
import { capitalize, placeOf, together, unique } from "@/lib/format";
import type { ExcerptSummary } from "@/lib/types";

/** Every excerpt on one page: oboe, then English horn, each by composer. */
export function ExcerptList({ excerpts }: { excerpts: ExcerptSummary[] }) {
  const instruments = unique(excerpts.map((e) => e.instrument)).sort().reverse();
  return instruments.map((instrument) => (
    <section key={instrument} className="part">
      <h2>{capitalize(instrument)}</h2>
      <div className="columns">
        <ComposerIndex heading="h3" items={excerpts.filter((e) => e.instrument === instrument)}>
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
