"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { together } from "@/lib/format";
import { playerFor, startLine, type Playable } from "@/lib/listen";
import { stop, useNowPlaying, type Track } from "@/lib/now-playing";
import { openPiece } from "@/lib/open-piece";
import { nextCorner, setPlace, usePlace } from "@/lib/player-place";
import { loadSpotify, type SpotifyController } from "@/lib/spotify";
import { useDragToCorner } from "@/lib/use-drag-to-corner";

/**
 * The player in the corner. It sits in the layout, so a recording goes on while the visitor moves between pages.
 * It can be shrunk, and dragged to another corner by its title.
 * YouTube's rules shape it: at least 200 by 200 pixels, always in view while it plays, and nothing on top of it.
 * Spotify's player may not be covered up either, so the small version still shows both.
 * https://developers.google.com/youtube/terms/required-minimum-functionality
 * https://developer.spotify.com/documentation/embeds/terms
 */
export function PlayerDock() {
  const now = useNowPlaying();
  const player = now && playerFor(now.recording);
  return player && <Dock now={now} player={player} />;
}

function Dock({ now, player }: { now: Track & { turn: number }; player: Playable }) {
  const { corner, small } = usePlace();
  const { box, handle, moveTo } = useDragToCorner(corner);
  const size = small ? "Enlarge the player" : "Shrink the player";
  return (
    <aside ref={box} className={`dock ${corner} ${player.kind}${small ? " small" : ""}`} aria-label="Recording">
      <div className="dock-head" {...handle}>
        <div>
          <Link href={now.href} draggable={false} onClick={(e) => openPiece(now.href) && e.preventDefault()}>{together(now.title)}</Link>
          {now.detail && <p className="extra">{now.detail}</p>}
          <p className="who">{now.recording.performers}</p>
          <p className="extra">{startLine(player.start)}</p>
        </div>
        <div className="dock-buttons">
          <IconButton label="Move the player to the next corner" onClick={() => moveTo(nextCorner(corner))}>
            <path d="M8 1v14M1 8h14M6 3l2-2 2 2M6 13l2 2 2-2M3 6 1 8l2 2M13 6l2 2-2 2" />
          </IconButton>
          <IconButton label={size} onClick={() => setPlace({ small: !small })}>
            <path d={small ? "M9.5 2H14v4.5M14 2 9 7M6.5 14H2V9.5M2 14l5-5" : "M14 6.5H9.5V2M9.5 6.5 14 2M2 9.5h4.5V14M6.5 9.5 2 14"} />
          </IconButton>
          <IconButton label="Close the player" onClick={stop}><path d="m3 3 10 10M13 3 3 13" /></IconButton>
        </div>
      </div>
      {player.kind === "youtube"
        ? <YouTube key={now.turn} player={player} title={now.title} />
        : <Spotify key={now.turn} player={player} title={now.title} />}
    </aside>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 16 16" aria-hidden="true">{children}</svg>
    </button>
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
