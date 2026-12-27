"use client";

import { useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { PageHead } from "@/components/page-head";
import { scrollToElement, scrollToScrew } from "@/lib/scroll";
import { LowerJoint, UpperJoint } from "./joints";
import { Oboe3D } from "./oboe-3d";
import { GUIDE, IDEAS, SCREWS, TEST_ORDER, VIDEO, type Test } from "./screws";
import { SPOTS } from "./spots";

const FIRST = 5;
const MODEL = "https://sketchfab.com/3d-models/oboe-howarth-conservatoire-s20c-instrument-bfa1bb7fd7ef4f7c9d3c843f481a38c8";
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);
const inBrief = (t: Test) =>
  t.summary ?? `Play ${t.play.replace(/^(Low|High|Forked)/, lowerFirst)}. Tap ${lowerFirst(t.tap)}.`;

function WatchLink({ at }: { at: number }) {
  return <ExternalLink href={`https://youtu.be/k7OSiHLRedc?t=${at}`}>Watch at {clock(at)}</ExternalLink>;
}

export function ScrewMap() {
  const [chosen, setChosen] = useState(FIRST);
  const [picks, setPicks] = useState(0);
  const [flat, setFlat] = useState(false);
  const [failed, setFailed] = useState(false);
  const choose = (n: number) => {
    setChosen(n);
    setPicks(picks + 1);
  };
  const showOnDrawing = (n: number) => {
    choose(n);
    if (flat) scrollToScrew(document.getElementById(`screw-${n}`));
    else scrollToElement(document.getElementById("oboe-3d"));
  };
  const untested = Object.keys(SCREWS).map(Number).filter((n) => !SCREWS[n].test);
  return (
    <div className="repair">
      <PageHead title="What each oboe screw does">
        Drag to spin the oboe. Tap a number to turn to that screw, see the keys it links and get its playing test.
      </PageHead>
      <section className="map band">
        <div className="kind" role="group" aria-label="Picture">
          <button type="button" aria-pressed={!flat} onClick={() => { setFlat(false); setFailed(false); }}>3D oboe</button>
          <button type="button" aria-pressed={flat} onClick={() => setFlat(true)}>Flat drawing with all 20 screws</button>
        </div>
        {failed && <p role="status">The 3D oboe could not load in this browser, so here is the flat drawing.</p>}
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
          ) : (
            <Oboe3D chosen={chosen} picks={picks} onChoose={choose} onFail={() => { setFailed(true); setFlat(true); }} />
          )}
          <ScrewPanel n={chosen} note={flat ? undefined : SPOTS[chosen].note} onChoose={choose} />
        </div>
      </section>
      <section className="band">
        <h2>How to adjust by playing</h2>
        <p className="soft">
          From Anish Pandit’s video. Play a note, lightly tap a small linked key, and turn its screw until the tap no
          longer disturbs the sound.
        </p>
        <ul className="points">
          {IDEAS.map((idea) => <li key={idea.at}><b>{idea.title}</b> {idea.text} <WatchLink at={idea.at} /></li>)}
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
          Screw numbers and functions follow Carlos Coelho’s <ExternalLink href={GUIDE}>Oboe Adjustment Guide</ExternalLink>.
          The method and playing tests are from Anish Pandit’s video,{" "}
          <ExternalLink href={VIDEO}>Oboe Adjustment Using Only Playing Tests</ExternalLink>. Both are reworded here.
        </p>
        <p>
          3D model: <ExternalLink href={MODEL}>Oboe - Howarth Conservatoire S20C (Instrument)</ExternalLink> by{" "}
          <ExternalLink href="https://sketchfab.com/WarderiiK">WarderiiK</ExternalLink>, used under{" "}
          <ExternalLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</ExternalLink>. Changed here: one of its two
          oboes is shown, its files are compressed, and numbers and highlights are added. Coelho’s and Pandit’s oboes are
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

function ScrewPanel({ n, note, onChoose }: { n: number; note?: string; onChoose: (n: number) => void }) {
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
      {test ? <div className="go"><WatchLink at={test.at} /></div> : <p className="soft no-test">The video has no test for this screw.</p>}
      {test?.videoNumber && <p className="soft">Anish Pandit calls it screw {test.videoNumber}.</p>}
      <div className="steps">
        <button type="button" onClick={() => step(-1)}>Previous test</button>
        <button type="button" onClick={() => step(1)}>Next test</button>
      </div>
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
