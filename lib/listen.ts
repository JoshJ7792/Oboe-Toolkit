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

/** Adds the start time to a YouTube link that doesn't have one. */
export function startingAt(url: string | undefined, start?: string) {
  const at = seconds(start);
  if (!url || at === undefined || !/^https?:\/\/(www\.)?(youtube\.com\/watch|youtu\.be\/)/.test(url) || /[?&]t=/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}t=${at}s`;
}

/** The address of a player that can sit in our own page, for YouTube videos and Spotify tracks. */
export function playerFor(r: Recording): { kind: "youtube" | "spotify"; src: string } | null {
  const video = isYouTube(r.url) && /(?:[?&]v=|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(r.url!)?.[1];
  if (video) {
    const at = seconds(r.start) ?? /[?&]t=(\d+)s?(?:&|$)/.exec(r.url!)?.[1];
    return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${video}?autoplay=1${at ? `&start=${at}` : ""}` };
  }
  const track = (SPOTIFY.exec(r.spotifyUrl ?? "") ?? SPOTIFY.exec(r.url ?? ""))?.[1];
  return track ? { kind: "spotify", src: `https://open.spotify.com/embed/${track}` } : null;
}
