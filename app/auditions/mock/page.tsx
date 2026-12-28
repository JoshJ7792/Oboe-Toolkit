import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/page";
import { PrepProvider } from "@/components/prep-provider";
import { accountsOpen } from "@/lib/accounts";
import { mockLists, mockMusic, mockPieces } from "@/lib/data";
import { MockAudition } from "./mock-audition";
import "./mock.css";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Mock audition",
  description: "Draw a short list from a real oboe audition list and play it for a panel that can stop you at any point.",
};

export default function MockAuditionPage() {
  return (
    <Page>
      <section className="head band">
        <Link className="back" href="/auditions">Audition packets</Link>
        <h1>Mock audition</h1>
        <p>You prepare the long list. On the day, the panel asks for some of it, in its own order, and can stop you at any point.</p>
        {accountsOpen && <p><Link href="/auditions/prep">Plan your days up to an audition</Link></p>}
      </section>
      <PrepProvider accounts={accountsOpen}><MockAudition lists={mockLists} excerpts={mockPieces} music={mockMusic} /></PrepProvider>
    </Page>
  );
}
