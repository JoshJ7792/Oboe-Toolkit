"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { unique } from "@/lib/format";
import { LEVEL_HINTS, LEVELS, LONGEST, OFTEN } from "@/lib/lesson-request";
import { matchTeachers, requestLink, type Match } from "@/lib/match-teachers";
import type { Teacher } from "@/lib/types";
import { lastProgress, remember, type Picked, type Step } from "./answers";
import { TeacherCard } from "./teacher-card";
import { TeacherFinder } from "./teacher-finder";

const stepsFor = (p: Picked): Step[] => ["meet", ...(p.meet === "online" ? [] : ["place" as const]), "often", "level", "reeds"];

/** A few questions, one at a time, and then the teachers who fit. */
export function TeacherQuestions({ teachers }: { teachers: Teacher[] }) {
  const [{ picked, step }, setState] = useState(lastProgress);
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(step);
  const steps = stepsFor(picked);
  const at = steps.indexOf(step);

  // Moves to each new question, so a screen reader reads it out.
  useEffect(() => {
    if (shown.current !== step) heading.current?.focus();
    shown.current = step;
  }, [step]);

  const go = (to: Step, more: Picked = {}) => {
    const next = { picked: { ...picked, ...more }, step: to };
    remember(next);
    setState(next);
  };
  const answer = (more: Picked) => {
    const next = stepsFor({ ...picked, ...more });
    go(next[next.indexOf(step) + 1] ?? "result", more);
  };

  if (step === "all") {
    return (
      <div>
        <h2 className="question" ref={heading} tabIndex={-1}>All teachers</h2>
        <TeacherFinder teachers={teachers} />
        <p className="quiz-foot"><button type="button" className="text more" onClick={() => go("meet")}>Answer a few questions instead</button></p>
      </div>
    );
  }
  if (step === "result") return <Result teachers={teachers} picked={picked} heading={heading} go={go} />;

  const options = (rows: { label: string; hint?: string; on: boolean; pick: Picked }[]) => (
    <ul className="options">
      {rows.map(({ label, hint, on, pick }) => (
        <li key={label}>
          <button type="button" aria-pressed={on} onClick={() => answer(pick)}><b>{label}</b>{hint && <span>{hint}</span>}</button>
        </li>
      ))}
    </ul>
  );
  const questions: Record<Exclude<Step, "result" | "all">, [title: string, body: ReactNode]> = {
    meet: ["How would you like to have lessons?", options([
      { label: "Online", on: picked.meet === "online", pick: { meet: "online" } },
      { label: "In person", on: picked.meet === "in person", pick: { meet: "in person" } },
      { label: "Either is fine", on: picked.meet === "either", pick: { meet: "either" } },
    ])],
    place: ["What city do you live in or near?", <Place key="place" teachers={teachers} picked={picked} answer={answer} />],
    often: ["How often would you like lessons?", options(OFTEN.map((often) => ({ label: often, on: picked.often === often, pick: { often } })))],
    level: ["How experienced is the student?", options(LEVELS.map((level) => ({ label: level, hint: LEVEL_HINTS[level], on: picked.level === level, pick: { level } })))],
    reeds: ["Would you like the option to buy reeds from your teacher?", options([
      { label: "Yes, please", on: picked.reeds === true, pick: { reeds: true } },
      { label: "No, thanks", on: picked.reeds === false, pick: { reeds: false } },
    ])],
  };
  const [title, body] = questions[step];

  return (
    <div className="quiz">
      <p className="soft">Question {at + 1} of {steps.length}</p>
      <h2 className="question" ref={heading} tabIndex={-1}>{title}</h2>
      {body}
      <p className="quiz-foot">
        {at > 0 && <button type="button" onClick={() => go(steps[at - 1])}>Back</button>}
        <button type="button" className="text more" onClick={() => go("all")}>Skip the questions and see all teachers</button>
      </p>
    </div>
  );
}

/** The areas come from the teachers, so an answer always means what it says. Any other city is typed in. */
function Place({ teachers, picked, answer }: { teachers: Teacher[]; picked: Picked; answer: (more: Picked) => void }) {
  const [other, setOther] = useState(Boolean(picked.elsewhere));
  const areas = unique(teachers.flatMap((t) => t.areas ?? [])).toSorted((a, b) => a.localeCompare(b, "en"));
  return (
    <>
      <ul className="options">
        {areas.map((area) => (
          <li key={area}>
            <button type="button" aria-pressed={!other && picked.area === area} onClick={() => answer({ area, elsewhere: false, city: undefined })}><b>{area}</b></button>
          </li>
        ))}
        <li><button type="button" aria-pressed={other} aria-expanded={other} onClick={() => setOther(true)}><b>Somewhere else</b></button></li>
      </ul>
      {other && (
        <form
          className="city"
          onSubmit={(e) => {
            e.preventDefault();
            const city = String(new FormData(e.currentTarget).get("city")).trim();
            answer({ area: undefined, elsewhere: true, city });
          }}
        >
          <label htmlFor="city">Your city</label>
          <input id="city" name="city" autoComplete="address-level2" autoFocus required pattern=".*\S.*" maxLength={LONGEST.city} defaultValue={picked.city} />
          <button className="play" type="submit">Next</button>
        </form>
      )}
    </>
  );
}

function Result({ teachers, picked, heading, go }: {
  teachers: Teacher[]; picked: Picked; heading: React.RefObject<HTMLHeadingElement | null>; go: (to: Step) => void;
}) {
  const { meet = "either", area, city, often = "", level = "", reeds = false } = picked;
  const { fits, instead } = matchTeachers(teachers, { meet, area, level, reeds });
  const place = area ?? city;
  const cards = (matches: Match[]) => (
    <ul className="teachers">
      {matches.map((m) => (
        <TeacherCard key={m.teacher.id} teacher={m.teacher} href={requestLink(m, { level, often, city, reeds })}>
          <ul className="why">{m.why.map((w) => <li key={w}>{w}</li>)}</ul>
          {m.ask && <p className="soft">{m.ask}</p>}
        </TeacherCard>
      ))}
    </ul>
  );
  return (
    <div>
      <h2 className="question" ref={heading} tabIndex={-1}>
        {fits.length ? (fits.length === 1 ? "We found a teacher for you" : `We found ${fits.length} teachers for you`)
          : instead.length ? `No one teaches in person near ${place} yet` : "We don’t have the right teacher for you yet"}
      </h2>
      {fits.length > 0 && meet === "either" && !area && <p>No one teaches in person near {place} yet, but online would work.</p>}
      {!fits.length && instead.length > 0 && <p>If online lessons could work, {instead.length === 1 ? "this teacher fits" : "these teachers fit"} your other answers.</p>}
      {!fits.length && !instead.length && <p>No one here matches what you’re looking for, and we’d rather say so than send you to the wrong person. More teachers may join later.</p>}
      {cards(fits.length ? fits : instead)}
      <div className="your-answers">
        <h3>Your answers</h3>
        <p>
          {[{ online: "Online", "in person": "In person", either: "Online or in person" }[meet], place, often, level, reeds ? "Would like to buy reeds" : "No reeds needed"]
            .map((a) => a && <span key={a} className="tag">{a}</span>)}
        </p>
        <p className="quiz-foot">
          <button type="button" onClick={() => go("meet")}>Change my answers</button>
          <button type="button" className="text more" onClick={() => go("all")}>See all teachers</button>
        </p>
      </div>
    </div>
  );
}
