import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/page";
import { PageHead } from "@/components/page-head";
import { excerpts } from "@/lib/data";
import { followed } from "@/lib/follow-data";
import { lastName, placeOf, together } from "@/lib/format";
import { playerFor } from "@/lib/listen";
import { printedMusic } from "@/lib/printed-music";
import { TapAlong } from "./tap-along";
import "../timing.css";

// A workshop for the bar that follows a recording. Nothing links here, and search engines are asked to leave it out.
export const metadata: Metadata = { title: "Time the bars", robots: { index: false } };
export const instant = false;

const nameOf = (e: (typeof excerpts)[number]) => [`${lastName(e.composer)}, ${together(e.work)}`, e.name || e.movement].filter(Boolean).join(": ");
/** The editions whose bars have been found on the page. */
const booksFor = (e: (typeof excerpts)[number]) => printedMusic(e).books.map((b) => ({ ...b, pages: b.pages!.filter((p) => p.lines) })).filter((b) => b.pages.length);
const ready = excerpts.filter((e) => booksFor(e).length);

export const generateStaticParams = () => ready.map(({ id }) => ({ id }));

export default async function TimingPage({ params }: PageProps<"/timing/[id]">) {
  const { id } = await params;
  const e = ready.find((x) => x.id === id);
  if (!e) notFound();
  const own = followed(id), track = { title: `${e.composer}, ${e.work}`, detail: placeOf(e), href: `/excerpts/${id}` };
  const tracks = [...(e.recordings ?? []), ...(own.recordings ?? [])].filter(playerFor).map((recording) => ({ ...track, recording }));
  return (
    <Page>
      <PageHead title="Time the bars">{nameOf(e)}</PageHead>
      <section className="band">
        <TapAlong key={id} piece={id} books={booksFor(e)} tracks={tracks} timings={own.timings ?? {}} />
      </section>
      <section className="band">
        <h2>Other excerpts</h2>
        <ul className="points">
          {ready.filter((x) => x !== e).map((x) => <li key={x.id}><Link href={`/timing/${x.id}`}>{nameOf(x)}</Link></li>)}
        </ul>
        <p><Link href={`/excerpts/${id}`}>Back to the excerpt</Link></p>
      </section>
    </Page>
  );
}
