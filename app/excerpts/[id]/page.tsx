import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "@/components/external-link";
import { Facts } from "@/components/facts";
import { PracticeButton } from "@/components/practice-button";
import { Recordings } from "@/components/recordings";
import { SheetImage } from "@/components/sheet-image";
import { auditionsAskingFor, excerpts } from "@/lib/data";
import { capitalize, howOften, lastName, unique } from "@/lib/format";

export const ensureStatic = "navigation";

export const generateStaticParams = () => excerpts.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<"/excerpts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const e = excerpts.find((x) => x.id === id);
  if (!e) return {};
  return { title: [`${lastName(e.composer)}, ${e.work}`, e.name || e.movement].filter(Boolean).join(": "), description: e.context };
}

const KINDS = { part: "Oboe part", score: "Full score", reduction: "Reduced score" };

export default async function ExcerptPage({ params }: PageProps<"/excerpts/[id]">) {
  const { id } = await params;
  const index = excerpts.findIndex((x) => x.id === id);
  if (index < 0) notFound();
  const e = excerpts[index];
  const [previous, next] = [excerpts[index - 1], excerpts[index + 1]];
  const images = (e.music ?? []).filter((m) => m.image);
  const links = (e.music ?? []).filter((m) => !m.image);
  const askedBy = auditionsAskingFor(id);

  return (
    <>
      <section className="head band">
        <Link className="back" href="/excerpts">All excerpts</Link>
        <h1>{e.composer}, {e.work}</h1>
        <p>{[e.movement, e.name, e.location].filter(Boolean).join(", ")}</p>
        <p><PracticeButton id={id} /></p>
      </section>
      <section className="band">
        <div className="detail">
          <div className="stackv">
            <div className="block">
              <h2>Sheet music</h2>
              {images.map((m) => (
                <figure key={m.image}>
                  <SheetImage src={`/${m.image}`} alt={m.imageAlt || m.label} />
                  <figcaption>
                    {[m.label, m.source].filter(Boolean).join(". ")}. {m.rights}{" "}
                    <ExternalLink href={m.url}>Where it came from</ExternalLink>
                  </figcaption>
                </figure>
              ))}
              {links.length > 0 && (
                <ul className="rows">
                  {links.map((m, i) => (
                    <li key={i} className="row">
                      <div>
                        <h3>{KINDS[m.kind]}</h3>
                        <div className="soft">{[m.label, m.source].filter(Boolean).join(". ")}</div>
                        {m.rights && <div className="soft">{m.rights}</div>}
                      </div>
                      <div className="side">
                        {m.fileUrl && <div><ExternalLink href={m.fileUrl}>Open PDF</ExternalLink></div>}
                        {m.url && (
                          <div><ExternalLink href={m.url}>{m.url.includes("imslp.org") ? "IMSLP page" : "Open page"}</ExternalLink></div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {!e.music?.length && <p className="empty">No sheet music linked yet.</p>}
            </div>
            <div className="block">
              <h2>Recordings to learn from</h2>
              {e.recordings?.length ? <Recordings recordings={e.recordings} /> : <p className="empty">No recordings chosen yet.</p>}
            </div>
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
            {e.context && <div className="block"><h2>In the music</h2><p>{e.context}</p></div>}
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
            {!!e.focus?.length && (
              <div className="block">
                <h2>What to focus on</h2>
                <ul className="points">{e.focus.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
            )}
            {askedBy.length > 0 && (
              <div className="block">
                <h2>Who has asked for it</h2>
                <ul className="rows">
                  {askedBy.map((a) => (
                    <li key={a.id}>
                      <Link className="row" href={`/auditions#p-${a.id}`}>
                        <h3>{a.organization}</h3><div className="side">{a.year}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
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
        <nav className="pager" aria-label="More excerpts">
          {previous ? <Link href={`/excerpts/${previous.id}`}>Previous: {lastName(previous.composer)}, {previous.work}</Link> : <span />}
          {next && <Link href={`/excerpts/${next.id}`}>Next: {lastName(next.composer)}, {next.work}</Link>}
        </nav>
      </section>
    </>
  );
}
