"use client";

import { useEffect, useRef, useState } from "react";
import { capitalize, together } from "@/lib/format";
import type { ShortList } from "@/lib/mock-audition";

type Props = {
  short: ShortList;
  /** Whether the panel interrupts. */
  strict: boolean;
  round: string;
  ring: () => void;
  /** Called with how many pieces were heard. */
  onLeave: (heard: number) => void;
};

/** The audition itself: one piece at a time on a dark screen, with nothing else to look at. */
export function Stage({ short, strict, round, ring, onLeave }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const next = useRef<HTMLButtonElement>(null);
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
  }, [index, stopAfter, ring]);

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

  const part = piece.part ?? (piece.instrument === "oboe" ? "" : capitalize(piece.instrument));
  return (
    <dialog ref={dialog} className="stage" aria-label="Mock audition" onCancel={(e) => { e.preventDefault(); onLeave(0); }}>
      <p className="who">
        <span>Candidate {short.candidate}, {round.toLowerCase()}</span>
        <button type="button" onClick={() => onLeave(0)}>Leave</button>
      </p>
      <div className="now" aria-live="polite">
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
            <p>{[part, piece.detail].filter(Boolean).join(": ")}</p>
          </>
        )}
      </div>
      <button type="button" ref={next} className="go-on" onClick={goOn}>{panel === "done" ? "See how it went" : "Next"}</button>
    </dialog>
  );
}
