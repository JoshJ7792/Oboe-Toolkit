"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { together } from "@/lib/format";
import { oboistLine, playerFor } from "@/lib/listen";
import { play, type Track } from "@/lib/now-playing";
import type { Recording } from "@/lib/types";
import { ListenLinks } from "./listen-links";

export type Choice = Omit<Track, "recording"> & { id: string; recordings: Recording[] };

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
  const [now, setNow] = useState<{ choice: Choice; recording: Recording } | null>(null);
  const heard = useRef<string[]>([]);
  const playable = choices
    .map((c) => ({ ...c, recordings: c.recordings.filter(playerFor) }))
    .filter((c) => c.recordings.length);
  if (!playable.length) return null;

  const playAnother = () => {
    let left = playable.filter((c) => !heard.current.includes(c.id));
    if (!left.length) {
      left = playable.filter((c) => c.id !== now?.choice.id || playable.length === 1);
      heard.current = [];
    }
    const choice = pick(left);
    heard.current.push(choice.id);
    // A recording that can start at the solo is better than one that can't.
    const timed = choice.recordings.filter((r) => playerFor(r)!.start.at !== undefined);
    const recording = pick(timed.length ? timed : choice.recordings);
    setNow({ choice, recording });
    play({ title: choice.title, detail: choice.detail, href: choice.href, recording });
  };

  return (
    <div className="random">
      <button type="button" className="play" onClick={playAnother}>{now ? `Play another ${noun}` : `Play a random ${noun}`}</button>
      <div aria-live="polite">
        {now && (
          <div className="playing">
            <h2>{together(now.choice.title)}</h2>
            {now.choice.detail && <p>{now.choice.detail}</p>}
            <p className="soft">
              {[now.recording.performers, oboistLine(now.recording), now.recording.year].filter(Boolean).join(", ")}
            </p>
            {now.recording.note && <p>{now.recording.note}</p>}
            {onOpen
              ? <button type="button" className="text more" onClick={() => onOpen(now.choice.id)}>About this {noun}</button>
              : <Link className="more" href={now.choice.href}>See the music while it plays</Link>}
            <div className="links"><ListenLinks recording={now.recording} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
