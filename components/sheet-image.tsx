"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNowPlaying } from "@/lib/now-playing";

type Sheet = { src: string; alt: string; width?: number; height?: number };

/** One page of sheet music. It opens larger, with the rest of its edition above and below it. Images live in public/sheet/. */
export function SheetImage({ pages, index, preload, sizes = "(max-width: 960px) 100vw, 600px" }: { pages: Sheet[]; index: number; preload?: boolean; sizes?: string }) {
  const { src, alt, width = 1900, height = 2400 } = pages[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const playing = !!useNowPlaying();
  const [besidePlayer, setBesidePlayer] = useState(false);
  const [opened, setOpened] = useState(false);
  const open = () => {
    // The large pages have to be in place before one can be scrolled to.
    flushSync(() => {
      setOpened(true);
      // A modal dialog would cover the player and stop its buttons working.
      setBesidePlayer(playing);
    });
    if (playing) dialog.current?.show();
    else dialog.current?.showModal();
    if (index) dialog.current?.querySelectorAll("img")[index].scrollIntoView({ block: "start", inline: "start", behavior: "instant" });
  };
  // Next.js keeps recent pages in memory, so close the dialog when this one is left.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);
  return (
    <>
      <button type="button" aria-label={`Enlarge: ${alt}`} onClick={open}>
        <Image src={src} alt={alt} width={width} height={height} sizes={sizes} preload={preload} />
      </button>
      <dialog
        ref={dialog}
        className={besidePlayer ? "beside-player" : undefined}
        aria-label="Sheet music, enlarged"
        onClose={() => setOpened(false)}
        onKeyDown={(e) => {
          if (besidePlayer && e.key === "Escape") dialog.current?.close();
        }}
        onBlur={(e) => {
          // The page behind is out of sight, so the keyboard should only reach this page and the player.
          const next = e.relatedTarget;
          if (besidePlayer && next && !next.closest("dialog[open], .dock")) e.currentTarget.querySelector("button")?.focus();
        }}
      >
        <button type="button" className="close-sheet" onClick={() => dialog.current?.close()}>Close</button>
        <div className="scroll">
          {opened && pages.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element -- the untouched scans, loaded only when opened
            <img key={p.src} src={p.src} alt={p.alt} width={p.width ?? 1900} height={p.height ?? 2400} loading="lazy" />
          ))}
        </div>
      </dialog>
    </>
  );
}
