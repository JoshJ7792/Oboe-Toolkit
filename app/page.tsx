import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { OboePhoto } from "@/components/oboe-photo";
import { Page } from "@/components/page";
import { UpcomingDeadlines } from "@/components/upcoming-deadlines";
import { accountsOpen } from "@/lib/accounts";
import { auditions, excerptSummaries, pieces } from "@/lib/data";
import { festivalPeople } from "@/lib/festivals";
import { AllExcerpts } from "./excerpts/all-excerpts";
import "./home.css";

export const ensureStatic = "navigation";

const MORE = [
  { href: "/repertoire", title: "Solo repertoire", about: `${pieces.length} concertos, sonatas and other pieces` },
  { href: "/scores", title: "Scores and parts", about: "Complete music for excerpts and solos" },
  { href: "/auditions/mock", title: "Mock audition", about: "A real list, one excerpt at a time" },
  { href: "/repair", title: "The Oboe", about: "Every fingering and adjustment screw in 3D" },
  ...(accountsOpen ? [{ href: "/newsletter", title: "Newsletter", about: "New auditions and deadlines, by email" }] : []),
];

export default function Home() {
  return (
    <Page>
      <div className="home">
        <HomeSearch
          excerpts={excerptSummaries}
          teachers={festivalPeople.map((p) => ({ id: p.id, name: p.name, festivals: p.festivals.map((f) => f.name).join(", ") }))}
          pieces={pieces.map(({ id, composer, title, category }) => ({ id, composer, title, category }))}
          auditions={auditions.map(({ id, organization, position, place, year, repertoire }) => ({
            id, organization, position, place, year,
            works: (repertoire ?? []).map((r) => `${r.composer ?? ""} ${r.work}`),
          }))}
        >
          <OboePhoto />
        </HomeSearch>
        <AllExcerpts />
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
