"use client";

import Link from "next/link";
import { usePrep } from "@/components/prep-provider";
import type { LongList, MockPiece } from "@/lib/mock-audition";
import { ownId, pieceOf } from "@/lib/prep";
import { useNow } from "@/lib/use-now";
import { localDay } from "@/lib/calendar";
import { OwnLists } from "./own-lists";
import { PlanSection } from "./plan";
import { Record } from "./record";

export function AuditionPrep({ lists, excerpts }: { lists: LongList[]; excerpts: MockPiece[] }) {
  const { who, prep, problem } = usePrep();
  const now = useNow();
  if (who === "loading" || !now) return <section className="band prep"><p className="soft">Opening your prep</p></section>;
  if (who === "unreachable") return <section className="band prep"><p className="empty">We couldn’t open your prep. Check your connection, then reload the page.</p></section>;

  const own = prep.lists.map((l): LongList => ({ id: ownId(l.id), name: l.name, kind: "own", pieces: l.pieces.map((key) => pieceOf(key, excerpts)) }));
  return (
    <section className="band prep">
      {who !== "member" && (
        <p className="empty">
          You can try the plan here. Members can save it, tick off each day, keep their own lists and look back at every mock round.{" "}
          <Link href="/membership">What members get</Link>
          {who === "signed out" && <> or <Link href="/sign-in?back=%2Fauditions%2Fprep">sign in</Link></>}
        </p>
      )}
      {problem && <p className="empty" role="alert">{problem}</p>}
      <PlanSection lists={[...own, ...lists]} excerpts={excerpts} today={localDay(now)} />
      {(who === "member" || prep.lists.length > 0) && <OwnLists excerpts={excerpts} />}
      {(who === "member" || prep.rounds.length > 0) && <Record excerpts={excerpts} />}
    </section>
  );
}
