import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { accountsOpen } from "@/lib/accounts";
import { festivalViews } from "@/lib/festivals";
import { FestivalViews } from "../views";
import { FestivalPlan } from "./festival-plan";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "My festivals",
  description: "Your saved summer festivals side by side, ready to take into Google Docs or Word.",
};

export default function FestivalPlanPage() {
  if (!accountsOpen) notFound();
  return (
    <Page>
      <PageHead title="My list">
        The festivals you’re considering, with their dates, teachers, costs and repertoire in one document.
      </PageHead>
      <FestivalViews />
      <FestivalPlan festivals={festivalViews} />
    </Page>
  );
}
