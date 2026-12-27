"use client";

import { useLayoutEffect, useRef } from "react";

/** A sheet music image that opens larger. Images live in public/sheet/. */
export function SheetImage({ src, alt, width, height }: { src: string; alt: string; width?: number; height?: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Next.js keeps recent pages in memory, so close the dialog when this one is left.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);
  /* eslint-disable @next/next/no-img-element -- scans must stay sharp when enlarged */
  return (
    <>
      <button type="button" aria-label={`Enlarge: ${alt}`} onClick={() => dialog.current?.showModal()}>
        <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      </button>
      <dialog ref={dialog} aria-label="Sheet music, enlarged">
        <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        <div className="scroll"><img src={src} alt={alt} width={width} height={height} loading="lazy" /></div>
      </dialog>
    </>
  );
}
