import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "@/components/external-link";
import { Facts } from "@/components/facts";
import { Page } from "@/components/page";
import { PracticeButton } from "@/components/practice-button";
import { PrintedMusic } from "@/components/printed-music";
import { Recordings } from "@/components/recordings";
import { ScoreFiles } from "@/components/score-files";
import { StandMusic } from "@/components/stand-music";
import { bookOfScans, booksOfFiles } from "@/lib/books";
import oboeStaves from "@/data/oboe-staves.json";
import { auditionsAskingFor, excerpts } from "@/lib/data";
import { followed, lines } from "@/lib/follow-data";
import { capitalize, howOften, lastName, placeOf, together, unique } from "@/lib/format";
import { partNames, partsOf } from "@/lib/parts";
import { scoresFor } from "@/lib/scores";
import { lessonLink } from "@/lib/teachers";
import type { Stave } from "@/lib/music-stand";
import type { Audition, Music } from "@/lib/types";

export const ensureStatic = "navigation";

// Everything on this page depends on which excerpt it is, so there is no shared part to show first.
// Waiting for the finished page, which is made at build time, looks better than flashing an empty one.
export const instant = false;

export const generateStaticParams = () => excerpts.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<"/excerpts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const e = excerpts.find((x) => x.id === id);
  if (!e) return { title: "Page not found" };
  return { title: [`${lastName(e.composer)}, ${e.work}`, e.name || e.movement].filter(Boolean).join(": "), description: e.context };
}

const ORDER = ["score", "reduction", "part"];
const ASKED_AT_FIRST = 6;

function AskedBy({ auditions }: { auditions: Audition[] }) {
  return (
    <ul className="auditions-asking">
      {auditions.map((a) => (
        <li key={a.id}>
          <Link className="row" href={`/auditions#p-${a.id}`}>
            <div><h3>{a.organization}</h3><div className="soft">{a.position}</div></div>
            <div className="side">{a.year}</div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function ExcerptPage({ params }: PageProps<"/excerpts/[id]">) {
  const { id } = await params;
  const index = excerpts.findIndex((x) => x.id === id);
  if (index < 0) notFound();
  const e = excerpts[index];
  const [previous, next] = [excerpts[index - 1], excerpts[index + 1]];
  const music = (e.music ?? []).toSorted((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  // The player's own part comes first, then what the rest of the orchestra has.
  const images = [...music.filter((m) => m.kind === "part"), ...music.filter((m) => m.kind !== "part")].filter((m) => m.image);
  // "Oboe 2 part (mm. 1-29)" is for another player than "Oboe 1 part (mm. 1-29)", so they aren't page 1 and page 2.
  const partOf = (m: Music) => (m.kind === "part" && /^.*? part\b/.exec(m.label)?.[0]) || "";
  const editionOf = (m: Music) => [m.kind, partOf(m), m.source, m.url].join(" ");
  const editions = unique(images.map(editionOf)).map((edition) => images.filter((m) => editionOf(m) === edition));
  const files = scoresFor(id);
  // The library already lists its own files.
  const links = music.filter((m) => !m.image && !files.some((s) => Number(s.imslp) === Number(m.imslp)));
  const KINDS = { part: `${capitalize(e.instrument)} part`, score: "Full score", reduction: "Reduced score" };
  const books = editions.map((pages) => bookOfScans(partOf(pages[0]) || KINDS[pages[0].kind], pages, e.instrument === "english horn" ? "English horn" : "oboe", oboeStaves as unknown as Record<string, Stave[]>, lines));
  const own = followed(id), recordings = [...(own.recordings ?? []), ...(e.recordings ?? [])];
  const lesson = lessonLink([`${lastName(e.composer)}, ${e.work}`, e.name || e.movement].filter(Boolean).join(": "));
  const track = { title: `${e.composer}, ${e.work}`, detail: placeOf(e), href: `/excerpts/${id}` };
  const stand = {
    title: [`${lastName(e.composer)}, ${together(e.work)}`, e.name || e.movement].filter(Boolean).join(": "),
    books: [...books, ...booksOfFiles(files)],
    tracks: recordings.map((recording) => ({ ...track, recording })),
    timings: own.timings,
  };
  const askedBy = auditionsAskingFor(id).toSorted((a, b) => b.year - a.year || a.organization.localeCompare(b.organization, "en"));
  // A few left over aren't worth hiding.
  const first = askedBy.length > ASKED_AT_FIRST + 3 ? ASKED_AT_FIRST : askedBy.length;

  return (
    <Page>
      <section className="head band with-recordings">
        <div>
          <Link className="back" href="/excerpts">All excerpts</Link>
          <h1>{together(e.work)}</h1>
          <p className="by">{e.composer}</p>
          <p>{partNames(partsOf(e))}: {placeOf(e)}</p>
          <p><PracticeButton id={id} /></p>
          {lesson && <p><Link href={lesson}>Work on this with a teacher</Link></p>}
        </div>
        {recordings.length > 0 && (
          <div>
            <h2>Recordings to learn from</h2>
            <Recordings recordings={recordings} of={track} />
          </div>
        )}
      </section>
      <section className="band music">
        <h2>Score and part</h2>
        <StandMusic music={stand}>
          {editions.map((pages, i) => <PrintedMusic key={books[i].id} preload={i === 0} book={books[i]} pages={pages} />)}
          {files.length > 0 && (
            <div className="score-work">
              <h2>Complete scores and parts</h2>
              <ScoreFiles files={files} of={`${e.composer}, ${e.work}`} />
            </div>
          )}
        </StandMusic>
        {editions.length + files.length > 0 && links.length > 0 && <h2>{files.length ? "More scores and parts" : "Complete scores and parts"}</h2>}
        {links.length > 0 && (
          <ul className="editions">
            {links.map((m, i) => (
              <li key={i}>
                <h3>{KINDS[m.kind]}</h3>
                <p className="soft">{[m.label, m.source].filter(Boolean).join(". ")}</p>
                {m.rights && <p className="soft">{m.rights}</p>}
                <div className="links">
                  <ExternalLink href={m.fileUrl}>Open PDF</ExternalLink>
                  <ExternalLink href={m.url}>{m.url?.includes("imslp.org") ? "IMSLP page" : "Open page"}</ExternalLink>
                </div>
              </li>
            ))}
          </ul>
        )}
        {!music.length && !files.length && <p className="empty">No sheet music linked yet.</p>}
      </section>
      <section className="band">
        <div className="detail">
          <div className="stackv">
            {e.context && <div className="block"><h2>In the music</h2><p>{e.context}</p></div>}
            {!!e.focus?.length && (
              <div className="block">
                <h2>What to focus on</h2>
                <ul className="points">{e.focus.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
            )}
            {!!e.pitfalls?.length && (
              <div className="block">
                <h2>Common pitfalls</h2>
                <ul className="points">
                  {e.pitfalls.map((p, i) => (
                    <li key={i}>
                      {p.point} <span className="soft">{[p.who, p.sourceTitle].filter(Boolean).join(", ")}</span>{" "}
                      <ExternalLink href={p.url}>{p.time ? `Watch at ${p.time}` : "Source"}</ExternalLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="stackv">
            <div className="block">
              <h2>At a glance</h2>
              <Facts
                rows={[
                  ["Instrument", capitalize(e.instrument)], ["Part", e.part], ["Key", e.key], ["Tempo", e.tempo],
                  ["Meter", e.meter], ["Composed", e.year], ["Auditions", howOften(e)],
                ]}
              />
              {e.skills?.map((s) => <span key={s} className="tag">{s}</span>)}
            </div>
            {!!e.sources?.length && (
              <details>
                <summary><h3>Sources</h3><div className="side">{e.sources.length}</div></summary>
                <ul className="open">
                  {e.sources.map((s, i) => <li key={i}><ExternalLink href={s.url}>{s.title || s.url}</ExternalLink></li>)}
                </ul>
              </details>
            )}
            {!!e.unverified?.length && <p className="soft">Not yet confirmed: {unique(e.unverified).join("; ")}.</p>}
          </div>
        </div>
        {askedBy.length > 0 && (
          <div className="block asked-by">
            <h2>Who has asked for it</h2>
            <AskedBy auditions={askedBy.slice(0, first)} />
            {first < askedBy.length && (
              <details>
                <summary><h3>The other {askedBy.length - first} auditions</h3></summary>
                <AskedBy auditions={askedBy.slice(first)} />
              </details>
            )}
          </div>
        )}
        <nav className="pager" aria-label="More excerpts">
          {previous ? <Link href={`/excerpts/${previous.id}`}>Previous: {lastName(previous.composer)}, {previous.work}</Link> : <span />}
          {next && <Link href={`/excerpts/${next.id}`}>Next: {lastName(next.composer)}, {next.work}</Link>}
        </nav>
      </section>
    </Page>
  );
}
