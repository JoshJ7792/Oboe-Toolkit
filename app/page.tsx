import Link from "next/link";
import { ExcerptRow } from "@/components/excerpt-row";
import { HomeSearch } from "@/components/home-search";
import { OboePhoto } from "@/components/oboe-photo";
import { Page } from "@/components/page";
import { PlayButton } from "@/components/play-button";
import { SheetImage } from "@/components/sheet-image";
import { UpcomingDeadlines } from "@/components/upcoming-deadlines";
import { auditions, excerpts, excerptSummaries, pieces } from "@/lib/data";
import { byImportance, howOften, placeOf, together } from "@/lib/format";
import { oboistLine, playerFor } from "@/lib/listen";
import "./home.css";

export const ensureStatic = "navigation";

const ranked = excerptSummaries.toSorted(byImportance);
/** The excerpt auditions ask for most, among those whose part can be shown here. */
const featured = ranked.flatMap(({ id }) => excerpts.find((e) => e.id === id && e.music?.some((m) => m.kind === "part" && m.image)) ?? [])[0];
const others = ranked.filter((e) => e.id !== featured.id).slice(0, 3);

const MORE = [
  { href: "/repertoire", title: "Solo repertoire", about: `${pieces.length} concertos, sonatas and other pieces` },
  { href: "/scores", title: "Scores and parts", about: "Complete music for excerpts and solos" },
  { href: "/auditions/mock", title: "Mock audition", about: "A real list, one excerpt at a time" },
  { href: "/repair", title: "The Oboe", about: "Every fingering and adjustment screw in 3D" },
];

function Featured() {
  const parts = featured.music!.filter((m) => m.kind === "part" && m.image);
  const recordings = (featured.recordings ?? []).filter(playerFor);
  // One that can start at the solo is better than one that can't.
  const recording = recordings.find((r) => playerFor(r)!.start.at !== undefined) ?? recordings[0];
  const href = `/excerpts/${featured.id}`;
  return (
    <article className="featured">
      <header>
        <div>
          <h2>{together(featured.work)}</h2>
          <p>{featured.composer}. {placeOf(featured)}</p>
        </div>
        <p className="soft">The excerpt auditions ask for most: {howOften(featured).replace("On", "on")}</p>
      </header>
      <SheetImage
        pages={parts.map((m) => ({ src: `/${m.image}`, alt: m.imageAlt || m.label, width: m.imageWidth, height: m.imageHeight }))}
        index={0}
        sizes="(max-width: 1340px) 92vw, 1240px"
      />
      <div className="actions">
        {recording && (
          <>
            <PlayButton track={{ title: `${featured.composer}, ${featured.work}`, detail: placeOf(featured), href, recording }} />
            <span className="soft">{[recording.performers, oboistLine(recording), recording.year].filter(Boolean).join(", ")}</span>
          </>
        )}
        <Link href={href}>Study this excerpt</Link>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <Page>
      <div className="home">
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
        <section className="band">
          <Featured />
          <ul className="rows">{others.map((e) => <ExcerptRow key={e.id} excerpt={e} />)}</ul>
          <Link className="more" href="/excerpts">See all {excerpts.length} excerpts</Link>
        </section>
        <section className="band dates">
          <h2>Next deadlines</h2>
          <UpcomingDeadlines
            auditions={auditions
              .filter((a) => a.deadline)
              .map(({ id, organization, kind, year, position, deadline, deadlineTime, deadlineZone }) => ({
                id, organization, kind, year, position, deadline, deadlineTime, deadlineZone,
              }))}
          />
          <Link className="more" href="/calendar">See every deadline</Link>
        </section>
        <nav className="band also" aria-label="More on this site">
          <ul>
            {MORE.map((m) => (
              <li key={m.href}><Link href={m.href}><span>{m.title}</span><span>{m.about}</span></Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </Page>
  );
}
