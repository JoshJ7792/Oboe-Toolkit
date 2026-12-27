"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { together } from "@/lib/format";
import { playerFor, startLine, type Playable } from "@/lib/listen";
import { stop, useNowPlaying } from "@/lib/now-playing";
import { openPiece } from "@/lib/open-piece";
import { loadSpotify, type SpotifyController } from "@/lib/spotify";

/**
 * The player in the corner. It sits in the layout, so a recording goes on while the visitor moves between pages.
 * YouTube's rules shape it: at least 200 by 200 pixels, always in view while it plays, and nothing on top of it.
 * https://developers.google.com/youtube/terms/required-minimum-functionality
 */
export function PlayerDock() {
  const now = useNowPlaying();
  const player = now && playerFor(now.recording);
  if (!player) return null;
  return (
    <aside className="dock" aria-label="Recording">
      <div className="dock-head">
        <div>
          <Link href={now.href} onClick={(e) => openPiece(now.href) && e.preventDefault()}>{together(now.title)}</Link>
          {now.detail && <p>{now.detail}</p>}
          <p className="who">{now.recording.performers}</p>
          <p>{startLine(player.start)}</p>
        </div>
        <button type="button" onClick={stop} aria-label="Close the player">Close</button>
      </div>
      {player.kind === "youtube"
        ? <YouTube key={now.turn} player={player} title={now.title} />
        : <Spotify key={now.turn} player={player} title={now.title} />}
    </aside>
  );
}

type Props = { player: Playable; title: string };

function YouTube({ player: { id, start }, title }: Props) {
  return (
    <iframe
      className="player youtube"
      title={`Recording of ${title}`}
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1${start.at ? `&start=${start.at}` : ""}`}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}

const CLIP = 35 * 1000; // visitors who aren't signed in to Spotify get a clip of about 30 seconds
const PATIENCE = 8 * 1000;

function Spotify({ player: { id, start }, title }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState("");
  const at = start.at ?? 0;
  useEffect(() => {
    let controller: SpotifyController | undefined;
    let left = false;
    let started = false;
    const place = document.createElement("div");
    box.current!.replaceChildren(place);

    // Without Spotify's script the track still plays, from its beginning.
    const playPlainly = () => {
      if (left || controller) return;
      left = true;
      const frame = document.createElement("iframe");
      frame.title = `Recording of ${title}`;
      frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
      frame.src = `https://open.spotify.com/embed/${id}`;
      box.current?.replaceChildren(frame);
      if (at) setNote("Spotify’s player loaded without its controls, so this one starts from the beginning.");
    };
    const timer = setTimeout(playPlainly, PATIENCE);

    loadSpotify().then((api) => {
      if (left) return;
      const options = { uri: `spotify:${id.replace("/", ":")}`, width: "100%", height: "152", startAt: at };
      api.createController(place, options, (made) => {
        clearTimeout(timer);
        if (left) return made.destroy();
        controller = made;
        made.addListener("ready", () => made.play());
        made.addListener("playback_update", ({ data }) => {
          if (started || data.isPaused || !data.duration) return;
          started = true;
          if (data.duration < CLIP) {
            setNote("Spotify is playing a short clip. Sign in to Spotify in this browser to hear the whole recording.");
          } else if (data.position < (at - 3) * 1000) {
            made.seek(at); // Spotify has been known to ignore the start time
          }
        });
      });
    }).catch(playPlainly);

    return () => {
      left = true;
      clearTimeout(timer);
      controller?.destroy();
    };
  }, [id, at, title]);
  return (
    <>
      <div ref={box} className="player spotify" />
      {note && <p className="dock-note" role="status">{note}</p>}
    </>
  );
}
