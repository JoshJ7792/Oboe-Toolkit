import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { festivalViews } from "@/lib/festivals";
import { FestivalViews } from "../views";
import { FestivalPlan } from "./festival-plan";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "My festivals",
  description: "Your saved summer festivals side by side, ready to take into Google Docs or Word.",
};

export default function FestivalPlanPage() {
  return (
    <Page>
      <PageHead title="My list">
        The festivals you saved, with their dates, teachers, costs and repertoire. The list stays in this browser.
      </PageHead>
      <FestivalViews />
      <FestivalPlan festivals={festivalViews} />
    </Page>
  );
}
