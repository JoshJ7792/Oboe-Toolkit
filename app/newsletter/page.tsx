import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { accountsOpen } from "@/lib/accounts";
import { NewsletterChoice } from "./newsletter-choice";
import "./newsletter.css";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Newsletter",
  description: "New auditions, deadlines and additions to the site, by email.",
};

export default function NewsletterPage() {
  if (!accountsOpen) notFound();
  return (
    <Page>
      <PageHead title="Newsletter">Auditions and news for oboists, by email. It’s free, and you only get it if you ask.</PageHead>
      <section className="band newsletter">
        <div>
          <h2>What’s in it</h2>
          <ul className="points">
            <li><b>Auditions.</b> New openings, and deadlines coming up.</li>
            <li><b>Festivals and events.</b> When applications open, and what’s worth knowing about.</li>
            <li><b>New on the site.</b> Excerpts, scores and tools we’ve added.</li>
          </ul>
          <p className="soft">No more than one email a week. The first issue isn’t out yet.</p>
        </div>
        <div className="newsletter-choice">
          <NewsletterChoice />
          <p className="soft">We use your address as the <Link href="/privacy">privacy page</Link> says, and never sell it.</p>
        </div>
      </section>
    </Page>
  );
}
