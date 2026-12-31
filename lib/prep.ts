// What a member has saved, and every change that can be made to it. The browser and the server share this:
// the browser shows a change at once, and the server makes the same change to the saved copy.
import type { Choice, MockPiece } from "./mock-audition";

/** An excerpt on this site by its id, or anything else as typed, after an equals sign. */
export type PieceKey = string;
export type OwnList = { id: string; name: string; pieces: PieceKey[] };
export type PlayedRound = { at: string; list: string; round: string; heard: number; asked: number; shaky: PieceKey[]; note?: string };
export type Plan = { list: string; from: string; to: string; perDay: number; shaky: PieceKey[]; done: string[]; /** What the player said about optional excerpts. */ choice?: Choice };
/** How often a piece came up, and how often it felt shaky. This outlasts the rounds themselves. */
export type Tally = Record<PieceKey, [played: number, shaky: number]>;
export type Prep = { lists: OwnList[]; rounds: PlayedRound[]; tally: Tally; plan?: Plan; /** The ids of the festivals on their list. */ festivals: string[] };

export type Change =
  | { do: "add round"; round: PlayedRound; played: PieceKey[] }
  | { do: "forget rounds" }
  | { do: "save list"; list: OwnList }
  | { do: "delete list"; id: string }
  | { do: "save plan"; plan: Plan }
  | { do: "delete plan" }
  | { do: "tick day"; day: string; done: boolean }
  | { do: "add festivals"; ids: string[] }
  | { do: "delete festival"; id: string };

/** Whether a change only takes something away. People can do that with their own things after their membership ends. */
export const onlyDeletes = (change: Change) => change.do.startsWith("delete") || change.do === "forget rounds";

/** What the server says back, after opening what is saved or changing it. */
export type Problem = "not signed in" | "not a member" | "full" | "failed" | "offline";
export type Answer = { member: boolean; prep: Prep } | { problem: Problem };

export const EMPTY: Prep = { lists: [], rounds: [], tally: {}, festivals: [] };

export const MOST = { lists: 5, pieces: 30, text: 90, name: 60, note: 200, rounds: 30, tally: 80, days: 183, festivals: 50 };
/** Clerk keeps at most 8 KB for each person, and this leaves a little to spare. */
const MOST_BYTES = 7500;

const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v));
const text = (v: unknown, longest: number) => (typeof v === "string" ? v.trim().slice(0, longest) : "");
const number = (v: unknown, least: number, most: number) => (Number.isInteger(v) ? Math.min(most, Math.max(least, v as number)) : least);
const keys = (v: unknown, most = MOST.pieces) =>
  [...new Set(Array.isArray(v) ? v.map((k) => text(k, MOST.text)).filter((k) => k && k !== "=") : [])].slice(0, most);
const record = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;

const isFestival = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{1,60}$/.test(v);

const CHOICES: Choice[] = ["yes", "no", "oboe", "english horn", "both"];

/** Checks a change that came from a browser, and drops anything that doesn't belong in it. */
export function readChange(input: unknown): Change | undefined {
  const c = record(input);
  if (c.do === "forget rounds" || c.do === "delete plan") return { do: c.do };
  if (c.do === "delete list") return { do: c.do, id: text(c.id, 20) };
  if (c.do === "tick day") return isDay(c.day) ? { do: c.do, day: c.day, done: c.done === true } : undefined;
  if (c.do === "delete festival") return isFestival(c.id) ? { do: c.do, id: c.id } : undefined;
  if (c.do === "add festivals") {
    const ids = [...new Set(Array.isArray(c.ids) ? c.ids.filter(isFestival) : [])].slice(0, MOST.festivals);
    return ids.length ? { do: c.do, ids } : undefined;
  }
  if (c.do === "add round") {
    const r = record(c.round);
    const [at, played, note] = [text(r.at, 30), keys(c.played), text(r.note, MOST.note)];
    if (Number.isNaN(Date.parse(at)) || !played.length) return undefined;
    const round: PlayedRound = {
      at, list: text(r.list, 90), round: text(r.round, 20), heard: number(r.heard, 0, 40), asked: number(r.asked, 0, 40),
      shaky: keys(r.shaky).filter((k) => played.includes(k)),
    };
    return { do: c.do, played, round: note ? { ...round, note } : round };
  }
  if (c.do === "save list") {
    const l = record(c.list);
    const list = { id: text(l.id, 20), name: text(l.name, MOST.name), pieces: keys(l.pieces) };
    return /^[a-z0-9]+$/.test(list.id) && list.name && list.pieces.length ? { do: c.do, list } : undefined;
  }
  if (c.do === "save plan") {
    const p = record(c.plan);
    const list = text(p.list, 90);
    if (!list || !isDay(p.from) || !isDay(p.to) || p.to <= p.from) return undefined;
    const choice = CHOICES.find((x) => x === p.choice);
    return { do: c.do, plan: { ...(choice && { choice }), list, from: p.from, to: p.to, perDay: number(p.perDay, 1, 10), shaky: keys(p.shaky), done: (Array.isArray(p.done) ? p.done : []).filter(isDay).slice(0, MOST.days) } };
  }
}

export function applyChange(prep: Prep, change: Change): Prep {
  switch (change.do) {
    case "add round": {
      const tally = { ...prep.tally };
      for (const key of change.played) {
        const [played, shaky] = tally[key] ?? [0, 0];
        delete tally[key]; // so that the pieces played most recently come last
        tally[key] = [played + 1, shaky + (change.round.shaky.includes(key) ? 1 : 0)];
      }
      return { ...prep, tally: Object.fromEntries(Object.entries(tally).slice(-MOST.tally)), rounds: [change.round, ...prep.rounds].slice(0, MOST.rounds) };
    }
    case "forget rounds": return { ...prep, rounds: [], tally: {} };
    case "save list": {
      const known = prep.lists.some((l) => l.id === change.list.id);
      if (!known && prep.lists.length >= MOST.lists) return prep;
      return { ...prep, lists: known ? prep.lists.map((l) => (l.id === change.list.id ? change.list : l)) : [...prep.lists, change.list] };
    }
    case "delete list": {
      const { plan, ...rest } = prep;
      return { ...rest, ...(plan && plan.list !== ownId(change.id) && { plan }), lists: prep.lists.filter((l) => l.id !== change.id) };
    }
    case "save plan": return { ...prep, plan: change.plan };
    case "delete plan": {
      const { plan, ...rest } = prep;
      return rest;
    }
    // The newest stay if someone ever passes the limit, which is above the number of festivals here.
    case "add festivals": return { ...prep, festivals: [...new Set([...prep.festivals, ...change.ids])].slice(-MOST.festivals) };
    case "delete festival": return { ...prep, festivals: prep.festivals.filter((id) => id !== change.id) };
    case "tick day": {
      if (!prep.plan) return prep;
      const others = prep.plan.done.filter((d) => d !== change.day);
      return { ...prep, plan: { ...prep.plan, done: change.done ? [...others, change.day].sort() : others } };
    }
  }
}

const bytes = (s: string) => new TextEncoder().encode(JSON.stringify(s)).length;

/** The text to save. The oldest rounds make way when space runs out. Nothing comes back if that isn't enough. */
export function writePrep(prep: Prep): string | undefined {
  for (let kept = prep.rounds.length; kept >= 0; kept--) {
    const saved = JSON.stringify({ ...prep, rounds: prep.rounds.slice(0, kept) });
    if (bytes(saved) <= MOST_BYTES) return saved;
  }
}

export function readPrep(saved: unknown): Prep {
  try {
    return { ...EMPTY, ...(typeof saved === "string" && JSON.parse(saved)) };
  } catch {
    return EMPTY;
  }
}

/** How an own list is named in an address, so it can't be mistaken for a real one. */
export const ownId = (id: string) => `own-${id}`;

/** What to save for a piece: this site's excerpt if there is one, so the same excerpt counts together across lists. */
export const keyOf = (p: MockPiece): PieceKey =>
  (p.study.filter((s) => s.excerptId).length === 1 ? p.study.find((s) => s.excerptId)!.excerptId! : `=${p.title}${p.detail ? `, ${p.detail}` : ""}`).slice(0, MOST.text);

export const pieceOf = (key: PieceKey, excerpts: MockPiece[]): MockPiece =>
  excerpts.find((e) => e.id === key) ?? { id: key, title: key.replace(/^=/, ""), type: "excerpt", instrument: "oboe", parts: ["Oboe 1"], study: [] };
