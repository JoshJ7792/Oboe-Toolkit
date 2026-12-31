import type { Recording } from "./types";

const YOUTUBE = /^https?:\/\/((www|m|music)\.)?(youtube\.com|youtu\.be)\//;

const SPOTIFY = /^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?((?:track|album)\/\w+)/;

export const siteOf = (url = "") => (YOUTUBE.test(url) ? "YouTube" : SPOTIFY.test(url) ? "Spotify" : "");

const isYouTube = (url = "") => YOUTUBE.test(url);

/** Names the oboist when the performers don't already include them. */
export const oboistLine = (r: Recording) => (r.oboist && !r.performers.includes(r.oboist) ? `Oboe: ${r.oboist}` : "");

/** "1:02:03" or "9:14" as seconds. */
function seconds(start = "") {
  const t = /^(?:(\d+):)?(\d+):(\d\d)$/.exec(start);
  return t ? Number(t[1] ?? 0) * 3600 + Number(t[2]) * 60 + Number(t[3]) : undefined;
}

/** 554 as "9:14". */
export function minutes(at: number) {
  const [h, m, s] = [Math.floor(at / 3600), Math.floor(at / 60) % 60, String(at % 60).padStart(2, "0")];
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** Where the solo starts, in seconds. Without `at`, nobody has found it yet. */
export type Start = { at?: number; estimated: boolean };

export function youtubeStart(r: Recording): Start {
  const inLink = /[?&]t=(\d+)s?(?:&|$)/.exec(r.url ?? "")?.[1];
  return { at: r.youtubeStart ?? seconds(r.start) ?? (inLink ? Number(inLink) : undefined), estimated: r.youtubeStartStatus === "estimated" };
}

/** The same recording from a little earlier, to hear the beat before the solo comes in. */
export function withLeadIn(r: Recording, by: number): Recording {
  const { at } = youtubeStart(r);
  return at ? { ...r, youtubeStart: Math.max(0, at - by), youtubeStartStatus: "estimated" } : r;
}

export const spotifyStart = (r: Recording): Start => ({ at: r.spotifyStart, estimated: r.spotifyStartStatus === "estimated" });

/** Adds a start time to a YouTube link that doesn't have one. */
export function startingAt(url: string, at?: number) {
  if (!at || !/^https?:\/\/(www\.)?(youtube\.com\/watch|youtu\.be\/)/.test(url) || /[?&]t=/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}t=${at}s`;
}

/** What it takes to play a recording on our own page: a YouTube video's id, or the address of our own sound file. */
export type Playable = { id: string; start: Start; audio?: boolean };

/** Spotify recordings stay links, because Spotify plays only short clips to anyone who isn't signed in to it. */
export function playerFor(r: Recording): Playable | null {
  if (r.audio) return { id: r.audio, start: { at: 0, estimated: false }, audio: true };
  const id = !r.linkOnly && isYouTube(r.url) && /(?:[?&]v=|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(r.url!)?.[1];
  return id ? { id, start: youtubeStart(r) } : null;
}

export function startLine({ at, estimated }: Start) {
  if (at === undefined) return "From the beginning";
  if (estimated) return `From about ${minutes(at)} (estimate)`;
  return at === 0 ? "The solo opens this recording" : `From the solo at ${minutes(at)}`;
}
