"use client";

import Link from "next/link";
import { usePrep } from "@/components/prep-provider";
import { together } from "@/lib/format";
import type { MockPiece } from "@/lib/mock-audition";
import { MOST, pieceOf } from "@/lib/prep";

/** The mock rounds a member saved, with the pieces that went wrong most often first. */
export function Record({ excerpts }: { excerpts: MockPiece[] }) {
  const { prep, change } = usePrep();
  const shaky = Object.entries(prep.tally).filter(([, [, s]]) => s > 0).sort(([, a], [, b]) => b[1] / b[0] - a[1] / a[0] || b[1] - a[1]);
  const name = (key: string) => {
    const p = pieceOf(key, excerpts);
    return [together(p.title), p.detail].filter(Boolean).join(", ");
  };
  return (
    <div id="record">
      <h2>My mock rounds</h2>
      {!prep.rounds.length && <p>Play a <Link href="/auditions/mock">mock audition</Link> and save the round at the end. It shows up here.</p>}
      {shaky.length > 0 && (
        <>
          <h3>Most often shaky</h3>
          <ul className="rows">
            {shaky.slice(0, 8).map(([key, [played, times]]) => {
              const study = pieceOf(key, excerpts).study[0];
              return <li key={key} className="row"><div>{study ? <Link href={study.href}>{name(key)}</Link> : name(key)}</div><div className="side">{times} of {played} {played === 1 ? "time" : "times"}</div></li>;
            })}
          </ul>
        </>
      )}
      {prep.rounds.length > 0 && (
        <>
          <h3>Rounds</h3>
          <ul className="rows">
            {prep.rounds.map((r) => (
              <li key={r.at} className="row">
                <div>
                  <b>{r.round}, {r.list}</b>
                  {r.shaky.length > 0 && <div className="soft">Shaky: {r.shaky.map(name).join("; ")}</div>}
                  {r.note && <div>{r.note}</div>}
                </div>
                <div className="side">{new Date(r.at).toLocaleDateString("en-US", { dateStyle: "medium" })}<br />Heard {r.heard} of {r.asked}</div>
              </li>
            ))}
          </ul>
          <p className="soft">Your latest rounds are kept here, up to {MOST.rounds} of them. The shaky counts include older ones.</p>
          <div className="actions"><button type="button" onClick={() => window.confirm("Delete all your rounds and the shaky counts?") && void change({ do: "forget rounds" })}>Delete my rounds</button></div>
        </>
      )}
    </div>
  );
}
