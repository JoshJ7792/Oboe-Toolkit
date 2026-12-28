"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { PracticeButton } from "@/components/practice-button";
import { capitalize, LISTS_SURVEYED, together } from "@/lib/format";
import {
  drawRound, forInstrument, makeLongList, type Asked, type Instrument, type LongList, type MockPiece, type Round,
} from "@/lib/mock-audition";
import { stop } from "@/lib/now-playing";
import { usePracticeList } from "@/lib/practice-list";
import { scrollToElement } from "@/lib/scroll";
import { openBell } from "./bell";
import { Stage } from "./stage";

type Props = { lists: LongList[]; excerpts: MockPiece[] };

const ROUNDS: { value: Round; label: string }[] = [
  { value: "first", label: "First round" },
  { value: "semifinal", label: "Semifinal" },
  { value: "final", label: "Final" },
];
const INSTRUMENTS: { value: Instrument; label: string }[] = [
  { value: "oboe", label: "Oboe" },
  { value: "english horn", label: "English horn" },
  { value: "both", label: "Both" },
];
const KINDS = [["orchestra", "Orchestras"], ["festival", "Festivals"], ["youth orchestra", "Youth orchestras"], ["school", "Schools"]];

const MOZART: MockPiece = {
  id: "mozart", title: "Wolfgang Amadeus Mozart, Oboe Concerto in C major, K. 314", detail: "I, exposition", type: "solo", instrument: "oboe",
  study: [{ href: "/repertoire#r-mozart-concerto-k314", label: "About this piece" }],
};
const OWN_SOLO: MockPiece = { id: "own-solo", title: "A solo of your choice", detail: "About two minutes", type: "solo", instrument: "oboe", study: [] };

const newSeed = () => 1 + Math.floor(Math.random() * 999_999);

export function MockAudition(props: Props) {
  return (
    <Suspense fallback={<Generator {...props} params={new URLSearchParams()} />}>
      <FromAddress {...props} />
    </Suspense>
  );
}

function FromAddress(props: Props) {
  return <Generator {...props} params={useSearchParams()} />;
}

/** Everything about the audition is in the address, so it can be reloaded or sent to a friend. */
function Generator({ lists, excerpts, params }: Props & { params: URLSearchParams }) {
  const saved = usePracticeList();
  const [strict, setStrict] = useState(true);
  const [bell, setBell] = useState<ReturnType<typeof openBell> | null>(null);
  // How far the player got, and in which draw, so a new draw starts clean.
  const [played, setPlayed] = useState<{ address: string; count: number } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLHeadingElement>(null);

  const real = lists.find((l) => l.id === params.get("list"));
  const source = real ? real.id : params.get("list") === "practice" ? "practice" : "";
  const from = real?.pieces ?? (source === "practice" ? excerpts.filter((e) => saved.includes(e.id)) : excerpts);
  const has = (i: Instrument) => from.some((p) => p.type === "excerpt" && p.instrument === i);
  const mixed = has("oboe") && has("english horn");
  const wanted = INSTRUMENTS.find((i) => i.value === params.get("instrument"))?.value ?? (source ? "both" : "oboe");
  const instrument = mixed ? wanted : "both";
  const round = ROUNDS.find((r) => r.value === params.get("round")) ?? ROUNDS[0];
  const seed = Number(params.get("draw")) || 0;

  const long = source
    ? [...(real || !from.length ? [] : [OWN_SOLO]), ...forInstrument(from, instrument)]
    : [instrument === "english horn" ? OWN_SOLO : MOZART, ...makeLongList(excerpts, instrument, Number(params.get("long")) || 1)];
  const short = seed && long.length ? drawRound(long, round.value, seed) : null;
  const address = params.toString();
  const heard = played?.address === address ? played.count : 0;
  const next = ROUNDS[ROUNDS.indexOf(round) + 1];

  const go = (changes: Record<string, string | null>) => {
    const to = new URLSearchParams(address);
    for (const [name, value] of Object.entries(changes)) if (value) to.set(name, value); else to.delete(name);
    window.history.replaceState(null, "", window.location.pathname + (to.size ? `?${to}` : ""));
  };
  const draw = (changes: Record<string, string | null> = {}) => {
    go({ ...changes, draw: String(newSeed()) });
    if (short) scrollToElement(form.current); // the buttons are below the list that just changed
  };

  // After the round, the page behind has changed from the list to the review.
  useEffect(() => {
    if (!heard) return;
    result.current?.focus({ preventScroll: true });
    scrollToElement(result.current);
  }, [heard]);

  const start = () => {
    stop(); // a recording still playing in the corner would give the excerpt away
    setPlayed(null);
    setBell(openBell());
  };
  const leave = (count: number) => {
    bell?.close();
    setBell(null);
    if (count) setPlayed({ address, count });
  };

  return (
    <section className="band mock">
      <form ref={form} className="tools" onSubmit={(e) => e.preventDefault()}>
        <div className="field wide">
          <label>
            Long list
            <select value={source} onChange={(e) => go({ list: e.target.value, instrument: null, long: null, draw: null })}>
              <option value="">Made up from the most requested excerpts</option>
              <option value="practice">My practice list</option>
              {KINDS.map(([kind, label]) => {
                const ofKind = lists.filter((l) => l.kind === kind);
                return ofKind.length > 0 && (
                  <optgroup key={kind} label={label}>
                    {ofKind.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </optgroup>
                );
              })}
            </select>
          </label>
        </div>
        {mixed && <Choices legend="Instrument" options={INSTRUMENTS} value={instrument} onChoose={(v) => go({ instrument: v, draw: null })} />}
        <Choices legend="Round" options={ROUNDS} value={round.value} onChoose={(v) => go({ round: v })} />
      </form>

      {!long.length && (
        <p className="empty">
          Your practice list is empty. Open an <Link href="/excerpts">excerpt</Link> and choose “Add to practice list”, or pick another list here.
        </p>
      )}

      {!!long.length && !short && (
        <>
          <div className="actions">
            <button type="button" className="play" onClick={() => draw()}>Draw the short list</button>
            {!source && <button type="button" onClick={() => go({ long: String(newSeed()) })}>Make a different long list</button>}
          </div>
          <h2>The long list</h2>
          <p className="soft">
            {source
              ? `${long.length} pieces to have ready.`
              : `${long.length} pieces to have ready. Excerpts that more of the ${LISTS_SURVEYED} audition lists we surveyed ask for come up more often.`}
            {real && <> See <Link href={`/auditions#p-${real.id}`}>the real audition</Link>.</>}
          </p>
          <ul className="rows">{long.map((p) => <li key={p.id}><Piece piece={p} /></li>)}</ul>
        </>
      )}

      {short && (
        <>
          {heard ? (
            <>
              <h2 ref={result} tabIndex={-1}>How did it go?</h2>
              <p>
                {heard < short.asked.length
                  ? `The panel heard ${heard} of ${short.asked.length}. A round that ends early isn’t always bad news: sometimes they have already decided to advance you.`
                  : "The panel heard everything on the short list."}{" "}
                Put anything that felt shaky on your practice list.
              </p>
            </>
          ) : (
            <>
              <h2 aria-live="polite">{round.label}: {short.asked.length} of {long.length}</h2>
              <p className="soft">Take a few minutes to warm up and put your music in this order.</p>
            </>
          )}
          <ol className="rows asked">
            {short.asked.map((p, i) => <li key={p.id}><Piece piece={p} review={heard > 0} missed={heard > 0 && i >= heard} /></li>)}
          </ol>
          <label className="check">
            <input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
            <span>
              Let the panel interrupt
              <span className="soft">A bell means stop. They may also end the round early{round.value !== "first" && ", or ask to hear something again"}.</span>
            </span>
          </label>
          <div className="actions">
            {heard > 0 && next && <button type="button" className="play" onClick={() => draw({ round: next.value })}>Go on to the {next.label.toLowerCase()}</button>}
            <button type="button" className={heard && next ? undefined : "play"} onClick={start}>{heard ? "Play this round again" : "Start the audition"}</button>
            <button type="button" onClick={() => draw()}>Draw again</button>
          </div>
          <details>
            <summary><h3>Cut this time</h3><div className="side">{long.length - short.asked.length}</div></summary>
            <ul className="rows cut">
              {long.filter((p) => !short.asked.some((a) => a.id === p.id)).map((p) => <li key={p.id}><Piece piece={p} /></li>)}
            </ul>
          </details>
          {!source && <p><button type="button" className="text more" onClick={() => go({ long: String(newSeed()), draw: null })}>Make a different long list</button></p>}
          {bell && <Stage key={address} short={short} strict={strict} round={round.label} ring={bell.ring} onLeave={leave} />}
        </>
      )}
    </section>
  );
}

type ChoiceProps<T extends string> = { legend: string; options: { value: T; label: string }[]; value: T; onChoose: (value: T) => void };

function Choices<T extends string>({ legend, options, value, onChoose }: ChoiceProps<T>) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input type="radio" name={legend} value={o.value} checked={o.value === value} onChange={() => onChoose(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Piece({ piece: p, review, missed }: { piece: MockPiece | Asked; review?: boolean; missed?: boolean }) {
  const part = p.part ?? (p.instrument === "oboe" ? "" : capitalize(p.instrument));
  return (
    <div className="row">
      <div>
        <h3>{together(p.title)}</h3>
        <div className="soft">{[part, p.detail].filter(Boolean).join(": ")}</div>
        {missed && <div className="soft">Not heard</div>}
      </div>
      <div className="side">
        {review
          ? p.study.map((s) => s.excerptId && (
              <div key={s.href}>
                {p.study.length > 1 && <span>{s.label} </span>}
                <PracticeButton id={s.excerptId} of={p.study.length > 1 ? s.label : p.title} />
              </div>
            ))
          : p.study.map((s) => <div key={s.href}><Link href={s.href}>{s.label}</Link></div>)}
      </div>
    </div>
  );
}
