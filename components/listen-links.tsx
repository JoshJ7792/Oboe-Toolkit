import { ExternalLink } from "./external-link";
import { minutes, siteOf, spotifyStart, startingAt, youtubeStart, type Start } from "@/lib/listen";
import type { Recording } from "@/lib/types";

const about = ({ at, estimated }: Start) => `${estimated ? "about " : ""}${minutes(at!)}`;

export function ListenLinks({ recording: r }: { recording: Recording }) {
  const video = youtubeStart(r);
  const track = spotifyStart(r);
  return (
    <>
      {r.url && (
        <div>
          <ExternalLink href={startingAt(r.url, video.at)}>
            Listen{siteOf(r.url) && ` on ${siteOf(r.url)}`}{!!video.at && ` from ${about(video)}`}
          </ExternalLink>
        </div>
      )}
      {r.spotifyUrl && <div><ExternalLink href={r.spotifyUrl}>Open in Spotify</ExternalLink></div>}
      {r.spotifyUrl && <div className="soft">Full tracks need a Spotify account</div>}
      {r.spotifyUrl && track.at !== undefined && (
        <div className="soft">{track.at === 0 ? "Solo opens the Spotify track" : `Solo at ${about(track)} on Spotify`}</div>
      )}
      {r.unconfirmed && <div className="soft">Details of this recording are not confirmed</div>}
      {r.spotifyUrl && r.spotifyUnconfirmed && <div className="soft">Not confirmed that this is the right Spotify track</div>}
    </>
  );
}
