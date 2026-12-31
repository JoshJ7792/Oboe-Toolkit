import { ExternalLink } from "@/components/external-link";
import type { Advice } from "@/lib/types";

const watch = (a: Advice) => a.time && <ExternalLink href={a.url}>Watch at {a.time}</ExternalLink>;

/** Exercises in the order to try them, each with its own credit. */
export function Exercises({ exercises }: { exercises: Advice[] }) {
  return (
    <ul className="points">
      {exercises.map((a) => (
        <li key={a.point}>
          {a.point}
          <div className="said-by">
            {a.who}, {a.time ? <>{a.sourceTitle}. {watch(a)}</> : <><ExternalLink href={a.url}>{a.sourceTitle}</ExternalLink>{a.page && `, ${a.page}`}</>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Advice under the name of the person who gave it. A person's points sit next to each other in the data. */
export function TeacherAdvice({ advice }: { advice: Advice[] }) {
  const people: Advice[][] = [];
  for (const a of advice) {
    const last = people.at(-1);
    if (last && last[0].who === a.who && last[0].sourceTitle === a.sourceTitle) last.push(a);
    else people.push([a]);
  }
  return people.map((points) => {
    const { who, sourceTitle, url, time } = points[0];
    return (
      <div key={who + sourceTitle} className="teacher-advice">
        <h3>{who}</h3>
        <div className="said-by">{time ? sourceTitle : <ExternalLink href={url}>{sourceTitle}</ExternalLink>}</div>
        <ul className="points">
          {points.map((a) => <li key={a.point}>{a.point} <span className="said-by">{watch(a) || a.page}</span></li>)}
        </ul>
      </div>
    );
  });
}
