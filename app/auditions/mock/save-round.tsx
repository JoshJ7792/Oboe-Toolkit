"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { usePrep } from "@/components/prep-provider";
import { together } from "@/lib/format";
import type { MockPiece } from "@/lib/mock-audition";
import { keyOf, MOST } from "@/lib/prep";
import { passage } from "./music";

/** Keeps a round for a member: which pieces felt shaky, and a note for next time. */
export function SaveRound({ pieces, asked, round, list }: { pieces: MockPiece[]; asked: number; round: string; list: string }) {
  const { who, change, problem } = usePrep();
  const [state, setState] = useState<"open" | "saving" | "saved">("open");

  if (who === "free" || who === "signed out") {
    return <p className="empty">Members can save each round and see which excerpts keep going wrong. <Link href="/membership">What members get</Link></p>;
  }
  if (who !== "member") return null;
  if (state === "saved") return <p className="empty" role="status">Saved. <Link href="/auditions/prep#record">See all your rounds</Link></p>;

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("saving");
    const ok = await change({
      do: "add round",
      played: pieces.map(keyOf),
      round: { at: new Date().toISOString(), list, round, heard: pieces.length, asked, shaky: form.getAll("shaky").map(String), note: String(form.get("note") ?? "") || undefined },
    });
    setState(ok ? "saved" : "open");
  };
  return (
    <form className="keep" onSubmit={save}>
      <fieldset className="choices">
        <legend>Which ones felt shaky?</legend>
        {pieces.map((p) => (
          <label key={p.id}><input type="checkbox" name="shaky" value={keyOf(p)} /><span>{[together(p.title), passage(p)].filter(Boolean).join(", ")}</span></label>
        ))}
      </fieldset>
      <div className="field">
        <label htmlFor="round-note">Note for next time</label>
        <input id="round-note" name="note" maxLength={MOST.note} placeholder="Breathe before the Brahms" />
      </div>
      <button type="submit" className="play" disabled={state === "saving"}>{state === "saving" ? "Saving" : "Save this round"}</button>
      {problem && <p role="alert">{problem}</p>}
    </form>
  );
}
