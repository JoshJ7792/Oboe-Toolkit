"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { together } from "@/lib/format";
import { playerFor, startLine, type Playable } from "@/lib/listen";
import { stop, useNowPlaying, type Track } from "@/lib/now-playing";
import { openPiece } from "@/lib/open-piece";
import { register } from "@/lib/playback";
import { nextCorner, setPlace, usePlace } from "@/lib/player-place";
import { useDragToCorner } from "@/lib/use-drag-to-corner";
import { BUFFERING, loadYouTube, PLAYING, problem } from "@/lib/youtube";
import { ExternalLink } from "./external-link";

/**
 * The player in the corner. It sits in the layout, so a recording goes on while the visitor moves between pages.
 * It can be shrunk, and dragged to another corner by its title.
 * YouTube's rules shape it: at least 200 by 200 pixels, always in view while it plays, and nothing on top of it.
 * Spotify has no player here: it gives short clips to anyone who isn't signed in to it, so it stays a link.
 * https://developers.google.com/youtube/terms/required-minimum-functionality
 */
export function PlayerDock() {
  const now = useNowPlaying();
  const player = now && playerFor(now.recording);
  return player && <Dock now={now} player={player} />;
}

function Dock({ now, player }: { now: Track & { turn: number }; player: Playable }) {
  const { corner, small } = usePlace();
  const { box, handle, moveTo } = useDragToCorner(corner);
  const spans = () => box.current!.offsetWidth >= document.documentElement.clientWidth;
  const size = small ? "Enlarge the player" : "Shrink the player";
  return (
    <aside ref={box} className={`dock ${corner}${small ? " small" : ""}${player.audio ? " sound" : ""}`} aria-label="Recording">
      <div className="dock-head" {...handle}>
        <div>
          <Link href={now.href} draggable={false} onClick={(e) => openPiece(now.href) && e.preventDefault()}>{together(now.title)}</Link>
          {now.detail && <p className="extra">{now.detail}</p>}
          <p className="who">{now.recording.performers}</p>
          {!player.audio && <p className="extra">{startLine(player.start)}</p>}
        </div>
        <div className="dock-buttons">
          <IconButton label="Move the player to the next corner" onClick={() => moveTo(nextCorner(corner, spans()))}>
            <path d="M8 1v14M1 8h14M6 3l2-2 2 2M6 13l2 2 2-2M3 6 1 8l2 2M13 6l2 2-2 2" />
          </IconButton>
          <IconButton label={size} onClick={() => setPlace({ small: !small })}>
            <path d={small ? "M9.5 2H14v4.5M14 2 9 7M6.5 14H2V9.5M2 14l5-5" : "M14 6.5H9.5V2M9.5 6.5 14 2M2 9.5h4.5V14M6.5 9.5 2 14"} />
          </IconButton>
          <IconButton label="Close the player" onClick={stop}><path d="m3 3 10 10M13 3 3 13" /></IconButton>
        </div>
      </div>
      {player.audio ? <Sound key={now.turn} src={player.id} title={now.title} /> : <YouTube key={now.turn} player={player} title={now.title} />}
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

/** A sound file of our own. */
function Sound({ src, title }: { src: string; title: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [trouble, setTrouble] = useState(false);
  useEffect(() => {
    const own = audio.current!;
    const source = register({
      id: src,
      getTime: () => own.currentTime,
      seek: (seconds) => { own.currentTime = seconds; },
      play: () => void own.play().catch(() => {}),
      pause: () => own.pause(),
    });
    const tell = () => source.setPlaying(!own.paused && !own.ended);
    const events = ["play", "playing", "pause", "ended"];
    events.forEach((e) => own.addEventListener(e, tell));
    own.play().catch(() => {}); // the browser may want another tap, and the button is right there
    return () => {
      events.forEach((e) => own.removeEventListener(e, tell));
      source.unregister();
    };
  }, [src]);
  return (
    <>
      <audio ref={audio} className="player" src={src} controls preload="auto" aria-label={`Recording of ${title}`} onError={() => setTrouble(true)} />
      {trouble && <p className="dock-note" role="status">This recording could not be loaded.</p>}
    </>
  );
}

/**
 * The frame plays by itself, even if YouTube's script is blocked. The script adds what other parts of the page need:
 * the time, jumping around, and a word when a video can't play.
 */
function YouTube({ player: { id, start }, title }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [trouble, setTrouble] = useState("");
  const at = start.at ?? 0;
  useEffect(() => {
    let left = false;
    let source: ReturnType<typeof register> | undefined;
    const frame = document.createElement("iframe");
    frame.title = `Recording of ${title}`;
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin"; // YouTube refuses to play without knowing the site
    const settings = new URLSearchParams({ autoplay: "1", playsinline: "1", rel: "0", enablejsapi: "1", origin: window.location.origin });
    if (at) settings.set("start", String(at));
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?${settings}`;
    box.current!.replaceChildren(frame);

    loadYouTube().then((api) => {
      if (left) return;
      const video = new api.Player(frame, {
        events: {
          onReady: () => {
            if (left) return;
            source = register({
              id,
              getTime: () => video.getCurrentTime(),
              seek: (seconds) => video.seekTo(seconds, true),
              play: () => video.playVideo(),
              pause: () => video.pauseVideo(),
            });
          },
          onStateChange: ({ data }) => {
            if (left) return;
            if (data === PLAYING) setTrouble("");
            source?.setPlaying(data === PLAYING || data === BUFFERING);
          },
          onError: ({ data }) => !left && setTrouble(problem(data)),
        },
      });
    }).catch(() => {}); // it still plays, only without the extras

    return () => {
      left = true;
      source?.unregister();
      frame.remove();
    };
  }, [id, at, title]);
  return (
    <>
      <div ref={box} className="player youtube" />
      {trouble && (
        <p className="dock-note" role="status">
          {trouble} <ExternalLink href={`https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ""}`}>Watch it on YouTube</ExternalLink>
        </p>
      )}
    </>
  );
}
