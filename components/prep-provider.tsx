"use client";

import { useAuth } from "@clerk/nextjs";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { changePrep, loadPrep, type Loaded } from "@/app/auditions/prep/actions";
import { applyChange, EMPTY, type Change, type Prep } from "@/lib/prep";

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

const PROBLEMS = {
  "not a member": "That wasn’t saved, because only members can save. If you have just joined, reload the page.",
  full: "That wasn’t saved, because your space is full. Delete a list you no longer need, then try again.",
  failed: "That wasn’t saved. Check your connection and try again.",
};

/** Gives the pages inside what the signed-in person has saved. */
export function PrepProvider({ accounts, children }: { accounts: boolean; children: ReactNode }) {
  return accounts ? <SignedInPrep>{children}</SignedInPrep> : children;
}

function SignedInPrep({ children }: { children: ReactNode }) {
  const { isLoaded, userId } = useAuth();
  // Kept with the person it belongs to, so it never shows to the next one who signs in here.
  const [loaded, setLoaded] = useState<{ userId: string; result: Loaded | "unreachable" } | null>(null);
  const [problem, setProblem] = useState<string>();
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (!userId) return;
    let left = false;
    loadPrep().then(
      (result) => !left && setLoaded({ userId, result: result ?? "unreachable" }),
      () => !left && setLoaded({ userId, result: "unreachable" }),
    );
    return () => {
      left = true;
    };
  }, [userId]);

  const mine = loaded && loaded.userId === userId ? loaded.result : null;
  const who = !isLoaded ? "loading" : !userId ? "signed out" : !mine ? "loading" : mine === "unreachable" ? mine : mine.member ? "member" : "free";
  const show = (prep: (before: Prep) => Prep) =>
    setLoaded((l) => (l && l.userId === userId && l.result !== "unreachable" ? { ...l, result: { ...l.result, prep: prep(l.result.prep) } } : l));

  const change = (c: Change) => {
    const before = mine && mine !== "unreachable" ? mine.prep : EMPTY;
    setProblem(undefined);
    show((prep) => applyChange(prep, c));
    // One at a time, because each save starts from the copy the last one left.
    const saving = queue.current.then(() => changePrep(c)).catch(() => ({ problem: "failed" as const })).then((answer) => {
      if ("problem" in answer) setProblem(PROBLEMS[answer.problem]);
      show(() => ("prep" in answer ? answer.prep : before));
      return "prep" in answer;
    });
    queue.current = saving;
    return saving;
  };

  return <PrepContext value={{ who, prep: mine && mine !== "unreachable" ? mine.prep : EMPTY, change, problem }}>{children}</PrepContext>;
}
