import { ExternalLink } from "./external-link";
import { siteOf, startingAt } from "@/lib/listen";
import type { Recording } from "@/lib/types";

export function ListenLinks({ recording: r }: { recording: Recording }) {
  return (
    <>
      {r.url && (
        <div>
          <ExternalLink href={startingAt(r.url, r.start)}>
            Listen{siteOf(r.url) && ` on ${siteOf(r.url)}`}{r.start && ` from ${r.start}`}
          </ExternalLink>
        </div>
      )}
      {r.spotifyUrl && <div><ExternalLink href={r.spotifyUrl}>Listen on Spotify</ExternalLink></div>}
      {r.unconfirmed && <div className="soft">Details of this recording are not confirmed</div>}
      {r.spotifyUrl && r.spotifyUnconfirmed && <div className="soft">Not confirmed that this is the right Spotify track</div>}
    </>
  );
}
