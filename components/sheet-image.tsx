"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { useNowPlaying } from "@/lib/now-playing";

/** A sheet music image that opens larger. Images live in public/sheet/. */
export function SheetImage({ src, alt, width = 1900, height = 2400, preload }: { src: string; alt: string; width?: number; height?: number; preload?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const playing = !!useNowPlaying();
  const [besidePlayer, setBesidePlayer] = useState(false);
  const open = () => {
    // A modal dialog would cover the player and stop its buttons working.
    setBesidePlayer(playing);
    if (playing) dialog.current?.show();
    else dialog.current?.showModal();
  };
  // Next.js keeps recent pages in memory, so close the dialog when this one is left.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);
  return (
    <>
      <button type="button" aria-label={`Enlarge: ${alt}`} onClick={open}>
        <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 960px) 100vw, 600px" preload={preload} />
      </button>
      <dialog
        ref={dialog}
        className={besidePlayer ? "beside-player" : undefined}
        aria-label="Sheet music, enlarged"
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
        {/* eslint-disable-next-line @next/next/no-img-element -- the untouched scan, loaded only when opened */}
        <div className="scroll"><img src={src} alt={alt} width={width} height={height} loading="lazy" /></div>
      </dialog>
    </>
  );
}
