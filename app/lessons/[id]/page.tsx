import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/page";
import { canEmail, testing } from "@/lib/send-email";
import { teachers } from "@/lib/teachers";
import { Profile } from "../profile";

export const ensureStatic = "navigation";
export const instant = false; // The whole page depends on the teacher, as on excerpt pages.

// Next.js needs at least one address here, so with no teachers it gets one that isn't found.
export const generateStaticParams = () => (teachers.length ? teachers.map(({ id }) => ({ id })) : [{ id: "none" }]);

export async function generateMetadata({ params }: PageProps<"/lessons/[id]">): Promise<Metadata> {
  const { id } = await params;
  const teacher = teachers.find((t) => t.id === id);
  if (!teacher) return {};
  return {
    title: `Oboe lessons with ${teacher.name}`,
    description: [teacher.headline && `${teacher.headline}.`, teacher.summary].filter(Boolean).join(" "),
    robots: teacher.draft ? { index: false } : undefined,
  };
}

export default async function TeacherPage({ params }: PageProps<"/lessons/[id]">) {
  const { id } = await params;
  const teacher = teachers.find((t) => t.id === id);
  if (!teacher) notFound();
  return (
    <Page>
      {teachers.length > 1 && <div className="band all-teachers"><Link className="back" href="/lessons">All teachers</Link></div>}
      <Profile teacher={teacher} open={testing || Boolean(teacher.draft) || canEmail(teacher.id)} testing={testing} />
    </Page>
  );
}
