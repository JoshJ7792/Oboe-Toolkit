import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { RandomPlayer } from "@/components/random-player";
import { excerpts, excerptSummaries } from "@/lib/data";
import { placeOf } from "@/lib/format";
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
        <RandomPlayer
          noun="excerpt"
          choices={excerpts.filter((e) => e.recordings?.length).map((e) => ({
            id: e.id, href: `/excerpts/${e.id}`, title: `${e.composer}, ${e.work}`, detail: placeOf(e), recordings: e.recordings!,
          }))}
        />
        <SavedExcerpts excerpts={excerptSummaries} />
        <ExcerptList excerpts={excerptSummaries} />
      </div>
    </Page>
  );
}
