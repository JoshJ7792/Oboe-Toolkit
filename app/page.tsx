import Link from "next/link";
import { ExcerptRow } from "@/components/excerpt-row";
import { HomeSearch } from "@/components/home-search";
import { OboePhoto } from "@/components/oboe-photo";
import { Page } from "@/components/page";
import { UpcomingDeadlines } from "@/components/upcoming-deadlines";
import { auditions, excerptSummaries, pieces } from "@/lib/data";
import { byImportance, CATEGORIES } from "@/lib/format";

export const ensureStatic = "navigation";

export default function Home() {
  return (
    <Page>
      <HomeSearch
        excerpts={excerptSummaries}
        pieces={pieces.map(({ id, composer, title, category }) => ({ id, composer, title, category }))}
        auditions={auditions.map(({ id, organization, position, place, year, repertoire }) => ({
          id, organization, position, place, year,
          works: (repertoire ?? []).map((r) => `${r.composer ?? ""} ${r.work}`),
        }))}
      >
        <OboePhoto />
      </HomeSearch>
      <section className="band cols">
        <div>
          <h2>Excerpts to know first</h2>
          <ul className="rows">{excerptSummaries.toSorted(byImportance).slice(0, 6).map((e) => <ExcerptRow key={e.id} excerpt={e} />)}</ul>
          <div className="links">
            <Link href="/excerpts">See all excerpts</Link>
            <Link href="/auditions/mock">Run a mock audition</Link>
          </div>
        </div>
        <div>
          <UpcomingDeadlines
            auditions={auditions
              .filter((a) => a.deadline)
              .map(({ id, organization, kind, year, position, deadline, deadlineTime, deadlineZone }) => ({
                id, organization, kind, year, position, deadline, deadlineTime, deadlineZone,
              }))}
          />
        </div>
      </section>
      <section className="band wood">
        <h2>Solo repertoire</h2>
        <div className="kinds">
          {Object.entries(CATEGORIES).map(([category, label]) => (
            <Link key={category} href={`/repertoire?category=${encodeURIComponent(category)}`}>
              <b>{pieces.filter((p) => p.category === category).length}</b>
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </section>
    </Page>
  );
}
