"use client";

import Link from "next/link";
import { useState } from "react";
import { usePrep } from "@/components/prep-provider";

/** Puts a festival on a member's list, or takes it off. Everyone else gets a link to what the list does. */
export function SaveFestival({ id, name }: { id: string; name: string }) {
  const { who, prep, change, problem } = usePrep();
  const [failed, setFailed] = useState(false);
  if (who === "off" || who === "loading" || who === "unreachable") return null;

  const saved = prep.festivals.includes(id);
  const about = <span className="hidden">: {name}</span>;
  if (who !== "member" && !saved) return <Link className="save-festival" href="/festivals/plan">Add to a list, for members{about}</Link>;

  const toggle = async () => {
    setFailed(false);
    setFailed(!(await change(saved ? { do: "delete festival", id } : { do: "add festivals", ids: [id] })));
  };
  return (
    <div className="save-festival">
      <button type="button" aria-pressed={saved} onClick={toggle}>{saved ? "On my list" : "Add to my list"}{about}</button>
      {failed && <p role="alert">{problem}</p>}
    </div>
  );
}
