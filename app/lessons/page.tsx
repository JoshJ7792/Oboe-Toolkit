import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { teachers } from "@/lib/teachers";
import { HowItWorks } from "./profile";
import { TeacherFinder } from "./teacher-finder";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Find an oboe teacher",
  description: "Oboe lessons with teachers who can help with excerpts, solo repertoire, auditions and reeds.",
};

export default function LessonsPage() {
  return (
    <Page>
      <PageHead title="Find an oboe teacher">
        Work on an excerpt, get ready for an audition, or start from the first note. Lessons are online, or in person where a teacher is near you.
      </PageHead>
      <section className="band">
        <div className="detail">
          {teachers.length ? <TeacherFinder teachers={teachers} /> : <p className="empty">The first teachers are getting ready. Please check back soon.</p>}
          <HowItWorks />
        </div>
      </section>
    </Page>
  );
}
