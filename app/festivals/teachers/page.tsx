import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { festivalPeople } from "@/lib/festivals";
import { FestivalViews } from "../views";
import { TeacherList } from "./teacher-list";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Oboe teachers at summer festivals and camps",
  description: "Search for an oboist and see which summer festivals and camps they teach at.",
};

export default function FestivalTeachersPage() {
  return (
    <Page>
      <PageHead title="Find a teacher">
        Search for an oboist you’d like to work with and see where they teach in the summer. Programs with no audition come first. Plans change, so check with the festival before you pay.
      </PageHead>
      <FestivalViews />
      <TeacherList people={festivalPeople} />
    </Page>
  );
}
