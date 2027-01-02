import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { AllExcerpts } from "./all-excerpts";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Oboe orchestral excerpts: sheet music and recordings",
  description: "The major orchestral excerpts for oboe, second oboe and English horn, with sheet music, recordings to learn from and practice advice.",
};

export default function ExcerptsPage() {
  return (
    <Page>
      <PageHead title="Orchestral excerpts">
        Choose one for its music, recordings worth studying and what to listen for.
      </PageHead>
      <AllExcerpts />
    </Page>
  );
}
