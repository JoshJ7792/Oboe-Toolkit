import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { HomeSearch } from "@/components/home-search";
import { OboePhoto } from "@/components/oboe-photo";
import { Page } from "@/components/page";
import { auditions, excerptSummaries, pieces } from "@/lib/data";
import { festivalPeople } from "@/lib/festivals";
import { SITE_NAME } from "@/lib/logo";
import { SITE_URL } from "@/lib/site";
import { teachers } from "@/lib/teachers";
import "./home.css";

export const ensureStatic = "navigation";

/** What most visitors come to do, in their own words. Each card goes to one place, so there is nothing to work out. */
const CARDS = [
  {
    href: "/excerpts",
    title: "Practice an orchestra solo",
    about: "The music, great recordings and practice advice, all in one place.",
    action: "Choose a solo",
  },
  {
    href: "/auditions",
    title: "Prepare for an audition",
    about: "What each audition asks you to play, and when to apply.",
    action: "See auditions",
  },
  // Lessons join once there is a teacher to show.
  ...(teachers.length
    ? [{
        href: "/lessons",
        title: "Take private lessons",
        about: "Answer a few quick questions to find a teacher, online or in person.",
        action: "Find a teacher",
      }]
    : []),
  {
    href: "/repair",
    title: "Learn the fingerings",
    about: "Pick any note and see which keys to press on a 3D oboe.",
    action: "Pick a note",
  },
];

export default function Home() {
  return (
    <Page>
      <JsonLd data={{ "@type": "WebSite", name: SITE_NAME, alternateName: ["Beyond Oboe", "beyondoboe.com"], url: `${SITE_URL}/` }} />
      <div className="home">
        <section className="welcome band">
          <OboePhoto />
          <h1>A home for oboists</h1>
          <p className="welcome-question" id="question">What would you like to do today?</p>
          <ul className="home-cards" aria-labelledby="question">
            {CARDS.map((card) => (
              <li key={card.href}>
                <Link className="card" href={card.href}>
                  <h2>{card.title}</h2>
                  <p>{card.about}</p>
                  <span className="action">
                    {card.action}
                    <svg viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5" /></svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <HomeSearch
          excerpts={excerptSummaries}
          lessons={teachers.length > 0}
          teachers={festivalPeople.map((p) => ({ id: p.id, name: p.name, festivals: p.festivals.map((f) => f.name).join(", ") }))}
          pieces={pieces.map(({ id, composer, title, category }) => ({ id, composer, title, category }))}
          auditions={auditions.map(({ id, organization, position, place, year, repertoire }) => ({
            id, organization, position, place, year,
            works: (repertoire ?? []).map((r) => `${r.composer ?? ""} ${r.work}`),
          }))}
        />
      </div>
    </Page>
  );
}
