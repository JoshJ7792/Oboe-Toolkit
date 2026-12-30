"use client";

import { useAuth } from "@clerk/nextjs";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { applyChange, EMPTY, type Answer, type Change, type Prep, type Problem } from "@/lib/prep";

type PrepState = {
  /** "off" means this copy of the site has no accounts. */
  who: "off" | "loading" | "signed out" | "free" | "member" | "unreachable";
  prep: Prep;
  /** Saves a change, and says whether it worked. */
  change: (change: Change) => Promise<boolean>;
  problem?: string;
};

const OFF: PrepState = { who: "off", prep: EMPTY, change: async () => false };
const PrepContext = createContext(OFF);
export const usePrep = () => useContext(PrepContext);

const PROBLEMS: Record<Problem, string> = {
  "not signed in": "That wasn’t saved, because our server didn’t recognize your sign-in. Sign out, sign in again, then try once more.",
  offline: "That wasn’t saved. Check your connection and try again.",
  "not a member": "That wasn’t saved, because only members can save. If you have just joined, reload the page.",
  full: "That wasn’t saved, because your space is full. Delete a list you no longer need, then try again.",
  failed: "That wasn’t saved, because something went wrong on our side. Try again in a few minutes.",
};

const CANT_OPEN: Partial<Record<Problem, string>> = {
  "not signed in": "Our server didn’t recognize your sign-in. Sign out from the account button at the top, then sign in again.",
  offline: "We couldn’t reach the site. Check your connection, then reload the page.",
};

/** Gives the pages inside what the signed-in person has saved. */
export function PrepProvider({ accounts, children }: { accounts: boolean; children: ReactNode }) {
  return accounts ? <SignedInPrep>{children}</SignedInPrep> : children;
}

function SignedInPrep({ children }: { children: ReactNode }) {
  const { isLoaded, userId, getToken } = useAuth();
  // Kept with the person it belongs to, so it never shows to the next one who signs in here.
  const [loaded, setLoaded] = useState<{ userId: string; result: Answer } | null>(null);
  const [problem, setProblem] = useState<string>();
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  // The sign-in goes along by hand. Safari on http://localhost doesn't keep every cookie the server would need.
  const ask = useCallback(async (body?: Change): Promise<Answer> => {
    try {
      const response = await fetch("/auditions/prep/saved", {
        headers: { authorization: `Bearer ${await getToken()}`, "content-type": "application/json" },
        ...(body && { method: "POST", body: JSON.stringify(body) }),
      });
      return await response.json().catch(() => ({ problem: "failed" }));
    } catch {
      return { problem: "offline" };
    }
  }, [getToken]);

  useEffect(() => {
    if (!userId) return;
    let left = false;
    void ask().then((result) => !left && setLoaded({ userId, result }));
    return () => {
      left = true;
    };
  }, [userId, ask]);

  const mine = loaded && loaded.userId === userId ? loaded.result : null;
  const open = mine && "prep" in mine ? mine : null;
  const who = !isLoaded ? "loading" : !userId ? "signed out" : !mine ? "loading" : !open ? "unreachable" : open.member ? "member" : "free";
  const show = (prep: (before: Prep) => Prep) =>
    setLoaded((l) => (l && l.userId === userId && "prep" in l.result ? { ...l, result: { ...l.result, prep: prep(l.result.prep) } } : l));

  const change = (c: Change) => {
    const before = open?.prep ?? EMPTY;
    setProblem(undefined);
    show((prep) => applyChange(prep, c));
    // One at a time, because each save starts from the copy the last one left.
    const saving = queue.current.then(() => ask(c)).then((answer) => {
      if ("problem" in answer) setProblem(PROBLEMS[answer.problem]);
      show(() => ("prep" in answer ? answer.prep : before));
      return "prep" in answer;
    });
    queue.current = saving;
    return saving;
  };

  const cantOpen = mine && "problem" in mine ? (CANT_OPEN[mine.problem] ?? "Something went wrong on our side, so we couldn’t open what you saved. Try again in a few minutes.") : undefined;
  return <PrepContext value={{ who, prep: open?.prep ?? EMPTY, change, problem: problem ?? cantOpen }}>{children}</PrepContext>;
}
