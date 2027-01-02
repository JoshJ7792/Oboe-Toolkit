import type { Metadata } from "next";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { teachers } from "@/lib/teachers";
import { HowItWorks } from "./profile";
import { TeacherQuestions } from "./teacher-questions";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "Oboe lessons: find a teacher",
  description: "Oboe lessons, online or in person, with teachers who can help with excerpts, solo repertoire, auditions and reeds.",
};

export default function LessonsPage() {
  return (
    <Page>
      <PageHead title="Find an oboe teacher">
        {teachers.length
          ? "Answer a few quick questions and see who fits. Lessons are online, or in person where a teacher is near you."
          : "Soon you’ll be able to find lessons here, online or in person."}
      </PageHead>
      <section className="band">
        <div className="detail">
          {teachers.length ? <TeacherQuestions teachers={teachers} /> : <p className="empty">The first teachers are getting ready. Please check back soon.</p>}
          <HowItWorks />
        </div>
      </section>
    </Page>
  );
}
