"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ExternalLink } from "@/components/external-link";
import { PageHead } from "@/components/page-head";
import { stop } from "@/lib/now-playing";
import { scrollToElement, scrollToScrew } from "@/lib/scroll";
import { LowerJoint, UpperJoint } from "./joints";
import { FingeringPanel, NotePicker } from "./fingering";
import { CHART, NOTES } from "./fingerings";
import { Oboe3D } from "./oboe-3d";
import { GUIDE, IDEAS, SCREWS, TEST_ORDER, VIDEO, type Test } from "./screws";
import { SPOTS } from "./spots";
import { clock, TestVideo, type Clip } from "./test-video";

const FIRST = 5;
const FIRST_NOTE = NOTES.findIndex((n) => n.id === "d5");
type Mode = "fingerings" | "screws" | "flat";
const MODEL = "https://sketchfab.com/3d-models/oboe-howarth-conservatoire-s20c-instrument-bfa1bb7fd7ef4f7c9d3c843f481a38c8";
const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);
const inBrief = (t: Test) =>
  t.summary ?? `Play ${t.play.replace(/^(Low|High|Forked)/, lowerFirst)}. Tap ${lowerFirst(t.tap)}.`;

function WatchButton({ at, onWatch }: { at: number; onWatch: (at: number) => void }) {
  return <button type="button" className="watch" onClick={() => onWatch(at)}>Watch at {clock(at)}</button>;
}

export function ScrewMap() {
  const [chosen, setChosen] = useState(FIRST);
  const [picks, setPicks] = useState(0);
  const [mode, setMode] = useState<Mode>("fingerings");
  const [note, setNote] = useState(FIRST_NOTE);
  const [way, setWay] = useState(0);
  const [failed, setFailed] = useState(false);
  const [clip, setClip] = useState<Clip | null>(null);
  const following = useRef<ReturnType<typeof setTimeout>>(undefined);
  const flat = mode === "flat";
  const fingering = NOTES[note].fingerings[way];
  const show = (next: Mode) => {
    setMode(next);
    setFailed(false);
    setPicks(0);
    clearTimeout(following.current);
    if (next === "fingerings") setClip(null);
  };
  const chooseNote = (n: number) => {
    setNote(n);
    setWay(0);
  };
  const playVideo = (at: number) => {
    clearTimeout(following.current);
    stop(); // the recording in the corner player, if one is on
    setClip((before) => ({ at, turn: (before?.turn ?? 0) + 1 }));
  };
  const choose = (n: number) => {
    setChosen(n);
    setPicks(picks + 1);
    // A video that is on moves to the new screw's test. It waits, so that stepping quickly doesn't load it each time.
    clearTimeout(following.current);
    const at = SCREWS[n].test?.at;
    if (clip && at !== undefined && at !== clip.at) following.current = setTimeout(playVideo, 500, at);
  };
  const showOnDrawing = (n: number) => {
    choose(n);
    if (!flat) setMode("screws");
    if (flat) scrollToScrew(document.getElementById(`screw-${n}`));
    else scrollToElement(document.getElementById("oboe-3d"));
  };
  const watch = (at: number) => {
    // The video sits beside the screws, so it has to be on the page before it can be scrolled to.
    flushSync(() => {
      if (mode === "fingerings") show("screws");
      playVideo(at);
    });
    scrollToElement(document.getElementById("test-video"), "nearest");
  };
  // Left and right step through the notes, or the screws by number, wherever the visitor is on the page.
  const onArrow = useEffectEvent((e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if ((e.target as Element).closest?.("input, textarea, select, audio, video, [contenteditable]")) return;
    e.preventDefault();
    if (mode === "fingerings") {
      if (NOTES[note + by]) chooseNote(note + by);
      return;
    }
    const next = chosen + by;
    if (!SCREWS[next]) return;
    choose(next);
    const onScrew = document.activeElement?.closest(".pin, .s");
    if (flat) scrollToElement(document.getElementById(`screw-${next}`), "nearest");
    // Keeps the focus outline from staying on the screw before.
    if (onScrew) document.getElementById(flat ? `screw-${next}` : "oboe-3d")?.focus({ preventScroll: true });
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onArrow(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
  const untested = Object.keys(SCREWS).map(Number).filter((n) => !SCREWS[n].test);
  return (
    <div className="repair">
      <PageHead title="Oboe keys and screws">
        Pick a note to see which keys to press, or switch to the adjustment screws. Drag to spin the oboe.
      </PageHead>
      <section className="map band">
        <div className="kind" role="group" aria-label="Picture">
          <button type="button" aria-pressed={mode === "fingerings"} onClick={() => show("fingerings")}>Fingerings</button>
          <button type="button" aria-pressed={mode === "screws"} onClick={() => show("screws")}>Adjustment screws</button>
          <button type="button" aria-pressed={flat} onClick={() => show("flat")}>Flat drawing with all 20 screws</button>
        </div>
        {mode === "fingerings" && <NotePicker chosen={note} onChoose={chooseNote} />}
        {failed && <p role="status">
          The 3D oboe could not load in this browser{flat ? ", so here is the flat drawing" : ". The keys to press are still listed"}.
        </p>}
        <div className={flat ? "work flat" : "work"}>
          {flat ? (
            <div>
              <div className="joints">
                <figure><figcaption>Upper joint</figcaption><UpperJoint chosen={chosen} onChoose={choose} /></figure>
                <figure><figcaption>Lower joint</figcaption><LowerJoint chosen={chosen} onChoose={choose} /></figure>
              </div>
              <div className="key">
                <span className="k0"><i />Has a test in the video</span>
                <span className="k2"><i />Not in the video</span>
              </div>
            </div>
          ) : failed ? null : (
            <Oboe3D
              pressed={mode === "fingerings" ? fingering.keys : undefined} chosen={chosen} picks={picks} onChoose={choose}
              onFail={() => { setFailed(true); if (mode === "screws") setMode("flat"); }}
            />
          )}
          {mode === "fingerings" ? <FingeringPanel note={note} way={way} onNote={chooseNote} onWay={setWay} /> : (
            <div className="side">
              <ScrewPanel n={chosen} note={flat ? undefined : SPOTS[chosen].note} onChoose={choose} onWatch={watch} />
              <TestVideo clip={clip} test={SCREWS[chosen].test?.at} onPlay={playVideo} />
            </div>
          )}
        </div>
      </section>
      <section className="band">
        <h2>How to adjust by playing</h2>
        <p className="soft">
          From Anish Pandit’s video. Play a note, lightly tap a small linked key, and turn its screw until the tap no
          longer disturbs the sound.
        </p>
        <ul className="points">
          {IDEAS.map((idea) => <li key={idea.at}><b>{idea.title}</b> {idea.text} <WatchButton at={idea.at} onWatch={watch} /></li>)}
        </ul>
      </section>
      <section className="band">
        <h2>The tests, in the video’s order</h2>
        <p className="soft">Choose one to see it on the oboe.</p>
        <ScrewList numbers={TEST_ORDER} onChoose={showOnDrawing} />
      </section>
      <section className="band">
        <h2>Screws the video skips</h2>
        <p className="soft">Mostly key heights and openings, from Coelho’s guide.</p>
        <ScrewList numbers={untested} onChoose={showOnDrawing} />
      </section>
      <section className="band">
        <h2>Sources</h2>
        <p>
          Fingerings were checked against <ExternalLink href={CHART}>The Woodwind Fingering Guide</ExternalLink> by Timothy
          Reichard, which also covers trills and many more alternates. Oboes differ, so your teacher’s fingering comes first.
        </p>
        <p>
          Screw numbers and functions follow Carlos Coelho’s <ExternalLink href={GUIDE}>Oboe Adjustment Guide</ExternalLink>.
          The method and playing tests are from Anish Pandit’s video,{" "}
          <ExternalLink href={VIDEO}>Oboe Adjustment Using Only Playing Tests</ExternalLink>. Both are reworded here.
        </p>
        <p>
          3D model: <ExternalLink href={MODEL}>Oboe - Howarth Conservatoire S20C (Instrument)</ExternalLink> by{" "}
          <ExternalLink href="https://sketchfab.com/WarderiiK">WarderiiK</ExternalLink>, used under{" "}
          <ExternalLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</ExternalLink>. Changed here: one of its two
          oboes is shown, its files are compressed, and numbers, key labels and highlights are added. Coelho’s and Pandit’s oboes are
          not this Howarth, so some screws sit differently or are missing.
        </p>
        <p>
          The flat drawing is simplified and not to scale. Some keywork is left out, and layouts differ between oboes. Coelho
          also describes an unnumbered bell screw, which not every oboe has.
        </p>
      </section>
    </div>
  );
}

type ScrewPanelProps = { n: number; note?: string; onChoose: (n: number) => void; onWatch: (at: number) => void };

function ScrewPanel({ n, note, onChoose, onWatch }: ScrewPanelProps) {
  const { name, what, test } = SCREWS[n];
  const at = TEST_ORDER.indexOf(n);
  const step = (by: number) => onChoose(TEST_ORDER[at < 0 ? 0 : (at + by + TEST_ORDER.length) % TEST_ORDER.length]);
  return (
    <aside className="panel" aria-live="polite">
      <div className="t">
        <b>{n}</b>
        {/* Keeps note names such as F-sharp on one line. */}
        <h2>{name.split(/([A-G]-(?:flat|sharp))/).map((part, i) => (i % 2 ? <span key={i} className="nb">{part}</span> : part))}</h2>
      </div>
      <dl>
        <div><dt>What it does</dt><dd>{what}</dd></div>
        {test && (
          <>
            <div><dt>Play</dt><dd>{test.play}</dd></div>
            <div><dt>Tap</dt><dd>{test.tap}</dd></div>
            <div><dt>Where to look</dt><dd>{test.find}</dd></div>
          </>
        )}
      </dl>
      {note && <p className="soft no-test">{note}</p>}
      {test ? <WatchButton at={test.at} onWatch={onWatch} /> : <p className="soft no-test">The video has no test for this screw.</p>}
      {test?.videoNumber && <p className="soft">Anish Pandit calls it screw {test.videoNumber}.</p>}
      <div className="steps">
        <button type="button" onClick={() => step(-1)}>Previous test</button>
        <button type="button" onClick={() => step(1)}>Next test</button>
      </div>
      <p className="soft arrows">The ← and → keys step through the screws by number.</p>
    </aside>
  );
}

function ScrewList({ numbers, onChoose }: { numbers: number[]; onChoose: (n: number) => void }) {
  return (
    <ul className="tests">
      {numbers.map((n) => {
        const { name, what, test } = SCREWS[n];
        return (
          <li key={n}>
            <button type="button" onClick={() => onChoose(n)}>
              <b>{n}</b>
              <strong>{name}</strong>
              <span className="do">{test ? inBrief(test) : what}</span>
              <span>{test && clock(test.at)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
