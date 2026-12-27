import { ExternalLink } from "./external-link";
import type { Recording } from "@/lib/types";

const YOUTUBE = /^https?:\/\/((www|music)\.)?(youtube\.com|youtu\.be)\//;

/** Adds the start time to a YouTube link that doesn't have one. */
function startingAt(url: string | undefined, start = "") {
  const t = /^(?:(\d+):)?(\d+):(\d\d)$/.exec(start);
  if (!url || !t || !/^https?:\/\/(www\.)?(youtube\.com\/watch|youtu\.be\/)/.test(url) || /[?&]t=/.test(url)) return url;
  const seconds = Number(t[1] ?? 0) * 3600 + Number(t[2]) * 60 + Number(t[3]);
  return `${url}${url.includes("?") ? "&" : "?"}t=${seconds}s`;
}

function soloStart(seconds?: number) {
  if (seconds === undefined) return "";
  if (seconds === 0) return "Solo opens the track";
  return `Solo at ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function Recordings({ recordings }: { recordings: Recording[] }) {
  return (
    <ul className="rows">
      {recordings.map((r, i) => (
        <li key={i} className="row">
          <div>
            <h3>{r.performers}</h3>
            <div className="soft">{[r.oboist && `Oboe: ${r.oboist}`, r.year].filter(Boolean).join(", ")}</div>
            {r.note && <p>{r.note}</p>}
          </div>
          <div className="side">
            {r.url && (
              <div>
                <ExternalLink href={startingAt(r.url, r.start)}>
                  Listen{YOUTUBE.test(r.url) && " on YouTube"}{r.start && ` from ${r.start}`}
                </ExternalLink>
              </div>
            )}
            {r.spotifyUrl && (
              <>
                <div><ExternalLink href={r.spotifyUrl}>Listen on Spotify</ExternalLink></div>
                {r.spotifyStart !== undefined && <div>{soloStart(r.spotifyStart)}</div>}
                {r.spotifyUnconfirmed && <div>Spotify track may be a different edition</div>}
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
