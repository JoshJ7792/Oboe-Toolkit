import { ListenLinks } from "./listen-links";
import type { Recording } from "@/lib/types";

function soloStart(seconds: number) {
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
            <ListenLinks recording={r} />
            {r.spotifyUrl && r.spotifyStart !== undefined && <div>{soloStart(r.spotifyStart)}</div>}
            {r.spotifyUrl && r.spotifyUnconfirmed && <div>Spotify track may be a different edition</div>}
          </div>
        </li>
      ))}
    </ul>
  );
}
