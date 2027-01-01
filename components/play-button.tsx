"use client";

import { playerFor } from "@/lib/listen";
import { play, stop, useNowPlaying, type Track } from "@/lib/now-playing";

/** Plays one recording in the corner player. Shows nothing for a recording that can't play here. */
export function PlayButton({ track }: { track: Track }) {
  const now = useNowPlaying();
  if (!playerFor(track.recording)) return null;
  const playing = now?.href === track.href
    && now.recording.url === track.recording.url && now.recording.audio === track.recording.audio && now.recording.spotifyUrl === track.recording.spotifyUrl;
  return (
    <button type="button" className="play" onClick={() => (playing ? stop() : play(track))}>
      {playing ? "Stop" : "Play"}<span className="hidden"> {track.recording.performers}</span>
    </button>
  );
}
