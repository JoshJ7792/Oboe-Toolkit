"use client";

import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { oldEnough } from "@/lib/age";
import { asking } from "@/lib/newsletter";
import { useBack, withBack } from "../back";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Only the answer is kept, never the birthday, and only until this tab closes. That way a "no" can't be undone by
// going back, and a "yes" lasts through the steps of signing up.
const KEY = "oboe-old-enough";
const readAnswer = () => {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null; // storage is blocked, so the answer lasts as long as this page
  }
};
const never = () => () => {};

/** Asks when someone was born before showing the form, in a way that doesn't hint at the right answer. */
export function SignUpAfterAge() {
  const saved = useSyncExternalStore(never, readAnswer, () => null);
  const back = useBack();
  const [given, setGiven] = useState<string | null>(null);
  // Not kept for a reload or for the next person in this tab: whoever isn't asked again just doesn't get it.
  const [newsletter, setNewsletter] = useState(false);
  const [future, setFuture] = useState(false);
  const answer = given ?? saved;

  const check = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const today = new Date();
    const year = Number(form.get("year"));
    if (year > today.getFullYear()) return setFuture(true); // a slip, so it doesn't count as an answer
    const result = oldEnough(year, Number(form.get("month")), today) ? "yes" : "no";
    try {
      sessionStorage.setItem(KEY, result);
    } catch {}
    setGiven(result);
  };

  if (answer === "yes") return <SignUp routing="hash" fallbackRedirectUrl={back} signInUrl={withBack("/sign-in", back)} unsafeMetadata={newsletter ? asking() : undefined} />;
  if (answer === "no") {
    return (
      <div className="empty" role="status">
        <p>We can’t make an account for you right now, and we didn’t send or save your birthday. You can still use the excerpts, scores, audition lists and mock auditions without one.</p>
        <p><Link className="more" href="/excerpts">Go to the excerpts</Link></p>
      </div>
    );
  }
  return (
    <form className="age" onSubmit={check}>
      <h2>When were you born?</h2>
      <div className="age-fields">
        <div className="field">
          <label htmlFor="birth-month">Month</label>
          <select id="birth-month" name="month" required defaultValue="" autoComplete="bday-month">
            <option value="" disabled>Choose one</option>
            {MONTHS.map((month, i) => <option key={month} value={i + 1}>{month}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="birth-year">Year</label>
          <input id="birth-year" name="year" type="number" inputMode="numeric" min={1900} max={2100} required autoComplete="bday-year" aria-describedby="year-error" onChange={() => setFuture(false)} />
        </div>
      </div>
      <p id="year-error" role="alert">{future && "That year hasn’t happened yet. Please check it."}</p>
      <p className="soft">We check this once, in your browser, and don’t send or save the date.</p>
      <label className="ask-newsletter">
        <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} />
        <span>Email me the newsletter, with new auditions, deadlines and additions to the site. You can stop it at any time.</span>
      </label>
      <button className="play" type="submit">Continue</button>
    </form>
  );
}
