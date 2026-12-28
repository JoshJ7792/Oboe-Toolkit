import type { Audition, AuditionPiece, Excerpt, ExcerptSummary, Music } from "./types";

/** One thing a panel can ask for. */
export type MockPiece = {
  id: string;
  title: string;
  /** Which passage, in the words of the list it comes from. */
  detail?: string;
  /** "Oboe 2", when the list names a part. */
  part?: string;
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
  /** `movement` is given when the pages cover more than one passage, so a round can show the one it asks for. */
  pages: { src: string; alt: string; width: number; height: number; movement?: string }[];
  link?: string;
};
/** Music by the address of the page it belongs to. */
export type MusicFor = Record<string, SheetSet>;

export type LongList = { id: string; name: string; kind: string; pieces: MockPiece[] };

export type Instrument = "oboe" | "english horn" | "both";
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

const PART = /^(Oboe(?: \d)?|English horn)\b[^:]*:\s*/;

function instrumentOf(r: AuditionPiece, position = "", linked: Excerpt[]) {
  if (/on oboe|^Oboe\b/.test(r.detail ?? "")) return "oboe";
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
    const part = PART.exec(r.detail ?? "")?.[1];
    // A list can ask for the English horn's passages in a work where this site covers the oboe's.
    const ours = linked.filter((e) => e.instrument === instrument);
    const study: MockPiece["study"] = ours
      .map((e) => ({ href: `/excerpts/${e.id}`, label: ours.length > 1 ? e.name || e.movement || e.work : "Study this excerpt", excerptId: e.id }));
    if (r.repertoireId && pieceIds.has(r.repertoireId)) study.push({ href: `/repertoire#r-${r.repertoireId}`, label: "About this piece" });
    return [{
      id: `${a.id}-${i}`,
      title: [r.composer, r.work].filter(Boolean).join(", "),
      detail: r.detail?.replace(PART, ""),
      part: part && part !== "Oboe" && part !== "English horn" ? part : undefined,
      instrument, type: r.type, study,
    }];
  });
  if (pieces.filter((p) => p.type === "excerpt").length < FEWEST) return undefined;
  return { id: a.id, name: [a.organization, a.position, a.year].filter(Boolean).join(", "), kind: a.kind, pieces };
}

/** The edition a player would rather read from: their own part, then a full score, then a reduction. */
export function sheetsFor(e: Pick<Excerpt, "work" | "movement" | "name" | "music">): SheetSet {
  const all = e.music ?? [];
  const first = (["part", "score", "reduction"] as const).flatMap((kind) => all.find((m) => m.kind === kind && m.image) ?? [])[0];
  // The oboe that answers an English horn solo is a different player's page.
  const horn = (m: Music) => m.label.startsWith("English horn");
  const pages = first ? all.filter((m) => m.image && m.kind === first.kind && m.source === first.source && horn(m) === horn(first)) : [];
  const part = all.find((m) => m.kind === "part" && !m.image) ?? all.find((m) => !m.image);
  return {
    name: e.name || e.movement || e.work, kind: first?.kind, source: first?.source, rights: first?.rights, link: part?.fileUrl ?? part?.url,
    pages: pages.map((m) => ({ src: `/${m.image}`, alt: m.imageAlt || m.label, width: m.imageWidth ?? 1900, height: m.imageHeight ?? 2400, movement: m.movement })),
  };
}

/** The pages for what a piece asks for. "II, beginning to m. 50" needs only the second movement, and a concerto starts with its first. */
export function pagesFor(piece: Pick<MockPiece, "detail">, set: SheetSet): SheetSet {
  const movement = /^[IVX]+\b/.exec(piece.detail ?? "")?.[0] ?? "I";
  return { ...set, pages: set.pages.filter((p) => !p.movement || p.movement === movement) };
}

/** One of this site's own excerpts. */
export function pieceFrom(e: ExcerptSummary, detail: string): MockPiece {
  return {
    id: e.id, title: `${e.composer}, ${e.work}`, detail, type: "excerpt",
    instrument: e.instrument === "english horn" ? "english horn" : "oboe",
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
const plays = (instrument: Instrument) => (p: MockPiece) => instrument === "both" || p.instrument === instrument;

/** The parts of a list for one instrument. The solo stays, because every audition starts with one. */
export const forInstrument = (pieces: MockPiece[], instrument: Instrument) =>
  pieces.filter((p) => p.type === "solo" || plays(instrument)(p));

/** Makes up a long list the size of a real one. Excerpts that more auditions ask for come up more often. */
export function makeLongList(pieces: MockPiece[], instrument: Instrument, seed: number): MockPiece[] {
  const random = numbers(seed);
  const [oboe, horn] = { oboe: [14, 0], "english horn": [0, 7], both: [11, 4] }[instrument];
  const chosen = new Set([
    ...pick(pieces.filter(plays("oboe")), oboe, random, requested),
    ...pick(pieces.filter(plays("english horn")), horn, random, requested),
  ]);
  return pieces.filter((p) => chosen.has(p));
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
  // Lists group the instruments, which saves changing between them after every excerpt.
  const order = [...solo, ...drawn.filter(plays("oboe")), ...drawn.filter(plays("english horn"))];

  const asked = order.map((piece): Asked => {
    const [stops, wait, repeats, how] = [random(), between(random, 25, 60), random(), between(random, 0, AGAIN.length - 1)];
    if (stops < 0.3) return { ...piece, stopAfter: wait };
    return round !== "first" && repeats < 0.2 ? { ...piece, again: AGAIN[how] } : piece;
  });
  const least = Math.max(3, Math.ceil(asked.length * 0.6));
  const heard = random() < 0.3 && least < asked.length ? between(random, least, asked.length - 1) : asked.length;
  return { asked, heard, candidate: between(random, 2, 60) };
}
