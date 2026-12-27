"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";

/** A sheet music image that opens larger. Images live in public/sheet/. */
export function SheetImage({ src, alt, width = 1900, height = 2400 }: { src: string; alt: string; width?: number; height?: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Next.js keeps recent pages in memory, so close the dialog when this one is left.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);
  return (
    <>
      <button type="button" aria-label={`Enlarge: ${alt}`} onClick={() => dialog.current?.showModal()}>
        <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 960px) 100vw, 600px" />
      </button>
      <dialog ref={dialog} aria-label="Sheet music, enlarged">
        <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        {/* eslint-disable-next-line @next/next/no-img-element -- the untouched scan, loaded only when opened */}
        <div className="scroll"><img src={src} alt={alt} width={width} height={height} loading="lazy" /></div>
      </dialog>
    </>
  );
}
