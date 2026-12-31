import { PricingTable } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { accountsOpen } from "@/lib/accounts";
import { onSale, PRICE, TRIAL_DAYS } from "@/lib/membership";
import "./membership.css";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Membership",
  description: "A plan for every day up to your audition, your own lists, a record of every mock round, and your festival choices in one document.",
};

export default function MembershipPage() {
  if (!accountsOpen) notFound();
  return (
    <Page>
      <PageHead title="Membership">For the weeks before an audition, when you need to know what to practice today.</PageHead>
      <section className="band compare">
        <div>
          <h2>Members get</h2>
          <ul className="points">
            <li><b>A prep plan.</b> Pick a list and a date, and each day up to the audition has its excerpts, mock rounds and rest. <Link href="/auditions/prep">See a sample plan</Link></li>
            <li><b>Your own lists.</b> Type in any audition’s list and use it for mock rounds and plans.</li>
            <li><b>A record of your mock rounds.</b> Mark what felt shaky. Those excerpts come back more often in your next plan.</li>
            <li><b>A festival list to take with you.</b> Save the summer festivals you’re considering, then copy them into a Google Doc or download them for Word, with dates, teachers, costs and repertoire. <Link href="/festivals/plan">See a sample</Link></li>
          </ul>
        </div>
        <div>
          <h2>Free for everyone</h2>
          <ul className="points">
            <li>Mock auditions from real lists, with every round, the panel and the music</li>
            <li>All excerpts, scores, parts and recordings</li>
            <li>Every summer festival and camp, and the search by teacher</li>
            <li>Audition lists, the deadline calendar and the 3D oboe</li>
          </ul>
        </div>
      </section>
      <section className="band price">
        {onSale ? (
          <>
            <h2>Join</h2>
            <p>The first time you join, {TRIAL_DAYS} days are free. You need a card to start. After that it’s {PRICE} a month, unless you cancel before the trial ends.</p>
            <PricingTable newSubscriptionRedirectUrl="/auditions/prep" />
            <p className="soft">It renews by itself until you cancel. To cancel, open the account button at the top of any page, choose “Manage account”, then “Billing”, then “Manage”. If you’re under 18, ask a parent or guardian before you pay.</p>
          </>
        ) : (
          <>
            <h2>{PRICE} a month</h2>
            <p>Membership isn’t open yet. Everything in the free list works now.</p>
          </>
        )}
      </section>
    </Page>
  );
}
