"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { freeUntil } from "@/lib/promo";
import { useNow } from "@/lib/use-now";
import type { CodeAnswer } from "./code/route";

const PROBLEMS: Record<Extract<CodeAnswer, { problem: string }>["problem"] | "offline", string> = {
  "not signed in": "Our server didn’t recognize your sign-in. Sign out, sign in again, then try once more.",
  "too many": "That’s a lot of tries. Wait an hour, then try again.",
  unknown: "We don’t have that code. Check the spelling, or ask the person who gave it to you whether it has ended.",
  used: "You’ve already used that code.",
  failed: "Something went wrong on our side. Try again in a few minutes.",
  offline: "We couldn’t reach the site. Check your connection and try again.",
};

const day = (time: string) => new Date(time).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/** Where testers type the code they were given. */
export function PromoCode() {
  const { getToken } = useAuth();
  const { isLoaded, user } = useUser();
  const now = useNow();
  const [until, setUntil] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const [sending, setSending] = useState(false);

  const use = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (sending) return;
    setSending(true);
    setProblem(undefined);
    // The sign-in goes along by hand, as in components/prep-provider.tsx.
    const result: CodeAnswer | { problem: "offline" } = await getToken()
      .then((token) => fetch("/membership/code", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ code: new FormData(form).get("code") }),
      }))
      .then((response) => response.json().catch(() => ({ problem: "failed" })), () => ({ problem: "offline" }));
    if ("until" in result) {
      setUntil(result.until);
      form.reset();
    } else setProblem(PROBLEMS[result.problem]);
    setSending(false);
  };

  const free = until ?? (user && now ? freeUntil(user.publicMetadata, now.getTime()) : undefined);
  return (
    <section className="band promo">
      <h2>Have a code from us?</h2>
      <p>It gives you everything members get, free. You don’t need a card, and nothing is charged when it ends.</p>
      <div aria-live="polite">
        {free && <p className="promo-free"><b>Your free membership lasts until {day(free)}.</b> <Link href="/auditions/prep">Make a prep plan</Link></p>}
      </div>
      {isLoaded && !user && <p><Link href="/sign-up?back=%2Fmembership">Create an account</Link> or <Link href="/sign-in?back=%2Fmembership">sign in</Link> first, then type your code here.</p>}
      {user && (
        <form onSubmit={use}>
          <label htmlFor="promo-code">{free ? "Another code" : "Your code"}</label>
          <input id="promo-code" name="code" required maxLength={40} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
          <button type="submit" className="play" aria-disabled={sending}>{sending ? "Checking…" : "Use this code"}</button>
        </form>
      )}
      {problem && <p role="alert">{problem}</p>}
    </section>
  );
}
