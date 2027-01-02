"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { PageHead } from "@/components/page-head";
import { FingeringPanel, NotePicker } from "./fingering";
import { CHART, NOTES } from "./fingerings";
import { Oboe3D } from "./oboe-3d";
import { WrittenFingerings } from "./written-fingerings";

const FIRST_NOTE = NOTES.findIndex((n) => n.id === "d5");
const MODEL = "https://sketchfab.com/3d-models/oboe-howarth-conservatoire-s20c-instrument-bfa1bb7fd7ef4f7c9d3c843f481a38c8";

export function FingeringChart() {
  const [note, setNote] = useState(FIRST_NOTE);
  const [way, setWay] = useState(0);
  const [failed, setFailed] = useState(false);
  const chooseNote = (n: number) => {
    setNote(n);
    setWay(0);
  };
  // Left and right step through the notes, wherever the visitor is on the page.
  const onArrow = useEffectEvent((e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if ((e.target as Element).closest?.("input, textarea, select, audio, video, [contenteditable]")) return;
    e.preventDefault();
    if (NOTES[note + by]) chooseNote(note + by);
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onArrow(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
  return (
    <div className="fingerings">
      <PageHead title="Oboe fingering chart">
        Pick a note to see which keys to press. Drag to spin the oboe.
      </PageHead>
      <section className="map band">
        <NotePicker chosen={note} onChoose={chooseNote} />
        {failed && <p role="status">The 3D oboe could not load in this browser. The keys to press are still listed.</p>}
        <div className="work">
          {!failed && <Oboe3D pressed={NOTES[note].fingerings[way].keys} onFail={() => setFailed(true)} />}
          <FingeringPanel note={note} way={way} onNote={chooseNote} onWay={setWay} />
        </div>
      </section>
      <WrittenFingerings />
      <section className="band">
        <h2>Sources</h2>
        <p>
          Fingerings were checked against <ExternalLink href={CHART}>The Woodwind Fingering Guide</ExternalLink> by Timothy
          Reichard, which also covers trills and many more alternates. Oboes differ, so your teacher’s fingering comes first.
        </p>
        <p>
          3D model: <ExternalLink href={MODEL}>Oboe - Howarth Conservatoire S20C (Instrument)</ExternalLink> by{" "}
          <ExternalLink href="https://sketchfab.com/WarderiiK">WarderiiK</ExternalLink>, used under{" "}
          <ExternalLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</ExternalLink>. Changed here: one of its two
          oboes is shown, its files are compressed, and key labels and highlights are added.
        </p>
      </section>
    </div>
  );
}
