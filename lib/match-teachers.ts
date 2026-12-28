import { inPerson, waysToMeet } from "./lesson-request.ts";
import type { Teacher } from "./types";

export type Meet = "online" | "in person" | "either";
export type Answers = {
  meet: Meet;
  /** One of the areas teachers cover. Missing when the student is somewhere else, or only wants online lessons. */
  area?: string;
  level: string;
  /** Whether they would like to buy reeds from the teacher. */
  reeds: boolean;
};
export type Match = { teacher: Teacher; /** Why this teacher fits, in words. */ why: string[]; /** What to ask them. */ ask?: string; /** The way to meet that the request form starts with. */ meet?: string };

const teaches = (t: Teacher, a: Answers) => !t.levels || t.levels.includes(a.level);

function describe(t: Teacher, a: Answers): Match {
  const near = a.meet !== "online" && a.area !== undefined && Boolean(t.areas?.includes(a.area));
  const online = a.meet !== "in person" && Boolean(t.online);
  return {
    teacher: t,
    why: [
      near ? `Teaches in person in ${a.area}` : "",
      online ? "Teaches online" : "",
      t.levels ? `Teaches ${a.level.toLowerCase()} students` : "",
      a.reeds && t.sellsReeds ? "Sells reeds" : "",
    ].filter(Boolean),
    ask: !a.reeds || t.sellsReeds ? undefined
      : t.sellsReeds === false ? "Doesn’t sell reeds."
      : "Hasn’t said whether they sell reeds. Your request will ask.",
    meet: near && online ? undefined : near ? inPerson(a.area!) : online ? "Online" : undefined,
  };
}

/**
 * Finds who can teach someone. How they meet and the student's level have to fit. Reeds only change what we say.
 * `instead` is for a student nobody can meet in person: teachers who fit in every other way, but online.
 */
export function matchTeachers(teachers: Teacher[], answers: Answers): { fits: Match[]; instead: Match[] } {
  const able = teachers.filter((t) => teaches(t, answers));
  const canMeet = (t: Teacher, meet: Meet) =>
    (meet !== "in person" && Boolean(t.online)) || (meet !== "online" && answers.area !== undefined && Boolean(t.areas?.includes(answers.area)));
  const fits = able.filter((t) => canMeet(t, answers.meet))
    // Someone who can meet either way goes first when the student is open to both.
    .toSorted((a, b) => Number(Boolean(b.areas?.includes(answers.area ?? ""))) - Number(Boolean(a.areas?.includes(answers.area ?? ""))));
  const instead = fits.length || answers.meet !== "in person" ? [] : able.filter((t) => t.online);
  return {
    fits: fits.map((t) => describe(t, answers)),
    instead: instead.map((t) => describe(t, { ...answers, meet: "online" })),
  };
}

/** The teacher's page, with the answers carried into the request form. */
export function requestLink({ teacher, meet }: Match, extra: { level: string; often: string; city?: string; reeds: boolean }) {
  const query = new URLSearchParams();
  if (meet && waysToMeet(teacher).includes(meet)) query.set("meet", meet);
  query.set("level", extra.level);
  query.set("often", extra.often);
  if (extra.city) query.set("city", extra.city);
  if (extra.reeds) query.set("reeds", "yes");
  return `/lessons/${teacher.id}?${query}`;
}
