"use client";

import Image from "next/image";
import { createContext, useContext, type ReactNode } from "react";
import { firstPlace } from "@/lib/follow";
import { playerFor } from "@/lib/listen";
import { play, type Track } from "@/lib/now-playing";
import { openStand, type Music } from "@/lib/music-stand";
import { useTimings } from "@/lib/own-timings";
import { FollowBar, FollowTimings } from "./follow-bar";
import { Highlight } from "./highlight";
import { prepareStand } from "./music-stand";

const Here = createContext<Music | null>(null);

/** Everything on this part of the page that can go on the music stand together. */
export function StandMusic({ music, children }: { music: Music; children: ReactNode }) {
  return <Here value={music}><FollowTimings timings={music.timings} piece={music.piece}>{children}</FollowTimings></Here>;
}

type Place = { book: string; page?: number };

function useOpen({ book, page }: Place) {
  const music = useContext(Here)!;
  return {
    onPointerEnter: prepareStand,
    onFocus: prepareStand,
    onClick: () => openStand(music, Math.max(0, music.books.findIndex((b) => b.id === book)), page),
  };
}

export function StandButton({ book, label, children }: Place & { label?: string; children: ReactNode }) {
  return <button type="button" className="open-stand" aria-label={label} {...useOpen({ book })}>{children}</button>;
}

/** Opens the music and plays each recording whose bars are timed. */
export function FollowButtons({ book }: { book: string }) {
  const music = useContext(Here)!;
  const timings = useTimings(music.piece, music.timings);
  const pages = music.books.find((b) => b.id === book)?.pages;
  const tracks = music.tracks?.flatMap((track) => {
    const timing = timings?.[playerFor(track.recording)?.id ?? ""];
    const page = timing ? pages?.findIndex((p) => firstPlace(timing, p.lines)) ?? -1 : -1;
    return page < 0 ? [] : [{ track, page }];
  }) ?? [];
  return tracks.map(({ track, page }) => <FollowButton key={track.recording.audio ?? track.recording.url} track={track} book={book} page={page} name={tracks.length > 1 ? track.recording.passage ?? track.recording.performers : undefined} />);
}

function FollowButton({ track, name, ...place }: Place & { track: Track; name?: string }) {
  const open = useOpen(place);
  const follow = () => {
    play(track);
    open.onClick();
  };
  return <button type="button" className="open-stand" {...open} onClick={follow}>Play and follow{name && ` ${name}`}</button>;
}

/** One page of sheet music, which opens on the music stand. Images live in public/sheet/. */
export function SheetImage({ book, page, preload }: { book: string; page: number; preload?: boolean }) {
  const { src, alt, width, height, staves, lines } = useContext(Here)!.books.find((b) => b.id === book)!.pages![page];
  return (
    <button type="button" aria-label={`Open full screen: ${alt}`} {...useOpen({ book, page })}>
      <span className="marked">
        <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 960px) 100vw, 600px" preload={preload} />
        <Highlight staves={staves} />
        <FollowBar lines={lines} />
      </span>
    </button>
  );
}
