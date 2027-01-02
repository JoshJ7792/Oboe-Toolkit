import { PricingTable } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { Rings } from "@/components/rings";
import { accountsOpen } from "@/lib/accounts";
import { onSale, PRICE, TRIAL_DAYS } from "@/lib/membership";
import { PromoCode } from "./promo-code";
import "./membership.css";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Membership",
  description: "A plan for every day up to your audition, your own lists, a record of every mock round, and your festival choices in one document.",
};

const UNLOCKS: { title: string; about: string; sample?: string; free?: true }[] = [
  { title: "The library", about: "All excerpts, scores, parts and recordings.", free: true },
  { title: "Audition lists and deadlines", about: "Every list, and the calendar.", free: true },
  { title: "Mock auditions", about: "Real lists, with every round, the panel and the music.", free: true },
  { title: "Festivals and the 3D oboe", about: "Every summer festival and camp, the search by teacher, and every fingering.", free: true },
  { title: "A prep plan", about: "Pick a list and a date, and each day up to the audition has its excerpts, mock rounds and rest.", sample: "/auditions/prep" },
  { title: "Your own lists", about: "Type in any audition’s list and use it for mock rounds and plans." },
  { title: "A record of your mock rounds", about: "Mark what felt shaky. Those excerpts come back more often in your next plan." },
  { title: "A festival list to take with you", about: "Save the summer festivals you’re considering, then copy them into a Google Doc or download them for Word, with dates, teachers, costs and repertoire.", sample: "/festivals/plan" },
];

const Yes = () => <><span className="yes" aria-hidden="true" /><span className="hidden">Included</span></>;
const No = () => <><span className="no" aria-hidden="true" /><span className="hidden">Not included</span></>;

export default function MembershipPage() {
  if (!accountsOpen) notFound();
  return (
    <Page>
      <PageHead title="Membership">For the weeks before an audition, when you need to know what to practice today.</PageHead>
      <section className="band">
        <p className="eyebrow">What membership adds</p>
        <h2>The music is free. Members get a plan.</h2>
        <div className="scroll">
          <table className="unlocks">
            <thead><tr><th scope="col"><span className="hidden">Feature</span></th><th scope="col">Free</th><th scope="col">Member</th></tr></thead>
            <tbody>
              {UNLOCKS.map(({ title, about, sample, free }) => (
                <tr key={title}>
                  <th scope="row"><b>{title}</b><span>{about} {sample && <Link href={sample}>See a sample</Link>}</span></th>
                  <td>{free ? <Yes /> : <No />}</td>
                  <td><Yes /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="band price ringed">
        {!onSale && <Rings />}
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
      <PromoCode />
    </Page>
  );
}
