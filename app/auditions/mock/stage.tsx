"use client";

import { useEffect, useRef, useState } from "react";
import { together } from "@/lib/format";
import type { MusicFor, ShortList } from "@/lib/mock-audition";
import { ring } from "./bell";
import { hasPages, passage, PieceMusic } from "./music";

type Props = {
  short: ShortList;
  music: MusicFor;
  /** Whether the panel interrupts. */
  strict: boolean;
  round: string;
  /** Called with how many pieces were heard. */
  onLeave: (heard: number) => void;
};

/** The audition itself: one piece at a time on a dark screen, with nothing else to look at. */
export function Stage({ short, music, strict, round, onLeave }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const sheets = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [panel, setPanel] = useState<"listening" | "stopped" | "again" | "done">("listening");
  const piece = short.asked[index];
  const heard = strict ? short.heard : short.asked.length;
  const stopAfter = strict && panel === "listening" ? piece.stopAfter : undefined;

  // A dialog focuses its first button, which here would be Leave. The space bar should go on to the next piece.
  useEffect(() => {
    dialog.current?.showModal();
    next.current?.focus();
  }, []);

  useEffect(() => {
    if (stopAfter === undefined) return;
    const timer = setTimeout(() => {
      ring();
      setPanel("stopped");
    }, stopAfter * 1000);
    return () => clearTimeout(timer);
  }, [index, stopAfter]);

  // Nobody touches the screen while playing, so a phone would switch it off.
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let left = false;
    const keepOn = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (left) void lock.release();
      } catch {} // not supported, or the battery is low
    };
    void keepOn();
    document.addEventListener("visibilitychange", keepOn);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", keepOn);
      void lock?.release();
    };
  }, []);

  const goOn = () => {
    if (panel === "done") return onLeave(heard);
    if (strict && panel === "listening" && piece.again) return setPanel("again");
    if (index + 1 >= heard) return setPanel("done");
    setIndex(index + 1);
    setPanel("listening");
  };

  const reading = (panel === "listening" || panel === "again") && hasPages(piece, music);
  return (
    <dialog ref={dialog} className={`stage${panel === "stopped" ? " stopped" : ""}`} aria-label="Mock audition" onCancel={(e) => { e.preventDefault(); onLeave(0); }}
      onKeyDown={(e) => {
        // The Next button keeps the focus, so the arrows turn the page from there. A Bluetooth page pedal sends the same keys.
        const by = { ArrowDown: 0.8, PageDown: 0.8, ArrowRight: 0.8, ArrowUp: -0.8, PageUp: -0.8, ArrowLeft: -0.8 }[e.key];
        if (!by || !sheets.current) return;
        e.preventDefault();
        sheets.current.scrollBy({ top: by * sheets.current.clientHeight });
      }}
    >
      <p className="who">
        <span>Candidate {short.candidate}, {round.toLowerCase()}</span>
        <button type="button" onClick={() => onLeave(0)}>Leave</button>
      </p>
      <div className={reading ? "now small" : "now"} aria-live="polite">
        {panel === "done" ? (
          <>
            <h2>Thank you, that’s all for today.</h2>
            {heard < short.asked.length && <p>The panel has heard enough to decide.</p>}
          </>
        ) : panel === "stopped" ? (
          <><h2>Thank you.</h2><p>Stop there and get ready for what comes next.</p></>
        ) : (
          <>
            <p className="number">{index + 1} of {short.asked.length}</p>
            {panel === "again" && <p className="request">Once more, please, {piece.again}.</p>}
            <h2>{together(piece.title)}</h2>
            <p>{passage(piece)}</p>
          </>
        )}
      </div>
      {(panel === "listening" || panel === "again") && (
        <div key={index} ref={sheets} className={reading ? "reading" : undefined}><PieceMusic piece={piece} music={music} /></div>
      )}
      <button type="button" ref={next} className="go-on" onClick={goOn}>{panel === "done" ? "See how it went" : "Next"}</button>
    </dialog>
  );
}
