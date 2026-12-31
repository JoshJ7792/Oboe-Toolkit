"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { usePrep } from "@/components/prep-provider";
import { festivalPlan, planHtml, planText, PLAN_TITLE, type Block } from "@/lib/festival-plan";
import { forgetOldFestivals, useOldFestivals } from "@/lib/my-festivals";
import { useNow } from "@/lib/use-now";
import type { FestivalView } from "@/lib/types";

export function FestivalPlan({ festivals }: { festivals: FestivalView[] }) {
  const { who, prep, change, problem } = usePrep();
  const now = useNow();
  if (who === "loading" || !now) return <section className="band"><p className="soft">Opening your list</p></section>;
  if (who === "unreachable") return <section className="band"><p className="empty" role="alert">{problem}</p></section>;

  const member = who === "member";
  const mine = festivals.filter((f) => prep.festivals.includes(f.id));
  // The sample has one festival with an audition and one without.
  const sample = festivals.filter((f) => f.teachers.length && f.start && f.costs);
  const shown = member ? mine : [sample.find((f) => f.entry === "open"), sample.find((f) => f.entry === "audition")].filter((f) => !!f);
  const blocks = festivalPlan(shown, now);
  return (
    <section className="band">
      {!member && (
        <p className="empty festival-members">
          Members can save festivals here, then copy the list into a Google Doc or download it for Word.{" "}
          <Link href="/membership">What members get</Link>
          {who === "signed out" && <> or <Link href="/sign-in?back=%2Ffestivals%2Fplan">sign in</Link></>}
        </p>
      )}
      {problem && <p className="empty festival-members" role="alert">{problem}</p>}
      {member && <FromThisBrowser festivals={festivals} />}
      {member && !mine.length && (
        <p className="empty">
          Nothing here yet. Add festivals from <Link href="/festivals">the full list</Link>, or <Link href="/festivals/teachers">find one by its teacher</Link>.
        </p>
      )}
      {member && mine.length > 0 && <TakeAway blocks={blocks} />}
      {mine.length > 0 && (
        <>
          <h2>On your list</h2>
          <ul className="rows my-festivals">
            {mine.map((f) => (
              <li className="row" key={f.id}><Link href={`/festivals#${f.id}`}>{f.name}</Link><div className="side"><button type="button" onClick={() => void change({ do: "delete festival", id: f.id })}>Remove<span className="hidden"> {f.name}</span></button></div></li>
            ))}
          </ul>
        </>
      )}
      {(!member || mine.length > 0) && (
        <>
          {!member && <h2 className="festival-sample">A sample</h2>}
          <article className="plan-sheet" aria-label={member ? "What the document says" : "A sample of the document"}>
            {(member ? blocks : blocks.slice(1)).map((b, i) => <Written key={i} block={b} />)}
          </article>
        </>
      )}
    </section>
  );
}

/** Offers the festivals saved in this browser before the list became part of membership. */
function FromThisBrowser({ festivals }: { festivals: FestivalView[] }) {
  const { change } = usePrep();
  const ids = useOldFestivals().filter((id) => festivals.some((f) => f.id === id));
  if (!ids.length) return null;
  const add = async () => {
    if (await change({ do: "add festivals", ids })) forgetOldFestivals(ids);
  };
  return (
    <p className="empty festival-members">
      This browser still has {ids.length === 1 ? "a festival" : `${ids.length} festivals`} you saved earlier.{" "}
      <button type="button" onClick={add}>Add to my list</button>
    </p>
  );
}

function TakeAway({ blocks }: { blocks: Block[] }) {
  const [said, setSaid] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([planHtml(blocks)], { type: "text/html" }),
        "text/plain": new Blob([planText(blocks)], { type: "text/plain" }),
      })]);
      setSaid("Copied. Open a new Google Doc and paste.");
    } catch {
      setSaid("This browser didn’t allow copying. Download the file instead.");
    }
  }

  async function download() {
    setSaid("Making your file…");
    try {
      const { planFile } = await import("@/lib/festival-docx");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await planFile(blocks));
      link.download = `${PLAN_TITLE}.docx`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      setSaid("Downloaded. Word opens it, and so does Google Docs once you upload it to Google Drive.");
    } catch {
      setSaid("The file couldn’t be made. Check your connection and try again.");
    }
  }

  return (
    <div className="take-away">
      <button type="button" className="play" onClick={copy}>Copy for Google Docs</button>
      <button type="button" onClick={download}>Download for Word</button>
      <ExternalLink href="https://docs.new">Open a new Google Doc</ExternalLink>
      <p role="status">{said}</p>
    </div>
  );
}

function Written({ block: b }: { block: Block }) {
  switch (b.kind) {
    case "title": return <h2>{b.text}</h2>;
    case "heading": return <h3>{b.text}</h3>;
    case "text": return <p className="soft">{b.text}</p>;
    case "table":
      return (
        <div className="scroll" tabIndex={0} role="region" aria-label="Side by side">
          <table>
            <thead><tr>{b.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
          </table>
        </div>
      );
    case "facts":
      return (
        <dl>
          {b.rows.filter(([, lines]) => lines.some(Boolean)).map(([label, lines]) => (
            <div key={label}><dt>{label}</dt><dd>{lines.map((l, i) => <div key={i}>{l}</div>)}</dd></div>
          ))}
        </dl>
      );
    case "links": return <div className="links">{b.links.map(([label, href]) => <ExternalLink key={label} href={href}>{label}</ExternalLink>)}</div>;
  }
}
