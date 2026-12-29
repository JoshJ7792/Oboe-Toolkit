import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { festivalViews } from "@/lib/festivals";
import { FestivalList } from "./festival-list";
import { FestivalViews } from "./views";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Summer festivals and camps",
  description: "Summer programs for oboists: who teaches there, when they run, what they cost and how you get in.",
};

export default function FestivalsPage() {
  return (
    <Page>
      <PageHead title="Summer festivals and camps">
        Who teaches the oboe, when it runs, what it costs and how you get in. Add the ones you like to your list, then take it away as a document.
      </PageHead>
      <FestivalViews />
      <FestivalList festivals={festivalViews} />
    </Page>
  );
}
