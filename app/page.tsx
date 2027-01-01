import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { OboePhoto } from "@/components/oboe-photo";
import { Page } from "@/components/page";
import { Rings } from "@/components/rings";
import { UpcomingDeadlines } from "@/components/upcoming-deadlines";
import { accountsOpen } from "@/lib/accounts";
import { auditions, excerptSummaries, pieces } from "@/lib/data";
import { festivalPeople } from "@/lib/festivals";
import { teachers } from "@/lib/teachers";
import { AllExcerpts } from "./excerpts/all-excerpts";
import "./home.css";

export const ensureStatic = "navigation";

/** What the site holds, room by room. Lessons join once there is a teacher to show. */
const ROOMS = [
  {
    title: "Music",
    about: "What to play, with the page in front of you",
    links: [["/excerpts", "Orchestral excerpts"], ["/repertoire", "Solo repertoire"], ["/scores", "Scores and parts"]],
  },
  {
    title: "Auditions",
    about: "What they ask for, and when it’s due",
    links: [["/auditions", "Audition lists"], ["/calendar", "Deadlines"], ["/auditions/mock", "Mock audition"], ...(accountsOpen ? [["/newsletter", "Newsletter"]] : [])],
  },
  {
    title: "Study",
    about: "Who to learn from, and where",
    links: [...(teachers.length ? [["/lessons", "Private lessons"]] : []), ["/festivals", "Summer festivals"], ["/festivals/teachers", "Festival teachers"]],
  },
  {
    title: "The Oboe",
    about: "How the instrument works, in 3D",
    links: [["/repair", "Fingerings and screws"]],
  },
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
        <nav className="band rooms" aria-labelledby="rooms">
          <Rings />
          <h2 id="rooms">A home for oboists</h2>
          <p>Music, auditions and teachers, all in one place.</p>
          <ul>
            {ROOMS.map((room, i) => (
              <li className="card" key={room.title}>
                <span className="number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{room.title}</h3>
                <p>{room.about}</p>
                <ul>{room.links.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Page>
  );
}
