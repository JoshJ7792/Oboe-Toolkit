import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { AllExcerpts } from "./all-excerpts";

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
      <AllExcerpts />
    </Page>
  );
}
