"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { together } from "@/lib/format";
import { oboistLine, playerFor } from "@/lib/listen";
import type { Recording } from "@/lib/types";
import { ListenLinks } from "./listen-links";

export type Choice = { id: string; href: string; title: string; detail?: string; recordings: Recording[] };

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

type Props = {
  /** What gets played, as in "Play a random excerpt". */
  noun: string;
  choices: Choice[];
  /** Shows the piece further down the same page. Without it, the visitor goes to `href`. */
  onOpen?: (id: string) => void;
};

/** A button that plays a recording of something picked at random. Everything comes up once before anything repeats. */
export function RandomPlayer({ noun, choices, onOpen }: Props) {
  const [now, setNow] = useState<{ choice: Choice; recording: Recording; turn: number } | null>(null);
  const heard = useRef<string[]>([]);
  const playable = choices
    .map((c) => ({ ...c, recordings: c.recordings.filter(playerFor) }))
    .filter((c) => c.recordings.length);
  if (!playable.length) return null;

  const play = () => {
    let left = playable.filter((c) => !heard.current.includes(c.id));
    if (!left.length) {
      left = playable.filter((c) => c.id !== now?.choice.id || playable.length === 1);
      heard.current = [];
    }
    const choice = pick(left);
    heard.current.push(choice.id);
    setNow({ choice, recording: pick(choice.recordings), turn: (now?.turn ?? 0) + 1 });
  };

  return (
    <div className="random">
      <button type="button" className="play" onClick={play}>{now ? `Play another ${noun}` : `Play a random ${noun}`}</button>
      <div aria-live="polite">
        {now && (
          <div className="playing">
            <Player key={now.turn} recording={now.recording} title={now.choice.title} />
            <div>
              <h2>{together(now.choice.title)}</h2>
              {now.choice.detail && <p>{now.choice.detail}</p>}
              <p className="soft">
                {[now.recording.performers, oboistLine(now.recording), now.recording.year].filter(Boolean).join(", ")}
              </p>
              {now.recording.note && <p>{now.recording.note}</p>}
              {onOpen
                ? <button type="button" className="text more" onClick={() => onOpen(now.choice.id)}>About this {noun}</button>
                : <Link className="more" href={now.choice.href}>About this {noun}</Link>}
              <div className="links"><ListenLinks recording={now.recording} /></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Next.js keeps the last few pages in the document, hidden, and a hidden player would go on playing.
 * So the frame is added by an effect, which is undone when the page is hidden. Coming back shows it again, paused.
 */
function Player({ recording, title }: { recording: Recording; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const { src, kind } = playerFor(recording)!;
  useEffect(() => {
    const frame = document.createElement("iframe");
    frame.title = `Recording of ${title}`;
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = played.current ? src.replace("autoplay=1", "autoplay=0") : src;
    box.current!.append(frame);
    // React runs effects twice in development, so a frame only counts once it has been there for a moment.
    const timer = setTimeout(() => (played.current = true), 500);
    return () => {
      clearTimeout(timer);
      frame.remove();
    };
  }, [src, title]);
  return <div ref={box} className={`player ${kind}`} />;
}
