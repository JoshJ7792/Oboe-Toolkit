import { ExternalLink } from "./external-link";
import { isYouTube, startingAt } from "@/lib/listen";
import type { Recording } from "@/lib/types";

export function ListenLinks({ recording: r }: { recording: Recording }) {
  return (
    <>
      {r.url && (
        <div>
          <ExternalLink href={startingAt(r.url, r.start)}>
            Listen{isYouTube(r.url) && " on YouTube"}{r.start && ` from ${r.start}`}
          </ExternalLink>
        </div>
      )}
      {r.spotifyUrl && <div><ExternalLink href={r.spotifyUrl}>Listen on Spotify</ExternalLink></div>}
    </>
  );
}
