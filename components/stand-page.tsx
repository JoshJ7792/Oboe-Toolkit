"use client";

import { useEffect, useRef, useState } from "react";
import { drawnPage, drawPage } from "@/lib/pdf";

type Props = { url: string; page: number; label: string; ratio: number; width: number };

// A few fixed widths, so that a page isn't drawn again for every small change of size.
const WIDTHS = [1000, 1600, 2200];

/** One page of a PDF, drawn at about the size it is shown. */
export function PdfPage({ url, page, label, ratio, width }: Props) {
  const wanted = width * Math.min(2, typeof devicePixelRatio === "number" ? devicePixelRatio : 1);
  const drawAt = WIDTHS.find((w) => w >= wanted * 0.95) ?? WIDTHS.at(-1)!;
  const [image, setImage] = useState(() => drawnPage(url, page, drawAt));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let left = false;
    drawPage(url, page, drawAt).then((address) => !left && setImage(address), () => !left && setFailed(true));
    return () => { left = true; };
  }, [url, page, drawAt]);
  if (failed) return <p className="stand-note" style={{ aspectRatio: 1 / ratio }}>This page could not be opened.</p>;
  // eslint-disable-next-line @next/next/no-img-element -- drawn in this browser
  return image ? <img src={image} alt={label} draggable={false} style={{ aspectRatio: 1 / ratio }} /> : <div className="stand-wait" style={{ aspectRatio: 1 / ratio }} />;
}

/** The same page in a long scroll. It is drawn only near the screen, since a score can have 200 of them. */
export function PdfPageNearby(props: Props) {
  const place = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "100% 0px" });
    watcher.observe(place.current!);
    return () => watcher.disconnect();
  }, []);
  return <div ref={place} style={{ aspectRatio: 1 / props.ratio }}>{near && <PdfPage {...props} />}</div>;
}
