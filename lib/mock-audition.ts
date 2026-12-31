import { PARTS, partsOf, type Part } from "./parts.ts";
import type { Audition, AuditionPiece, Excerpt, ExcerptSummary, Music } from "./types";

/** One thing a panel can ask for. */
export type MockPiece = {
  id: string;
  title: string;
  /** Which passage, in the words of the list it comes from. */
  detail?: string;
  /** The part to play, when the list names one. */
  part?: Part;
  /** Every part it could be asked for. */
  parts: Part[];
  /** True when the list lets the player leave it out. */
  optional?: boolean;
  instrument: "oboe" | "english horn";
  type: "solo" | "excerpt";
  /** This site's own pages about it. `excerptId` is what the practice list keeps. */
  study: { href: string; label: string; excerptId?: string }[];
  /** How many of the surveyed lists ask for it. */
  weight?: number;
};

/** The music this site can show for one of its pages, and where to find a part if that isn't enough. */
export type SheetSet = {
  name: string;
  kind?: Music["kind"];
  source?: string;
  rights?: string;
  /** `movement` and `part` are given when a page holds only that one, so a round can show what it asks for. */
  pages: { src: string; alt: string; width: number; height: number; movement?: string; part?: Part }[];
  link?: string;
};
/** Music by the address of the page it belongs to. */
export type MusicFor = Record<string, SheetSet>;

export type LongList = { id: string; name: string; kind: string; pieces: MockPiece[]; separate?: boolean };

/** Whose excerpts to show. In a made-up list, "oboe" is the first oboe. */
export type Instrument = "oboe" | "oboe 1" | "oboe 2" | "english horn" | "both";
/** What the player said about the excerpts a list leaves up to them. */
export type Choice = "yes" | "no" | "oboe" | "english horn" | "both";
export type Question = { ask: string; options: { value: Choice; label: string }[] };
export type Round = "first" | "semifinal" | "final";

/** What the panel does with one piece. */
export type Asked = MockPiece & {
  /** Seconds until the panel stops the player, or nothing if they hear it all. */
  stopAfter?: number;
  /** How they ask to hear it a second time. */
  again?: string;
};

export type ShortList = {
  asked: Asked[];
  /** How many of them the panel hears before it ends the round. */
  heard: number;
  candidate: number;
};

/** Fewer than this and there is nothing to cut. */
const FEWEST = 4;

const PART = /^(Oboe(?: \d)?|First oboe|Second oboe|English horn)\b[^:]*:\s*/;
const SECOND = /,? second oboe$/;

/** Lists write "Oboe 2: II", "Second oboe: II" and "II, second oboe". */
function partIn(detail = ""): Part | undefined {
  const named = PART.exec(detail)?.[1];
  if (named === "Oboe 2" || named === "Second oboe" || SECOND.test(detail)) return "Oboe 2";
  return named === "Oboe 1" || named === "First oboe" ? "Oboe 1" : undefined;
}

function instrumentOf(r: AuditionPiece, position = "", linked: Excerpt[]) {
  if (/on oboe|^(Oboe|First oboe|Second oboe)\b/.test(r.detail ?? "")) return "oboe";
  if (/english horn/i.test(r.detail ?? "") || position === "English Horn") return "english horn";
  return linked.length > 0 && linked.every((e) => e.instrument === "english horn") ? "english horn" : "oboe";
}

/** Turns a real audition's repertoire into a long list, or nothing if it is too short to draw from. */
export function longListFrom(a: Audition, excerpts: Excerpt[], pieceIds: Set<string>): LongList | undefined {
  const pieces = (a.repertoire ?? []).flatMap((r, i): MockPiece[] => {
    // "Three excerpts of your choice" can't be drawn, and chamber music needs other players.
    if (r.type === "excerpt" && (!r.composer || /^Chamber music/.test(r.detail ?? ""))) return [];
    const linked = excerpts.filter((e) => [...(r.excerptIds ?? []), ...(r.relatedIds ?? [])].includes(e.id));
    const instrument = instrumentOf(r, a.position, linked);
    const part = instrument === "oboe" ? partIn(r.detail) : undefined;
    // A list can ask for the English horn's passages in a work where this site covers the oboe's.
    const ours = linked.filter((e) => e.instrument === instrument);
    const study: MockPiece["study"] = ours
      .map((e) => ({ href: `/excerpts/${e.id}`, label: ours.length > 1 ? e.name || e.movement || e.work : "Study this excerpt", excerptId: e.id }));
    if (r.repertoireId && pieceIds.has(r.repertoireId)) study.push({ href: `/repertoire#r-${r.repertoireId}`, label: "About this piece" });
    return [{
      id: `${a.id}-${i}`,
      title: [r.composer, r.work].filter(Boolean).join(", "),
      detail: r.detail?.replace(PART, "").replace(SECOND, ""),
      part, parts: [instrument === "oboe" ? part ?? "Oboe 1" : "English horn"],
      optional: /\boptional\b/i.test(r.detail ?? ""),
      instrument, type: r.type, study,
    }];
  });
  if (pieces.filter((p) => p.type === "excerpt").length < FEWEST) return undefined;
  return { id: a.id, name: [a.organization, a.position, a.year].filter(Boolean).join(", "), kind: a.kind, pieces, separate: a.separateLists };
}

/** The edition a player would rather read from: their own part, then a full score, then a reduction. */
export function sheetsFor(e: Pick<Excerpt, "work" | "movement" | "name" | "music">): SheetSet {
  const all = e.music ?? [];
  const first = (["part", "score", "reduction"] as const).flatMap((kind) => all.find((m) => m.kind === kind && m.image) ?? [])[0];
  const partOn = (m: Music) => PARTS.find((p) => m.label.startsWith(`${p} part`));
  // The oboe that answers an English horn solo is a different player's page.
  const horn = (m: Music) => m.label.startsWith("English horn");
  const pages = first ? all.filter((m) => m.image && m.kind === first.kind && m.source === first.source && horn(m) === horn(first)) : [];
  const part = all.find((m) => m.kind === "part" && !m.image) ?? all.find((m) => !m.image);
  return {
    name: e.name || e.movement || e.work, kind: first?.kind, source: first?.source, rights: first?.rights, link: part?.fileUrl ?? part?.url,
    pages: pages.map((m) => ({ src: `/${m.image}`, alt: m.imageAlt || m.label, width: m.imageWidth ?? 1900, height: m.imageHeight ?? 2400, movement: m.movement, part: partOn(m) })),
  };
}

/** The pages for what a piece asks for. "II, beginning to m. 50" needs only the second movement, and a concerto starts with its first. */
export function pagesFor(piece: Pick<MockPiece, "detail" | "part">, set: SheetSet): SheetSet {
  const movement = /^[IVX]+\b/.exec(piece.detail ?? "")?.[0] ?? "I";
  return { ...set, pages: set.pages.filter((p) => (!p.movement || p.movement === movement) && (!p.part || !piece.part || p.part === piece.part)) };
}

/** One of this site's own excerpts. */
export function pieceFrom(e: ExcerptSummary, detail: string): MockPiece {
  return {
    id: e.id, title: `${e.composer}, ${e.work}`, detail, type: "excerpt",
    instrument: e.instrument === "english horn" ? "english horn" : "oboe",
    parts: partsOf(e),
    study: [{ href: `/excerpts/${e.id}`, label: "Study this excerpt", excerptId: e.id }],
    weight: e.listCount ?? 1,
  };
}

/** The same seed always gives the same numbers, so an address brings back the same audition. */
function numbers(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;
const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1));

/** Picks some at random. A piece with twice the weight is about twice as likely to come first. */
function pick(items: MockPiece[], count: number, random: Random, weight: (p: MockPiece) => number = () => 1) {
  return items
    .map((item) => ({ item, key: random() ** (1 / weight(item)) }))
    .sort((a, b) => b.key - a.key)
    .slice(0, count)
    .map(({ item }) => item);
}

const requested = (p: MockPiece) => p.weight ?? 1;
const NAMED: Partial<Record<Instrument, Part>> = { "oboe 1": "Oboe 1", "oboe 2": "Oboe 2", "english horn": "English horn" };
const plays = (instrument: Instrument) => (p: MockPiece) =>
  instrument === "both" || (instrument === "oboe" ? p.instrument === "oboe" : p.parts.includes(NAMED[instrument]!));
/** An excerpt both oboes are asked for becomes the one this player needs. */
const as = (part: Part) => (p: MockPiece): MockPiece => (p.type === "excerpt" && p.parts.includes(part) ? { ...p, part, parts: [part] } : p);

/** The excerpts of a list for one player. The solo stays, because every audition starts with one. */
export function forInstrument(pieces: MockPiece[], instrument: Instrument) {
  const mine = pieces.filter((p) => p.type === "solo" || plays(instrument)(p));
  const part = NAMED[instrument];
  return part && part !== "English horn" ? mine.map(as(part)) : mine;
}

/** What to ask before using a list, when it leaves something up to the player. */
export function questionFor({ pieces, separate }: Pick<LongList, "pieces" | "separate">): Question | undefined {
  if (separate) {
    return {
      ask: "The oboe and the English horn have separate lists here. Which are you playing?",
      options: [{ value: "oboe", label: "Oboe" }, { value: "english horn", label: "English horn" }, { value: "both", label: "Both" }],
    };
  }
  const optional = pieces.filter((p) => p.optional);
  if (!optional.length) return undefined;
  if (optional.every((p) => p.instrument === "english horn")) {
    return {
      ask: "English horn is optional for this audition. Will you play it?",
      options: [{ value: "yes", label: "Yes, include it" }, { value: "no", label: "No, only oboe" }],
    };
  }
  return {
    ask: "Some excerpts are optional for this audition. Which will you play?",
    options: [{ value: "no", label: "None of them" }, { value: "oboe", label: "The oboe ones" }, { value: "english horn", label: "The English horn ones" }],
  };
}

/** The answer, if it is one this list offers. */
export const answerTo = (question: Question | undefined, given?: string | null) => question?.options.find((o) => o.value === given)?.value;

/** The list without what the player chose to leave out. */
export function chosenFrom({ pieces, separate }: Pick<LongList, "pieces" | "separate">, choice?: Choice): MockPiece[] {
  if (separate) return choice === "oboe" || choice === "english horn" ? forInstrument(pieces, choice) : pieces;
  return pieces.filter((p) => !p.optional || choice === "yes" || choice === p.instrument);
}

/** Makes up a long list the size of a real one. Excerpts that more auditions ask for come up more often. */
export function makeLongList(pieces: MockPiece[], instrument: Instrument, seed: number): MockPiece[] {
  const random = numbers(seed);
  if (instrument === "oboe 2") {
    // Second oboe auditions ask for principal solos too: Hamilton's 2027 list has seven, and three for second oboe.
    const second = pieces.filter(plays("oboe 2"));
    const first = pick(pieces.filter((p) => plays("oboe 1")(p) && !second.includes(p)), 8, random, requested);
    return pieces.filter((p) => first.includes(p) || second.includes(p)).map((p) => as(second.includes(p) ? "Oboe 2" : "Oboe 1")(p));
  }
  const [oboe, horn] = instrument === "both" ? [11, 4] : instrument === "english horn" ? [0, 7] : [14, 0];
  const chosen = new Set([
    ...pick(pieces.filter(plays("oboe 1")), oboe, random, requested),
    ...pick(pieces.filter(plays("english horn")), horn, random, requested),
  ]);
  // "Oboe 1" in front of every line would say nothing here, but an excerpt for both oboes needs it.
  return pieces.filter((p) => chosen.has(p)).map((p) => (p.parts.length > 1 ? as("Oboe 1")(p) : p));
}

// First rounds we could check asked for a solo and four excerpts (Dayton Philharmonic, second oboe, 2026)
// and a solo and seven (New York Philharmonic, English horn, 2027). Later rounds are longer.
const EXCERPTS: Record<Round, [number, number]> = { first: [4, 6], semifinal: [6, 8], final: [8, 11] };
const SALT: Record<Round, number> = { first: 1, semifinal: 2, final: 3 };

const AGAIN = ["softer this time", "with more sound", "a little slower", "a little faster", "with more contrast in the dynamics"];

/** Cuts a long list down to what the panel asks for in one round. */
export function drawRound(pieces: MockPiece[], round: Round, seed: number): ShortList {
  const random = numbers(Math.imul(seed, 4) + SALT[round]);
  const excerpts = pieces.filter((p) => p.type === "excerpt");
  const solos = pieces.filter((p) => p.type === "solo");
  const [low, high] = EXCERPTS[round];
  // On a short list something still has to go, except in the final.
  const most = round === "final" ? excerpts.length : Math.max(Math.min(3, excerpts.length), Math.ceil(excerpts.length * 0.7));
  // Everything that made it onto the long list is equally likely.
  const drawn = pick(excerpts, Math.min(between(random, low, high), most), random);
  // The first solo on a list is the one a first round opens with, unless the player chooses between several.
  const solo = solos.some((s) => /option \d/.test(s.detail ?? "")) || round !== "first" ? pick(solos, 1, random) : solos.slice(0, 1);
  // Lists group the parts, which saves changing between instruments after every excerpt.
  const order = [...solo, ...PARTS.flatMap((part) => drawn.filter((p) => (p.part ?? p.parts[0]) === part))];

  const asked = order.map((piece): Asked => {
    const [stops, wait, repeats, how] = [random(), between(random, 25, 60), random(), between(random, 0, AGAIN.length - 1)];
    if (stops < 0.3) return { ...piece, stopAfter: wait };
    return round !== "first" && repeats < 0.2 ? { ...piece, again: AGAIN[how] } : piece;
  });
  const least = Math.max(3, Math.ceil(asked.length * 0.6));
  const heard = random() < 0.3 && least < asked.length ? between(random, least, asked.length - 1) : asked.length;
  return { asked, heard, candidate: between(random, 2, 60) };
}
