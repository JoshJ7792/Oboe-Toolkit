import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { accountsOpen } from "@/lib/accounts";
import { auditionViews } from "@/lib/data";
import { AuditionList } from "./audition-list";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Oboe auditions: excerpt lists from orchestras and festivals",
  description: "What orchestras and summer festivals ask oboists to play, year by year, with deadlines, packets and practice pages for the excerpts.",
};

export default function AuditionsPage() {
  return (
    <Page>
      <PageHead title="Audition packets">
        What orchestras and summer festivals have asked oboists to play. Those you can still apply for come first, soonest deadline at the top. When you know a list,{" "}
        <Link href="/auditions/mock">try a mock audition</Link>
        {accountsOpen && <> or <Link href="/auditions/prep">plan your days up to it</Link></>}.
      </PageHead>
      <AuditionList auditions={auditionViews} />
    </Page>
  );
}
