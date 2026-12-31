import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { pdfs, scoreWorks } from "@/lib/scores";
import { ScoreLibrary } from "./score-library";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Score library",
  description: "Complete oboe parts and scores for the excerpts and solo repertoire on this site, free to open and print.",
};

export default function ScoresPage() {
  return (
    <Page>
      <PageHead title="Score library">
        Complete parts and scores, free to {pdfs === "none" ? "download from IMSLP" : "open, save and print"}. {pdfs === "some" && "The ones without an Open PDF link are on IMSLP. "}The old editions are in the public domain in the United States, and
        the modern ones are shared by their editors. Outside the United States, check your own country’s rules first.
      </PageHead>
      <ScoreLibrary works={scoreWorks} />
    </Page>
  );
}
