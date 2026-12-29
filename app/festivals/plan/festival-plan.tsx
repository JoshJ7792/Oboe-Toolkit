"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { festivalPlan, planHtml, planText, PLAN_TITLE, type Block } from "@/lib/festival-plan";
import { toggleFestival, useMyFestivals } from "@/lib/my-festivals";
import { useNow } from "@/lib/use-now";
import type { FestivalView } from "@/lib/types";

export function FestivalPlan({ festivals }: { festivals: FestivalView[] }) {
  const now = useNow();
  const ids = useMyFestivals();
  const mine = festivals.filter((f) => ids.includes(f.id));
  // The list and the clock are the visitor's own, so the page made at build time can't show them.
  if (!now) return <section className="band calendar-wait" />;
  if (!mine.length) {
    return (
      <section className="band">
        <p className="empty">
          Nothing here yet. Add festivals from <Link href="/festivals">the full list</Link>, or <Link href="/festivals/teachers">find one by its teacher</Link>.
        </p>
      </section>
    );
  }
  const blocks = festivalPlan(mine, now);
  return (
    <section className="band">
      <TakeAway blocks={blocks} />
      <h2>On your list</h2>
      <ul className="rows my-festivals">
        {mine.map((f) => (
          <li className="row" key={f.id}><Link href={`/festivals#${f.id}`}>{f.name}</Link><div className="side"><button type="button" onClick={() => toggleFestival(f.id)}>Remove<span className="hidden"> {f.name}</span></button></div></li>
        ))}
      </ul>
      <article className="plan-sheet" aria-label="What the document says">{blocks.map((b, i) => <Written key={i} block={b} />)}</article>
    </section>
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
