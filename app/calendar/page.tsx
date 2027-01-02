import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { auditions } from "@/lib/data";
import { DeadlineCalendar } from "./deadline-calendar";
import { NotPostedYet } from "./not-posted-yet";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Oboe audition calendar: deadlines and dates",
  description: "Application deadlines and audition dates for oboists at orchestras and summer festivals, with a calendar feed to subscribe to.",
};

export default function CalendarPage() {
  return (
    <Page>
      <PageHead title="Deadline calendar">
        Application deadlines and audition dates for orchestras and festivals. Always confirm a date with the
        organization before you rely on it.
      </PageHead>
      <section className="band">
        {/* The calendar never shows repertoire, so it isn't sent to the browser. */}
        <DeadlineCalendar auditions={auditions.map((a) => ({ ...a, repertoire: undefined }))} />
        <NotPostedYet
          auditions={auditions.filter((a) => a.missingDates?.length).map((a) => ({
            year: a.year,
            row: (
              <li key={a.id} className="row">
                <div>
                  <h3><Link href={`/auditions#p-${a.id}`}>{a.organization}</Link></h3>
                  <div className="soft">{a.position}</div>
                  <div>{a.missingDates!.join(", ")}</div>
                </div>
                <div className="side"><ExternalLink href={a.datesUrl || a.pageUrl}>Check their page</ExternalLink></div>
              </li>
            ),
          }))}
        />
        <p className="soft credit">
          Many of the orchestra openings were found through{" "}
          <ExternalLink href="https://orchestraplan.com">OrchestraPLAN</ExternalLink>, then checked on each
          organization’s own page.
        </p>
      </section>
    </Page>
  );
}
