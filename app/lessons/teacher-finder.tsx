"use client";

import Link from "next/link";
import { useState } from "react";
import { unique } from "@/lib/format";
import { inPerson } from "@/lib/lesson-request";
import type { Teacher } from "@/lib/types";
import { TeacherPhoto } from "./portrait";

const ANY = "any", ONLINE = "online", ELSEWHERE = "elsewhere";

/** Everyone who teaches, narrowed to online lessons or one area. Areas come from the teachers themselves. */
export function TeacherFinder({ teachers }: { teachers: Teacher[] }) {
  const [where, setWhere] = useState(ANY);
  const areas = unique(teachers.flatMap((t) => t.areas ?? [])).toSorted((a, b) => a.localeCompare(b, "en"));
  const online = teachers.filter((t) => t.online);
  const found = where === ANY ? teachers
    : where === ONLINE || where === ELSEWHERE ? online
    : teachers.filter((t) => t.areas?.includes(where));
  const meet = where === ANY ? "" : where === ONLINE || where === ELSEWHERE ? "Online" : inPerson(where);
  const choices = [[ANY, "Show everyone"], [ONLINE, "Online"], ...areas.map((a) => [a, a]), [ELSEWHERE, "Somewhere else"]];

  return (
    <div>
      <fieldset className="choices where">
        <legend>Where would you like lessons?</legend>
        {choices.map(([value, label]) => (
          <label key={value}>
            <input type="radio" name="where" value={value} checked={where === value} onChange={() => setWhere(value)} /><span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p className="count" role="status">
        {where === ELSEWHERE
          ? `No one teaches in person outside these areas yet.${online.length ? " You can still take lessons online:" : ""}`
          : `${found.length} ${found.length === 1 ? "teacher" : "teachers"}${where === ONLINE ? " online" : where === ANY ? "" : ` in person in ${where}`}`}
      </p>
      <ul className="teachers">
        {found.map((t) => (
          <li key={t.id}>
            <TeacherPhoto teacher={t} sizes="200px" />
            <div>
              <h2><Link href={`/lessons/${t.id}${meet && `?meet=${encodeURIComponent(meet)}`}`}>{t.name}</Link></h2>
              {t.headline && <p>{t.headline}</p>}
              {t.summary && <p>{t.summary}</p>}
              <p className="soft">{[t.online && "Online", ...(t.areas ?? [])].filter(Boolean).join(", ")}</p>
              {[t.levels, t.price].filter(Boolean).map((line) => <p key={line} className="soft">{line}</p>)}
              <span className="more" aria-hidden="true">See profile and ask for a lesson</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
