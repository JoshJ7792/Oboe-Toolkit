import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { excerptSummaries } from "@/lib/data";
import { ExcerptList } from "./excerpt-list";
import { SavedExcerpts } from "./saved-excerpts";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Orchestral excerpts",
  description: "Major orchestral excerpts for oboe and English horn, with sheet music links, recordings and what to focus on.",
};

export default function ExcerptsPage() {
  return (
    <Page>
      <PageHead title="Orchestral excerpts">
        Choose one for its music, recordings worth studying and what to listen for.
      </PageHead>
      <div className="band parts">
        <SavedExcerpts excerpts={excerptSummaries} />
        <ExcerptList excerpts={excerptSummaries} />
      </div>
    </Page>
  );
}
