"use client";

import Image from "next/image";
import { createContext, useContext, type ReactNode } from "react";
import { openStand, type Music } from "@/lib/music-stand";
import { Highlight } from "./highlight";
import { prepareStand } from "./music-stand";

const Here = createContext<Music | null>(null);

/** Everything on this part of the page that can go on the music stand together. */
export function StandMusic({ music, children }: { music: Music; children: ReactNode }) {
  return <Here value={music}>{children}</Here>;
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

/** One page of sheet music, which opens on the music stand. Images live in public/sheet/. */
export function SheetImage({ book, page, preload }: { book: string; page: number; preload?: boolean }) {
  const { src, alt, width, height, staves } = useContext(Here)!.books.find((b) => b.id === book)!.pages![page];
  return (
    <button type="button" aria-label={`Open full screen: ${alt}`} {...useOpen({ book, page })}>
      <span className="marked">
        <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 960px) 100vw, 600px" preload={preload} />
        <Highlight staves={staves} />
      </span>
    </button>
  );
}
