"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { usePrep } from "@/components/prep-provider";
import { longDate, together } from "@/lib/format";
import { answerTo, chosenFrom, questionFor, type LongList, type MockPiece } from "@/lib/mock-audition";
import { keyOf, MOST, pieceOf, type Plan } from "@/lib/prep";
import { Choices } from "../choices";
import { passage } from "../mock/music";
import { addDays, aimFor, daysBetween, planDays, roundFor, type PlanDay } from "@/lib/prep-plan";

type Props = { lists: LongList[]; excerpts: MockPiece[]; today: string };

const KINDS = [["own", "My own lists"], ["orchestra", "Orchestras"], ["festival", "Festivals"], ["youth orchestra", "Youth orchestras"], ["school", "Schools"]];
/** What a visitor sees of a plan before joining. */
const SAMPLE_DAYS = 3;

const weekday = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
const excerptKeys = (pieces: MockPiece[]) => [...new Set(pieces.filter((p) => p.type === "excerpt").map(keyOf))];

export function PlanSection({ lists, excerpts, today }: Props) {
  const { who, prep, change } = usePrep();
  const [tried, setTried] = useState<Plan>();
  const [editing, setEditing] = useState(false);
  const plan = prep.plan ?? tried;
  const list = plan && lists.find((l) => l.id === plan.list);

  const keep = (next: Plan) => {
    if (who === "member") void change({ do: "save plan", plan: next });
    else setTried(next);
  };
  const make = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const chosen = lists.find((l) => l.id === form.get("list"))!;
    const ours = excerptKeys(chosen.pieces);
    // An excerpt counts as shaky when it felt that way at least a third of the time.
    const shaky = ours.filter((k) => prep.tally[k] && prep.tally[k][1] * 3 >= prep.tally[k][0]);
    const next: Plan = { list: chosen.id, from: today, to: String(form.get("to")), perDay: Number(form.get("perDay")), shaky, done: [] };
    setEditing(false);
    keep(next);
  };

  if (!plan || !list || editing) {
    return (
      <div>
        <h2>Your plan</h2>
        {plan && !list && <p className="soft">The list this plan used isn’t here any more. Choose another.</p>}
        <form className="tools" onSubmit={make}>
          <div className="field wide">
            <label htmlFor="plan-list">What are you preparing?</label>
            <select id="plan-list" name="list" required defaultValue={list?.id ?? ""}>
              <option value="" disabled>Choose a list</option>
              {KINDS.map(([kind, label]) => {
                const ofKind = lists.filter((l) => l.kind === kind);
                return ofKind.length > 0 && <optgroup key={kind} label={label}>{ofKind.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</optgroup>;
              })}
            </select>
          </div>
          <div className="field">
            <label htmlFor="plan-to">Audition date</label>
            <input id="plan-to" name="to" type="date" required min={addDays(today, 2)} max={addDays(today, MOST.days)} defaultValue={plan && plan.to > today ? plan.to : undefined} />
          </div>
          <div className="field">
            <label htmlFor="plan-per-day">Excerpts a day</label>
            <select id="plan-per-day" name="perDay" defaultValue={plan?.perDay ?? 4}>{[2, 3, 4, 5, 6, 8].map((n) => <option key={n}>{n}</option>)}</select>
          </div>
          <div className="actions wide">
            <button className="play" type="submit">Make the plan</button>
            {plan && list && <button type="button" onClick={() => setEditing(false)}>Keep the old one</button>}
          </div>
        </form>
      </div>
    );
  }

  const question = questionFor(list);
  const choice = answerTo(question, plan.choice);
  const asking = question && <div className="tools"><Choices legend={question.ask} options={question.options} value={choice} onChoose={(v) => keep({ ...plan, choice: v })} /></div>;
  if (question && !choice) {
    return (
      <div>
        <h2>{list.name}</h2>
        {asking}
        <div className="actions"><button type="button" onClick={() => setEditing(true)}>Choose another list</button></div>
      </div>
    );
  }

  const pieces = chosenFrom(list, choice);
  const days = planDays(plan, excerptKeys(pieces));
  const coming = days.filter((d) => d.day >= today);
  const shown = who === "member" ? coming : coming.slice(0, SAMPLE_DAYS);
  const left = daysBetween(today, plan.to);
  const solos = pieces.filter((p) => p.type === "solo");
  // The advice shows on the first day it applies to, not on every one.
  const newAim = (d: PlanDay) => d === shown[0] || aimFor(d.left) !== aimFor(d.left + 1);
  const row = (d: PlanDay) => <Day key={d.day} day={d} aim={newAim(d) ? aimFor(d.left) : undefined} today={today} plan={plan} list={list} excerpts={excerpts} />;
  return (
    <div>
      <h2>{list.name}</h2>
      <p className="soft">
        {left > 1 ? `${left} days until ${longDate(plan.to)}.` : left === 1 ? "The audition is tomorrow." : left === 0 ? "The audition is today. Play well!" : `The audition was on ${longDate(plan.to)}.`}
        {who === "member" && ` ${plan.done.length} of ${days.length} days done.`}
      </p>
      {left > 0 && solos.length > 0 && <p>Play some of your solo every day too: {solos.length > 1 ? "the ones you chose from this list" : together(solos[0].title)}.</p>}
      {asking}
      {plan.shaky.length > 0 && <p>{plan.shaky.length === 1 ? "One excerpt comes" : `${plan.shaky.length} excerpts come`} back more often, because {plan.shaky.length === 1 ? "it" : "they"} felt shaky in your mock rounds.</p>}
      {shown.length > 0 && <ol className="rows days">{shown.slice(0, 7).map(row)}</ol>}
      {shown.length > 7 && (
        <details><summary><h3>Later days</h3><div className="side">{shown.length - 7}</div></summary><ol className="rows days">{shown.slice(7).map(row)}</ol></details>
      )}
      {who !== "member" && coming.length > SAMPLE_DAYS && <p className="empty">Members see all {coming.length} days. <Link href="/membership">What members get</Link></p>}
      <div className="actions">
        <button type="button" onClick={() => setEditing(true)}>{who === "member" ? "Make a new plan" : "Change the plan"}</button>
        {prep.plan && <button type="button" onClick={() => window.confirm("Delete this plan?") && void change({ do: "delete plan" })}>Delete the plan</button>}
      </div>
    </div>
  );
}

function Day({ day: d, aim, today, plan, list, excerpts }: { day: PlanDay; aim?: string; today: string; plan: Plan; list: LongList; excerpts: MockPiece[] }) {
  const { who, change } = usePrep();
  return (
    <li className={d.day === today ? "day today" : "day"}>
      <div>
        <h3>{d.day === today ? "Today" : weekday(d.day)}</h3>
        {d.kind === "mock" && (
          <p><Link href={`/auditions/mock?list=${encodeURIComponent(list.id)}&round=${roundFor(d.left)}${plan.choice ? `&choice=${encodeURIComponent(plan.choice)}` : ""}`}>Play a mock {roundFor(d.left) === "first" ? "first round" : roundFor(d.left)}</Link>, then go over whatever slipped.</p>
        )}
        {d.kind === "light" && <p>Keep it light. Play the openings once, choose your reed, pack your music, and rest.</p>}
        {d.kind === "practice" && (
          <ul className="day-pieces">
            {d.pieces.map((key) => {
              const piece = list.pieces.find((p) => keyOf(p) === key) ?? pieceOf(key, excerpts);
              const study = piece.study[0];
              const name = [together(piece.title), passage(piece)].filter(Boolean).join(", ");
              return <li key={key}>{study ? <Link href={study.href}>{name}</Link> : name}{plan.shaky.includes(key) && <span className="tag">Shaky</span>}</li>;
            })}
          </ul>
        )}
        {d.kind !== "light" && aim && <p className="soft">{aim}</p>}
      </div>
      {who === "member" && d.day <= today && (
        <label className="check">
          <input type="checkbox" checked={plan.done.includes(d.day)} onChange={(e) => void change({ do: "tick day", day: d.day, done: e.target.checked })} />
          <span>Done</span>
        </label>
      )}
    </li>
  );
}
