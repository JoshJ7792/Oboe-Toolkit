"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, type ReactNode } from "react";
import { LEVEL_HINTS, LEVELS, LONGEST, OFTEN, TOPICS, type RequestState } from "@/lib/lesson-request";
import { requestLesson } from "./actions";

type Props = { teacherId: string; teacher: string; ways: string[]; piece?: string; way?: string; level?: string; often?: string; city?: string; reeds?: boolean };

/** The form, with whatever the address already says filled in: a piece, or the answers to the questions. */
export function RequestFormFromAddress(props: Props) {
  const address = useSearchParams();
  const known = (key: string) => address.get(key)?.slice(0, 300);
  return (
    <RequestForm {...props} piece={known("piece")} way={known("meet")} level={known("level")} often={known("often")}
      city={known("city")?.slice(0, LONGEST.city)} reeds={address.get("reeds") === "yes"} />
  );
}

export function RequestForm({ teacherId, teacher, ways, piece, way, level, often, city, reeds }: Props) {
  const [state, send, sending] = useActionState<RequestState, FormData>(requestLesson.bind(null, teacherId), { status: "idle" });
  const answer = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "invalid") form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    else if (state.status !== "idle") answer.current?.focus();
  }, [state]);

  const errorOf = (name: keyof NonNullable<RequestState["errors"]>) => {
    const message = state.status === "invalid" ? state.errors?.[name] : undefined;
    return {
      field: { "aria-invalid": message ? true : undefined, "aria-describedby": message ? `${name}-error` : undefined },
      message: message && <p className="error" id={`${name}-error`}>{message}</p>,
    };
  };
  const pick = (name: "who" | "format", legend: string, options: [value: string, label: string][], note?: ReactNode) => (
    <fieldset className="choices">
      <legend>{legend}</legend>
      {options.map(([value, label]) => (
        <label key={value}><input type="radio" name={name} value={value} required defaultChecked={name === "format" && (value === way || ways.length === 1)} {...errorOf(name).field} /><span>{label}</span></label>
      ))}
      {note}
      {errorOf(name).message}
    </fieldset>
  );

  if (state.status === "sent" && state.test) {
    return (
      <div className="answer" ref={answer} tabIndex={-1}>
        <h3>Your test request was sent</h3>
        <p>It went to your test address, not to {teacher}. Replying to it writes to {state.replyTo}. If nothing arrives in a few minutes, check your spam folder.</p>
      </div>
    );
  }

  if (state.status === "sent") {
    return (
      <div className="answer" ref={answer} tabIndex={-1}>
        <h3>Your request is on its way to {teacher}</h3>
        <p>{teacher} will reply to {state.replyTo}. If nothing arrives in a few days, check your spam folder.</p>
      </div>
    );
  }

  return (
    <>
      <form
        className="ask"
        ref={form}
        action={send}
        // Sending it this way keeps the answers in place if something needs fixing.
        onSubmit={(e) => {
          e.preventDefault();
          const answers = new FormData(e.currentTarget);
          startTransition(() => send(answers));
        }}
      >
        {pick("who", "Who are the lessons for?", [["adult", "Me, and I’m 18 or older"], ["guardian", "My child or a student under 18"]],
          <p className="soft">Under 18? Please ask a parent or guardian to fill this in. {teacher} will write to them. Please leave out the student’s full name.</p>)}
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" autoComplete="name" required maxLength={LONGEST.name} {...errorOf("name").field} />
          {errorOf("name").message}
        </div>
        <div className="field">
          <label htmlFor="email">Your email</label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={LONGEST.email} {...errorOf("email").field} />
          {errorOf("email").message}
        </div>
        <div className="field full">
          <label htmlFor="level">The student’s level</label>
          <select id="level" name="level" required defaultValue={LEVELS.find((l) => l === level) ?? ""} {...errorOf("level").field}>
            <option value="" disabled>Choose one</option>
            {LEVELS.map((l) => <option key={l} value={l}>{l}: {LEVEL_HINTS[l].toLowerCase()}</option>)}
          </select>
          {errorOf("level").message}
        </div>
        <fieldset className="choices">
          <legend>What would help? Choose any</legend>
          {TOPICS.map((topic) => (
            <label key={topic}>
              <input type="checkbox" name="topics" value={topic} defaultChecked={Boolean(piece) && topic === "Orchestral excerpts"} /><span>{topic}</span>
            </label>
          ))}
        </fieldset>
        <div className="field full">
          <label htmlFor="goal">What would you like to work on?</label>
          <p className="soft" id="goal-hint">A piece, a problem, or an audition and its date.</p>
          <textarea id="goal" name="goal" rows={4} required maxLength={LONGEST.goal} defaultValue={piece ? `${piece}\n` : ""} {...errorOf("goal").field}
            aria-describedby={state.errors?.goal ? "goal-hint goal-error" : "goal-hint"} />
          {errorOf("goal").message}
        </div>
        {pick("format", "How would you like to meet?", ways.map((w) => [w, w]))}
        <div className="field">
          <label htmlFor="often">How often?</label>
          <select id="often" name="often" defaultValue={OFTEN.find((o) => o === often) ?? "Not sure yet"}>
            {OFTEN.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="city">Your city, if you like</label>
          <input id="city" name="city" autoComplete="address-level2" maxLength={LONGEST.city} defaultValue={city} {...errorOf("city").field} />
          {errorOf("city").message}
        </div>
        <div className="field">
          <label htmlFor="times">When are you usually free?</label>
          <input id="times" name="times" placeholder="Weekday evenings" required maxLength={LONGEST.times} {...errorOf("times").field} />
          {errorOf("times").message}
        </div>
        <div className="field">
          <label htmlFor="zone">Your time zone</label>
          <input id="zone" name="zone" maxLength={LONGEST.zone} {...errorOf("zone").field}
            ref={(input) => {
              if (input && !input.value) input.value = Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll("_", " ");
            }} />
          {errorOf("zone").message}
        </div>
        <label className="full tick">
          <input type="checkbox" name="reeds" value="yes" defaultChecked={reeds} />I’d also like to buy reeds, if {teacher} sells them
        </label>
        <div className="hidden" aria-hidden="true">
          <label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <div className="full send">
          <button className="play" type="submit" disabled={sending}>{sending ? "Sending" : `Send to ${teacher}`}</button>
          <p className="soft">This goes to {teacher} by email. Asking is free and doesn’t commit you to anything. <Link href="/privacy">How your details are used</Link></p>
        </div>
      </form>
      {state.status === "limited" && (
        <div className="answer" ref={answer} tabIndex={-1}>
          <h3>Too many requests for now</h3>
          <p>This request wasn’t sent. Your answers are still in the form, so please try again in an hour.</p>
        </div>
      )}
      {state.status === "failed" && (
        <div className="answer" ref={answer} tabIndex={-1}>
          <h3>That didn’t go through</h3>
          <p>Your answers are still in the form. Please try again in a few minutes.</p>
        </div>
      )}
      {state.status === "preview" && state.email && (
        <div className="answer" ref={answer} tabIndex={-1}>
          <h3>Nothing was sent, because this page is a draft</h3>
          <p>Once it’s live, {teacher} would get this email:</p>
          <p><b>{state.email.subject}</b></p>
          <p className="letter">{state.email.text}</p>
        </div>
      )}
    </>
  );
}
