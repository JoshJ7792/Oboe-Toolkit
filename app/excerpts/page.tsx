import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { excerptSummaries } from "@/lib/data";
import { LISTS_SURVEYED } from "@/lib/format";
import { ExcerptList } from "./excerpt-list";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Orchestral excerpts",
  description: "Major orchestral excerpts for oboe and English horn, with sheet music links, recordings and what to focus on.",
};

export default function ExcerptsPage() {
  return (
    <Page>
      <PageHead title="Orchestral excerpts">
        Listed by composer. Each page has the music, recordings worth studying and what to listen for. The counts show
        how many of {LISTS_SURVEYED} surveyed audition lists ask for that excerpt.
      </PageHead>
      <ExcerptList excerpts={excerptSummaries} />
    </Page>
  );
}
