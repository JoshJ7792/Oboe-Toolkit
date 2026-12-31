"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { FollowBar, FollowTimings, type Timings } from "@/components/follow-bar";
import { moveBy, oddBars, tapAt, tapsOf, timingOf, type Taps } from "@/lib/bar-times";
import { barAt, placeOf } from "@/lib/follow";
import { timeNow } from "@/lib/follow-clock";
import { playerFor, withLeadIn } from "@/lib/listen";
import type { Book } from "@/lib/music-stand";
import { play, useNowPlaying, type Track } from "@/lib/now-playing";
import { saveTiming, useTimings } from "@/lib/own-timings";
import { usePlayback } from "@/lib/playback";

type Props = { piece: string; books: Book[]; tracks: Track[]; timings: Timings };

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(2).padStart(5, "0")}`;
/** How long before a bar the recording starts, to get into the beat again. */
const LEAD = 4;
/** Solo starts are partly estimates, and the first bar line can come before the oboe, so tapping starts well ahead of them. */
const LEAD_IN = 12;

export function TapAlong({ piece, books, tracks, timings }: Props) {
  const [choice, setChoice] = useState(0);
  const track = tracks[choice];
  const source = playerFor(track.recording)!.id;
  return (
    <>
      <div className="tools">
        <label className="field wide">Recording
          <select value={choice} onChange={(e) => setChoice(Number(e.target.value))}>
            {tracks.map((t, i) => <option key={i} value={i}>{[t.recording.performers, t.recording.passage].filter(Boolean).join(", ")}</option>)}
          </select>
        </label>
      </div>
      <FollowTimings timings={timings} piece={piece}>
        <Tapping key={source} {...{ piece, books, track, source, timings }} />
      </FollowTimings>
    </>
  );
}

function Tapping({ piece, books, track, source, timings }: Omit<Props, "tracks"> & { track: Track; source: string }) {
  const all = useTimings(piece, timings);
  const mine = all?.[source] !== timings[source];
  const pages = books.flatMap((b) => b.pages!.map((page) => ({ page, book: b })));
  const firstBar = Math.min(...books[0].pages!.flatMap((p) => p.lines!.map((l) => l.from)));
  const [draft, setDraft] = useState<Taps>();
  // Until something is tapped, it shows what is already there.
  const taps = draft ?? tapsOf(all?.[source]);
  const bars = Object.keys(taps).map(Number).sort((a, b) => a - b);
  const [next, setNext] = useState(firstBar);
  const [undo, setUndo] = useState<{ taps: Taps; next: number }[]>([]);
  const [checking, setChecking] = useState(false);
  const [bookId, setBookId] = useState(books[0].id);
  const [heard, setHeard] = useState<number>();
  const [said, setSaid] = useState("");
  const playback = usePlayback();
  const here = playback?.id === source ? playback : undefined;
  const now = useNowPlaying();
  const loaded = !!now && playerFor(now.recording)?.id === source;

  const change = (to: Taps, bar = next) => {
    if (to === taps) return setSaid("That would move a bar past its neighbour.");
    setUndo([...undo.slice(-200), { taps, next }]);
    setDraft(to);
    saveTiming(piece, source, timingOf(to));
    setNext(bar);
    setSaid("");
  };
  const tap = () => {
    if (!here?.playing || checking) return;
    change(tapAt(taps, next, timeNow(here)), next + 1);
  };
  const back = () => {
    const last = undo.at(-1);
    if (!last) return;
    setUndo(undo.slice(0, -1));
    setDraft(last.taps);
    saveTiming(piece, source, timingOf(last.taps));
    setNext(last.next);
  };
  const forget = () => {
    saveTiming(piece, source);
    setDraft(undefined);
    setUndo([]);
    setNext(firstBar);
  };
  const goTo = (bar: number) => {
    setNext(bar);
    if (taps[bar]) here?.seek(Math.max(0, taps[bar][0] - LEAD));
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify({ excerpt: piece, source, timing: timingOf(taps) }));
      setSaid("Copied. Paste it in a message to have it put on the site.");
    } catch {
      setSaid("This browser did not allow copying.");
    }
  };

  // Keeps the clock exact between taps, and turns the page while checking.
  const look = useEffectEvent(() => {
    const bar = barAt(timingOf(taps), timeNow(here!));
    setHeard(bar === undefined ? undefined : Math.floor(bar));
  });
  useEffect(() => {
    if (!here) return;
    let frame = 0;
    const each = () => {
      look();
      frame = requestAnimationFrame(each);
    };
    each();
    return () => cancelAnimationFrame(frame);
  }, [here]);

  const press = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== " " || e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest("select, input, audio, a, summary")) return;
    // Without this, a button pressed earlier would be pressed again.
    e.preventDefault();
    if (e.type === "keydown" && !e.repeat) tap();
  });
  useEffect(() => {
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", press);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", press);
    };
  }, []);

  const shownBar = checking ? heard ?? next : next;
  const inBook = pages.filter((p) => p.book.id === bookId);
  const { page } = inBook.find((p) => placeOf(p.page.lines, shownBar)) ?? inBook.findLast((p) => p.page.lines![0].from <= shownBar) ?? inBook[0];
  // Nothing is printed after the last bar, so its end is marked instead.
  const target = checking ? undefined : placeOf(page.lines, next) ?? placeOf(page.lines, next - 0.001);
  const odd = new Set(oddBars(taps));

  return (
    <div className="tapping">
      <div className="tap-controls">
        <div className="tap-row">
          {!loaded ? <button type="button" onClick={() => play({ ...track, recording: withLeadIn(track.recording, LEAD_IN) })}>Play the recording</button> : (
            <>
              <button type="button" disabled={!here} onClick={() => (here!.playing ? here!.pause() : here!.play())}>{here?.playing ? "Pause" : "Play"}</button>
              <button type="button" disabled={!here} onClick={() => here!.seek(Math.max(0, timeNow(here!) - 5))}>Back 5 seconds</button>
            </>
          )}
          <button type="button" aria-pressed={checking} onClick={() => setChecking(!checking)}>Watch it back</button>
          <button type="button" disabled={!undo.length} onClick={back}>Undo</button>
        </div>
        <button
          type="button" className="tap-here" disabled={!here?.playing || checking}
          onPointerDown={(e) => e.button === 0 && tap()}
          // Screen readers press without a pointer.
          onClick={(e) => e.detail === 0 && tap()}
        >
          {checking ? "Watching" : `Tap where bar ${next} starts`}
        </button>
      </div>
      <p className="soft" role="status">{said || (checking
        ? "The bar moves with your times. Press Watch it back again to go on tapping."
        : "Play the recording, then press Space or the wide button on every first beat. The marker shows the bar line that comes next. After the last bar, tap once more where it ends.")}</p>
      {books.length > 1 && (
        <div className="tap-row" role="group" aria-label="Part or score">
          {books.map((b) => <button key={b.id} type="button" aria-pressed={b.id === bookId} onClick={() => setBookId(b.id)}>{b.title}</button>)}
        </div>
      )}
      <span className="marked">
        {/* eslint-disable-next-line @next/next/no-img-element -- the untouched scan */}
        <img src={page.src} alt={page.alt} width={page.width} height={page.height} draggable={false} />
        {checking ? <FollowBar lines={page.lines} /> : target && (
          <span className="follow-bar" style={{ left: `${target.x / 10}%`, top: `${target.line.top / 10}%`, height: `${(target.line.bottom - target.line.top) / 10}%` }} />
        )}
      </span>
      <h2>Bar times</h2>
      <p className="soft">Press a bar to hear it from four seconds earlier and tap on from there. A marked bar is much longer or shorter than the bars beside it, so listen for a missed tap or real rubato.</p>
      <div className="tap-row">
        <label className="tap-bar">Next bar <input type="number" min={0} value={next} onChange={(e) => e.target.value && setNext(Math.max(0, Math.floor(Number(e.target.value))))} /></label>
        {[-0.05, 0.05].map((by) => <button key={by} type="button" disabled={!taps[next]} onClick={() => change(moveBy(taps, by, next))}>{`Bar ${next} ${by < 0 ? "earlier" : "later"}`}</button>)}
        {[-0.05, 0.05].map((by) => <button key={by} type="button" disabled={!bars.length} onClick={() => change(moveBy(taps, by))}>{by < 0 ? "All earlier" : "All later"}</button>)}
      </div>
      <ol className="tap-list">
        {bars.map((bar) => (
          <li key={bar}>
            <button type="button" aria-current={bar === next || undefined} className={odd.has(bar) ? "odd" : undefined} onClick={() => goTo(bar)}>
              <b>{bar}</b> {clock(taps[bar][0])}{odd.has(bar) && <span className="hidden"> unusual length</span>}
            </button>
          </li>
        ))}
      </ol>
      <div className="tap-row">
        <button type="button" disabled={!timingOf(taps).length} onClick={copy}>Copy the times</button>
        <button type="button" disabled={!mine} onClick={forget}>Forget my times</button>
      </div>
      <p className="soft">Your times stay in this browser, and the bar uses them here from now on. Each press of earlier or later is a twentieth of a second.</p>
    </div>
  );
}
