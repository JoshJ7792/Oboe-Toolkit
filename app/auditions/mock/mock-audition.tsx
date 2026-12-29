"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { PracticeButton } from "@/components/practice-button";
import { usePrep } from "@/components/prep-provider";
import { LISTS_SURVEYED, together } from "@/lib/format";
import {
  answerTo, chosenFrom, drawRound, forInstrument, makeLongList, questionFor, type Asked, type Instrument, type LongList, type MockPiece, type MusicFor, type Round,
} from "@/lib/mock-audition";
import { stop } from "@/lib/now-playing";
import { PARTS } from "@/lib/parts";
import { usePracticeList } from "@/lib/practice-list";
import { ownId, pieceOf } from "@/lib/prep";
import { scrollToElement } from "@/lib/scroll";
import { Choices } from "../choices";
import { Booklet, hasPages, musicOf, PartLinks, passage } from "./music";
import { SaveRound } from "./save-round";
import { Stage } from "./stage";

type Props = { lists: LongList[]; excerpts: MockPiece[]; music: MusicFor };

const ROUNDS: { value: Round; label: string }[] = [
  { value: "first", label: "First round" },
  { value: "semifinal", label: "Semifinal" },
  { value: "final", label: "Final" },
];
/** What a made-up list is for. */
const CHAIRS: { value: Instrument; label: string }[] = [
  { value: "oboe", label: "First oboe" },
  { value: "oboe 2", label: "Second oboe" },
  { value: "english horn", label: "English horn" },
  { value: "both", label: "Oboe and English horn" },
];
const KINDS = [["orchestra", "Orchestras"], ["festival", "Festivals"], ["youth orchestra", "Youth orchestras"], ["school", "Schools"]];

const MOZART: MockPiece = {
  id: "mozart", title: "Wolfgang Amadeus Mozart, Oboe Concerto in C major, K. 314", detail: "I, exposition", type: "solo", instrument: "oboe", parts: ["Oboe 1"],
  study: [{ href: "/repertoire#r-mozart-concerto-k314", label: "About this piece" }],
};
const OWN_SOLO: MockPiece = { id: "own-solo", title: "A solo of your choice", detail: "About two minutes", type: "solo", instrument: "oboe", parts: ["Oboe 1"], study: [] };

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
function Generator({ lists, excerpts, music, params }: Props & { params: URLSearchParams }) {
  const saved = usePracticeList();
  const { who, prep } = usePrep();
  const [strict, setStrict] = useState(true);
  const [playing, setPlaying] = useState(false);
  // Which draw has its music open, so a new draw starts closed.
  const [open, setOpen] = useState("");
  // How far the player got, and in which draw, so a new draw starts clean.
  const [played, setPlayed] = useState<{ address: string; count: number } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLHeadingElement>(null);

  const real = lists.find((l) => l.id === params.get("list"));
  const own = prep.lists.find((l) => ownId(l.id) === params.get("list"));
  const source = real ? real.id : own ? ownId(own.id) : params.get("list") === "practice" ? "practice" : "";
  // Some lists leave English horn up to the player, so ask before including it.
  const question = real && questionFor(real);
  const choice = answerTo(question, params.get("choice"));
  const waiting = !!question && !choice;
  const from = (real && chosenFrom(real, choice)) ?? own?.pieces.map((key) => pieceOf(key, excerpts)) ?? (source === "practice" ? excerpts.filter((e) => saved.includes(e.id)) : excerpts);
  const present = PARTS.filter((part) => from.some((p) => p.type === "excerpt" && p.parts.includes(part)));
  const parts: { value: Instrument; label: string }[] = [
    { value: "both", label: "Every part" },
    ...present.map((part) => (part === "Oboe 1" && !present.includes("Oboe 2") ? { value: "oboe" as const, label: "Oboe" } : { value: part.toLowerCase() as Instrument, label: part })),
  ];
  const players = source ? parts : CHAIRS;
  const instrument = players.find((i) => i.value === params.get("instrument"))?.value ?? players[0].value;
  const round = ROUNDS.find((r) => r.value === params.get("round")) ?? ROUNDS[0];
  const seed = Number(params.get("draw")) || 0;

  const long = source
    ? [...(real || !from.length ? [] : [OWN_SOLO]), ...forInstrument(from, instrument)]
    : [instrument === "english horn" ? OWN_SOLO : MOZART, ...makeLongList(excerpts, instrument, Number(params.get("long")) || 1)];
  const shown = long.filter((p) => p.type === "solo" || hasPages(p, music));
  const canLimit = shown.length < long.length && shown.filter((p) => p.type === "excerpt").length >= 3;
  const limited = canLimit && params.get("music") === "here";
  const short = seed && long.length && !waiting ? drawRound(limited ? shown : long, round.value, seed) : null;
  const address = params.toString();
  const missing = short?.asked.filter((p) => !hasPages(p, music)).length ?? 0;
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
    setPlaying(true);
  };
  const leave = (count: number) => {
    setPlaying(false);
    if (count) setPlayed({ address, count });
  };

  // An own list arrives a moment after the page. Until then another list would show in its place.
  if (!own && params.get("list")?.startsWith("own-") && who !== "off") {
    return (
      <section className="band mock">
        {who === "loading" ? <p className="soft">Opening your list</p> : (
          <p className="empty">
            {who === "signed out" ? <>This list belongs to an account. <Link href="/sign-in?back=%2Fauditions%2Fprep">Sign in</Link> to use it, or </> : "This list isn’t in your account. "}
            <button type="button" className="text" onClick={() => go({ list: null, draw: null })}>{who === "signed out" ? "play from another list" : "Play from another list"}</button>
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="band mock">
      <form ref={form} className="tools" onSubmit={(e) => e.preventDefault()}>
        <div className="field wide">
          <label>
            Long list
            <select value={source} onChange={(e) => go({ list: e.target.value, choice: null, instrument: null, long: null, draw: null })}>
              <option value="">Made up from the most requested excerpts</option>
              <option value="practice">My practice list</option>
              {prep.lists.length > 0 && (
                <optgroup label="My own lists">
                  {prep.lists.map((l) => <option key={l.id} value={ownId(l.id)}>{l.name}</option>)}
                </optgroup>
              )}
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
        {question && <Choices legend={question.ask} options={question.options} value={choice} onChoose={(v) => go({ choice: v, instrument: null, draw: null })} />}
        {!waiting && (!source || present.length > 1) && (
          <Choices legend={source ? "Part" : "Audition for"} options={players} value={instrument} onChoose={(v) => go({ instrument: v, draw: null })} />
        )}
        <Choices legend="Round" options={ROUNDS} value={round.value} onChoose={(v) => go({ round: v })} />
        {canLimit && !waiting && (
          <label className="check">
            <input type="checkbox" checked={limited} onChange={(e) => go({ music: e.target.checked ? "here" : null })} />
            <span>Only ask for excerpts with music on this site<span className="soft">{shown.filter((p) => p.type === "excerpt").length} of the {long.filter((p) => p.type === "excerpt").length} excerpts on this list</span></span>
          </label>
        )}
      </form>

      {!long.length && (
        <p className="empty">
          Your practice list is empty. Open an <Link href="/excerpts">excerpt</Link> and choose “Add to practice list”, or pick another list here.
        </p>
      )}

      {waiting && <p className="soft">Answer the question above, and your long list will show here.</p>}

      {!!long.length && !waiting && !short && (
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
              <SaveRound key={address + heard} pieces={short.asked.slice(0, heard)} asked={short.asked.length} round={round.label}
                list={real?.name ?? own?.name ?? (source ? "My practice list" : "Most requested excerpts")} />
            </>
          ) : (
            <>
              <h2 aria-live="polite">{round.label}: {short.asked.length} of {long.length}</h2>
              <p>
                {missing === 0 ? "The music for every piece comes up as you play." : missing === short.asked.length
                  ? "None of this music is on the site yet, so put your own parts in this order."
                  : `The music comes up as you play, except for ${missing} of the ${short.asked.length}. Have your own part ready for those.`}
                {real && missing < short.asked.length && " Some lists ask for more bars than our pages show, so check the passages first."}
              </p>
            </>
          )}
          <ol className="rows asked">
            {short.asked.map((p, i) => <li key={p.id}><Piece piece={p} music={music} review={heard > 0} missed={heard > 0 && i >= heard} /></li>)}
          </ol>
          <label className="check">
            <input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
            <span>
              Let the panel interrupt
              <span className="soft">When the screen turns bright, stop. They may also end the round early{round.value !== "first" && ", or ask to hear something again"}.</span>
            </span>
          </label>
          <div className="actions">
            {heard > 0 && next && <button type="button" className="play" onClick={() => draw({ round: next.value })}>Go on to the {next.label.toLowerCase()}</button>}
            <button type="button" className={heard && next ? undefined : "play"} onClick={start}>{heard ? "Play this round again" : "Start the audition"}</button>
            <button type="button" onClick={() => draw()}>Draw again</button>
            {missing < short.asked.length && (
              <button type="button" aria-expanded={open === address} onClick={() => setOpen(open === address ? "" : address)}>
                {open === address ? "Close the music" : "See all the music in order"}
              </button>
            )}
          </div>
          {open === address && <Booklet pieces={short.asked} music={music} />}
          <details>
            <summary><h3>Cut this time</h3><div className="side">{long.length - short.asked.length}</div></summary>
            <ul className="rows cut">
              {long.filter((p) => !short.asked.some((a) => a.id === p.id)).map((p) => <li key={p.id}><Piece piece={p} /></li>)}
            </ul>
          </details>
          {!source && <p><button type="button" className="text more" onClick={() => go({ long: String(newSeed()), draw: null })}>Make a different long list</button></p>}
          {playing && <Stage key={address} short={short} music={music} strict={strict} round={round.label} onLeave={leave} />}
        </>
      )}
    </section>
  );
}

function Piece({ piece: p, music, review, missed }: { piece: MockPiece | Asked; music?: MusicFor; review?: boolean; missed?: boolean }) {
  return (
    <div className="row">
      <div>
        <h3>{together(p.title)}</h3>
        <div className="soft">{passage(p)}</div>
        {music && !review && !hasPages(p, music) && <div className="soft">Bring your own part. <PartLinks sets={musicOf(p, music)} /></div>}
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
