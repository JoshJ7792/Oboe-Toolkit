import type { PieceKey, Plan } from "./prep";

export type PlanDay = {
  day: string;
  /** Days until the audition. */
  left: number;
  kind: "practice" | "mock" | "light";
  pieces: PieceKey[];
};

const DAY = 86_400_000;
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
export const addDays = (day: string, days: number) => new Date(Date.parse(day) + days * DAY).toISOString().slice(0, 10);

// Our own judgment: a mock round each week, then closer together, and the last one two days before.
const LATE_MOCKS = [2, 4, 7, 10, 14];
const isMock = (left: number) => LATE_MOCKS.includes(left) || (left > 14 && left % 7 === 0);

/** Sets out every day from the start until the day before the audition. */
export function planDays({ from, to, perDay, shaky }: Pick<Plan, "from" | "to" | "perDay" | "shaky">, pieces: PieceKey[]): PlanDay[] {
  const total = daysBetween(from, to);
  // The turn each piece last came up. They start in list order, as if the first had waited longest.
  const last = new Map(pieces.map((p, i) => [p, -(pieces.length - i) / Math.max(1, perDay)]));
  const times = new Map(pieces.map((p) => [p, 0]));
  let turn = 0;
  return Array.from({ length: Math.max(0, total) }, (_, i): PlanDay => {
    const left = total - i;
    const day = addDays(from, i);
    if (left === 1) return { day, left, kind: "light", pieces: [] };
    if (i > 0 && isMock(left)) return { day, left, kind: "mock", pieces: [] };
    turn++;
    // A shaky piece feels its wait twice as fast, so it comes back about twice as often.
    const wait = (p: PieceKey) => (turn - last.get(p)!) * (shaky.includes(p) ? 2 : 1);
    const today = pieces.toSorted((a, b) => wait(b) - wait(a) || times.get(a)! - times.get(b)!).slice(0, perDay);
    for (const p of today) {
      last.set(p, turn);
      times.set(p, times.get(p)! + 1);
    }
    return { day, left, kind: "practice", pieces: pieces.filter((p) => today.includes(p)) };
  });
}

/** What to aim for at this distance from the audition. */
export function aimFor(left: number) {
  if (left > 21) return "Slow and exact. Read the score, count the rests, and record yourself.";
  if (left > 7) return "Up to tempo. Start each excerpt cold, with only its tempo in your head.";
  return "One take each, then move on. Keep what works.";
}

/** The round a mock day should be, harder as the audition comes closer. */
export const roundFor = (left: number) => (left <= 4 ? "final" : left <= 14 ? "semifinal" : "first");
