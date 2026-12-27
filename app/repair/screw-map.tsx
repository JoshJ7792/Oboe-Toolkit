"use client";

import { useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { PageHead } from "@/components/page-head";
import { scrollToElement } from "@/lib/scroll";
import { LowerJoint, UpperJoint } from "./joints";
import { GUIDE, IDEAS, SCREWS, TEST_ORDER, VIDEO, type Test } from "./screws";

const FIRST = 5;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);
const inBrief = (t: Test) =>
  t.summary ?? `Play ${t.play.replace(/^(Low|High|Forked)/, lowerFirst)}. Tap ${lowerFirst(t.tap)}.`;

function WatchLink({ at }: { at: number }) {
  return <ExternalLink href={`https://youtu.be/k7OSiHLRedc?t=${at}`}>Watch at {clock(at)}</ExternalLink>;
}

export function ScrewMap() {
  const [chosen, setChosen] = useState(FIRST);
  const showOnDrawing = (n: number) => {
    setChosen(n);
    scrollToElement(document.getElementById(`screw-${n}`), "center");
  };
  const untested = Object.keys(SCREWS).map(Number).filter((n) => !SCREWS[n].test);
  return (
    <div className="repair">
      <PageHead title="What each oboe screw does">
        Tap a number. The keys it links light up, with the playing test for it and the moment to watch.
      </PageHead>
      <section className="map band">
        <div className="work">
          <div>
            <div className="joints">
              <figure><figcaption>Upper joint</figcaption><UpperJoint chosen={chosen} onChoose={setChosen} /></figure>
              <figure><figcaption>Lower joint</figcaption><LowerJoint chosen={chosen} onChoose={setChosen} /></figure>
            </div>
            <div className="key">
              <span className="k0"><i />Has a test in the video</span>
              <span className="k2"><i />Not in the video</span>
            </div>
          </div>
          <ScrewPanel n={chosen} onChoose={setChosen} />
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
        <p className="soft">Choose one to see it on the drawing.</p>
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
          The drawing is simplified and not to scale. Some keywork is left out, and layouts differ between oboes. Coelho
          also describes an unnumbered bell screw, which not every oboe has.
        </p>
      </section>
    </div>
  );
}

function ScrewPanel({ n, onChoose }: { n: number; onChoose: (n: number) => void }) {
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
