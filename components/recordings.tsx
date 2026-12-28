import { oboistLine } from "@/lib/listen";
import type { Track } from "@/lib/now-playing";
import { ListenLinks } from "./listen-links";
import { PlayButton } from "./play-button";
import type { Recording } from "@/lib/types";

export function Recordings({ recordings, of }: { recordings: Recording[]; of: Omit<Track, "recording"> }) {
  return (
    <ul className="rows recordings">
      {recordings.map((r, i) => (
        <li key={i} className="row">
          <div>
            <h3>{r.performers}</h3>
            <div className="soft">{[oboistLine(r), r.year].filter(Boolean).join(", ")}</div>
            {r.note && <p>{r.note}</p>}
          </div>
          <div className="side">
            <PlayButton track={{ ...of, recording: r }} />
            <div className="listen"><ListenLinks recording={r} /></div>
          </div>
        </li>
      ))}
    </ul>
  );
}
