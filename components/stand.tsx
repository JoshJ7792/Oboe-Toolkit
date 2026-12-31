"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { playerFor } from "@/lib/listen";
import { useNowPlaying } from "@/lib/now-playing";
import { closeStand, standLeft, type Book, type OnStand } from "@/lib/music-stand";
import { closePdfs, openPdf, type PdfInfo } from "@/lib/pdf";
import { usePlace } from "@/lib/player-place";
import { placeOf, type Line } from "@/lib/follow";
import { around, GAP, layOut, MARGIN, type Box } from "@/lib/stand-layout";
import { ExternalLink } from "./external-link";
import { useTimings } from "@/lib/own-timings";
import { FollowBar, FollowTimings, useFollowing, type Timings } from "./follow-bar";
import { Highlight, HighlightButton } from "./highlight";
import { PlayButton } from "./play-button";
import { Rights } from "./rights";
import { PdfPage, PdfPageNearby } from "./stand-page";
import "./stand.css";

type Way = "pages" | "scroll";
const KEY = "music-stand";

function savedWay(): Way {
  try {
    return localStorage.getItem(KEY) === "scroll" ? "scroll" : "pages";
  } catch {
    return "pages";
  }
}


/**
 * Sheet music as if it stood on a music stand: full screen, with pages that turn.
 * A swipe, a tap on either side, the arrow keys or a Bluetooth page-turn pedal (which sends those keys) turns them.
 * The rest of the page is out of reach meanwhile, except the player, which must stay uncovered.
 */
export default function Stand({ stand }: { stand: OnStand }) {
  const [bookIndex, setBookIndex] = useState(stand.book);
  // The first scan in view, for each book. Pages are laid out again when the screen turns, scans stay the same.
  const [places, setPlaces] = useState<Record<string, number>>({ [stand.books[stand.book].id]: stand.page });
  const [way, setWay] = useState<Way>(savedWay);
  const [bars, setBars] = useState(true);
  const [listening, setListening] = useState(false);
  const reader = useRef<HTMLDivElement>(null);
  const book = stand.books[bookIndex];
  const at = places[book.id] ?? 0;
  const setAt = useCallback((scan: number) => setPlaces((p) => (p[book.id] === scan ? p : { ...p, [book.id]: scan })), [book.id]);

  const pathname = usePathname();
  useEffect(() => {
    if (pathname !== stand.path) standLeft();
  }, [pathname, stand.path]);

  useEffect(() => {
    const back = (e: PopStateEvent) => {
      if (!e.state?.stand) standLeft();
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  useKeepAwake();

  // Only the reader and the player can be reached while it is open.
  useLayoutEffect(() => {
    const own = reader.current!;
    const others = [...document.body.children].filter((x) => x !== own && !x.matches(".dock, script, style, next-route-announcer, nextjs-portal") && !x.hasAttribute("inert"));
    others.forEach((x) => x.setAttribute("inert", ""));
    own.focus({ preventScroll: true });
    return () => {
      others.forEach((x) => x.removeAttribute("inert"));
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (stand.opener instanceof HTMLElement) stand.opener.focus({ preventScroll: true });
      closePdfs();
    };
  }, [stand.opener]);

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        if (listening) setListening(false);
        else closeStand();
        return;
      }
      if (e.key === "Tab") setBars(true);
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [listening]);

  const choose = (next: Way) => {
    setWay(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // It still changes, but won't be remembered.
    }
  };

  // Otherwise a pedal that sends Space or Enter would press the button that was tapped last.
  const letGo = (e: MouseEvent) => {
    if (e.detail > 0 && (e.target as Element).closest("button")) reader.current?.focus({ preventScroll: true });
  };

  const music = useBook(book);
  const timings = useTimings(stand.piece, stand.timings);
  const shared = { book, at, setAt, bars, timings, toggleBars: () => (listening ? setListening(false) : setBars(!bars)) };
  const tracks = (stand.tracks ?? []).filter((t) => playerFor(t.recording));
  // The score of a whole symphony can hold several excerpts, each with recordings of its own.
  const several = new Set(tracks.map((t) => t.detail)).size > 1;
  return (
    <FollowTimings timings={stand.timings} piece={stand.piece}>
      <div ref={reader} className="stand" role="dialog" aria-label={`Sheet music: ${stand.title}`} tabIndex={-1} onClick={letGo}>
        {bars && (
          <div className="stand-top">
            <button type="button" onClick={closeStand}>Close</button>
            <p className="stand-title">{stand.title}</p>
            <div className="stand-tools">
              {tracks.length > 0 && <button type="button" aria-expanded={listening} onClick={() => setListening(!listening)}>Listen</button>}
              {book.player && <HighlightButton player={book.player} short />}
              <button type="button" onClick={() => choose(way === "pages" ? "scroll" : "pages")}>{way === "pages" ? "Scroll instead" : "Turn pages"}</button>
              <FullScreen />
            </div>
            {stand.books.length > 1 && (
              <div className="stand-books" role="group" aria-label="Part or score">
                {stand.books.map((b, i) => <button key={b.id} type="button" aria-pressed={b === book} onClick={() => setBookIndex(i)}>{b.title}</button>)}
              </div>
            )}
            {listening && (
              // Picking a recording puts the list away, so that it isn't left over the music.
              <ul className="stand-listen" onClick={(e) => (e.target as Element).closest("button") && setListening(false)}>
                {tracks.map((track, i) => (
                  <li key={i}><div>{several && track.detail && <span>{track.detail.split(", ")[0]}: </span>}{track.recording.performers}{track.recording.year && <span>, {track.recording.year}</span>}{track.recording.passage && <span>, {track.recording.passage}</span>}</div><PlayButton track={track} /></li>
                ))}
              </ul>
            )}
          </div>
        )}
        {music.failed ? (
          <div className="stand-space"><p className="stand-note">This score could not be opened here. <ExternalLink href={book.pdf}>Open the PDF</ExternalLink></p></div>
        ) : !music.scans ? (
          <div className="stand-space"><p className="stand-note" role="status">Opening the score</p></div>
        ) : way === "scroll" ? (
          <ScrollView key={book.id} scans={music.scans} {...shared} />
        ) : (
          <PageView key={book.id} scans={music.scans} {...shared} />
        )}
      </div>
    </FollowTimings>
  );
}

/** One scan or PDF page. `ratio` is its height divided by its width. */
type Scan = { ratio: number; lines?: Line[]; show: (width: number, scrolling?: boolean) => ReactNode };

function useBook(book: Book): { scans?: Scan[]; failed?: boolean } {
  const { pdf, pages, title } = book;
  const [opened, setOpened] = useState<{ pdf: string; info?: PdfInfo }>();
  useEffect(() => {
    if (!pdf) return;
    let left = false;
    openPdf(pdf).then((info) => !left && setOpened({ pdf, info }), () => !left && setOpened({ pdf }));
    return () => { left = true; };
  }, [pdf]);
  return useMemo(() => {
    if (pages) {
      return { scans: pages.map((p) => ({
        ratio: p.height / p.width,
        lines: p.lines,
        show: (_, scrolling) => (
          <div className="marked">
            {/* eslint-disable-next-line @next/next/no-img-element -- the untouched scans, loaded only when opened */}
            <img src={p.src} alt={p.alt} width={p.width} height={p.height} draggable={false} loading={scrolling ? "lazy" : undefined} />
            <Highlight staves={p.staves} />
            <FollowBar lines={p.lines} />
          </div>
        ),
      })) };
    }
    if (!pdf || opened?.pdf !== pdf) return {};
    if (!opened.info) return { failed: true };
    const { count, ratio } = opened.info;
    return { scans: Array.from({ length: count }, (_, i) => ({
      ratio,
      show: (width, scrolling) => {
        const page = { url: pdf, page: i + 1, label: `${title}, page ${i + 1} of ${count}`, ratio, width };
        return scrolling ? <PdfPageNearby {...page} /> : <PdfPage {...page} />;
      },
    })) };
  }, [pages, pdf, opened, title]);
}

type ViewProps = {
  book: Book;
  scans: Scan[];
  at: number;
  setAt: (scan: number) => void;
  bars: boolean;
  toggleBars: () => void;
  timings?: Timings;
};

/** The size of the space for music, and where the player covers it. */
function useSpace() {
  const space = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number; player?: Box }>();
  const playing = !!useNowPlaying();
  const { corner, small } = usePlace();
  useLayoutEffect(() => {
    const own = space.current!;
    const dock = playing ? document.querySelector<HTMLElement>(".dock") : null;
    const root = document.documentElement.style;
    const measure = () => {
      const { left, top, bottom, width, height } = own.getBoundingClientRect();
      // Keeps the player off the bars, so that their buttons stay in reach.
      root.setProperty("--stand-top", `${top}px`);
      root.setProperty("--stand-bottom", `${innerHeight - bottom}px`);
      root.setProperty("--player-height", `${dock?.offsetHeight ?? 0}px`);
      // Its offset ignores the movement while it slides to another corner.
      const next = { width, height, player: dock ? { x: dock.offsetLeft - left, y: dock.offsetTop - top, width: dock.offsetWidth, height: dock.offsetHeight } : undefined };
      setSize((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(own);
    if (dock) watcher.observe(dock);
    return () => watcher.disconnect();
  }, [playing, corner, small]);
  return { space, size };
}

/** Calls back when the recording is about to reach another line of music, so that the page can turn or scroll in time. */
function useFollowedLine(scans: Scan[], timings: Timings | undefined, reached: (scan: number, line: Line, before?: number, lineBefore?: Line) => void) {
  const last = useRef<{ scan: number; line: Line }>(undefined);
  useFollowing(scans.some((s) => s.lines) ? timings : undefined, (_, ahead) => {
    if (ahead === undefined) return;
    const scan = scans.findIndex((s) => placeOf(s.lines, ahead));
    const line = placeOf(scans[scan]?.lines, ahead)?.line;
    const before = last.current;
    if (!line || (before?.scan === scan && before.line === line)) return;
    last.current = { scan, line };
    reached(scan, line, before?.scan, before?.line);
  });
}

/** True while the visitor has pinched to zoom in. Fingers then move the page around instead of turning it. */
function useZoomed() {
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const look = () => setZoomed(view.scale > 1.02);
    look();
    view.addEventListener("resize", look);
    return () => view.removeEventListener("resize", look);
  }, []);
  return zoomed;
}

const NEXT = ["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"];
const BACK = ["ArrowLeft", "ArrowUp", "PageUp"];

/** The keys that page-turn pedals send: arrows, Page Up and Down, Space or Enter, depending on the pedal's setting. */
function useTurnKeys(turn: (by: 1 | -1) => void) {
  const press = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const on = e.target as Element;
    // A button takes Space and Enter, and the slider takes the arrows.
    if (on.closest("input") || ((e.key === " " || e.key === "Enter") && on.closest("a, button"))) return;
    const by = NEXT.includes(e.key) ? (e.key === " " && e.shiftKey ? -1 : 1) : BACK.includes(e.key) ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    turn(by);
  });
  useEffect(() => {
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);
}

const EDGE = 12;

function PageView({ book, scans, at, setAt, bars, toggleBars, timings }: ViewProps) {
  const { space, size } = useSpace();
  const zoomed = useZoomed();
  const leaves = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; time: number; by?: number }>(undefined);
  const dragged = useRef(false);
  const [far, setFar] = useState(false);

  const layout = useMemo(() => {
    if (!size) return;
    const whole = { x: EDGE, y: EDGE, width: Math.max(80, size.width - 2 * EDGE), height: Math.max(80, size.height - 2 * EDGE) };
    return layOut(scans.map((s) => s.ratio), around(whole, size.player), !!book.pdf);
  }, [size, scans, book.pdf]);

  const pages = layout?.pages ?? [], up = layout?.up ?? 1;
  const last = Math.max(0, Math.ceil(pages.length / up) - 1);
  const pageAt = pages.findIndex((p) => p.includes(Math.min(at, scans.length - 1)));
  const view = Math.max(0, Math.floor(pageAt / up));
  const go = (to: number) => {
    const next = Math.min(last, Math.max(0, to));
    if (next === view) return;
    setFar(Math.abs(next - view) > 1); // the pages in between aren't there to turn
    setAt(pages[next * up][0]);
  };
  useTurnKeys((by) => go(view + by));
  useFollowedLine(scans, timings, (scan, _, before) => {
    const shown = pages.slice(view * up, view * up + up).flat();
    // Someone who has turned to another page wants to stay there.
    if (!shown.includes(scan) && (before === undefined || shown.includes(before))) go(Math.floor(pages.findIndex((p) => p.includes(scan)) / up));
  });

  const down = (e: PointerEvent) => {
    dragged.current = false;
    drag.current = e.isPrimary && e.button === 0 && !zoomed ? { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp } : undefined;
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id || !leaves.current || !layout) return;
    const x = e.clientX - d.x;
    if (d.by === undefined) {
      if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(e.clientY - d.y)) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragged.current = true;
    }
    d.by = Math.max(-0.95, Math.min(0.95, -x / (layout.paper.width * (up === 2 ? 1.6 : 1))));
    // The first and last pages give a little, then hold.
    if (view + d.by < 0 || view + d.by > last) d.by *= 0.06;
    leaves.current.style.transition = "none";
    leaves.current.style.setProperty("--at", String(view + d.by));
  };
  const release = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = undefined;
    if (d?.by === undefined || !leaves.current) return;
    const speed = Math.abs(e.clientX - d.x) / Math.max(1, e.timeStamp - d.time);
    const to = e.type === "pointerup" && (Math.abs(d.by) > 0.3 || (speed > 0.4 && Math.abs(d.by) > 0.03)) ? view + Math.sign(d.by) : view;
    leaves.current.style.transition = "";
    leaves.current.style.setProperty("--at", String(Math.min(last, Math.max(0, to))));
    go(to);
  };
  const tap = (e: MouseEvent) => {
    if (dragged.current || zoomed) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const across = (e.clientX - left) / width;
    if (across < 0.3) go(view - 1);
    else if (across > 0.7) go(view + 1);
    else toggleBars();
  };

  const from = view * up + 1, to = Math.min(pages.length, from + up - 1);
  return (
    <>
      <div ref={space} className={`stand-space${zoomed ? " zoomed" : ""}`} onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onClick={tap}>
        {layout && (
          <div
            // A new layout starts fresh, instead of turning to where the same music is now.
            key={`${up} ${pages.length}`}
            ref={leaves}
            className={`stand-leaves${far ? " far" : ""}`}
            style={{
              "--at": view, width: layout.paper.width * up, height: layout.paper.height,
              left: layout.area.x + (layout.area.width - layout.paper.width * up) / 2, top: layout.area.y + (layout.area.height - layout.paper.height) / 2,
            } as CSSProperties}
          >
            {pages.map((page, i) => {
              const own = Math.floor(i / up), left = up === 2 && i % 2 === 0;
              if (Math.abs(own - view) > 2) return null;
              return (
                <div
                  key={i}
                  className={`leaf ${left ? "left" : "right"}${book.pdf ? " whole" : ""}`}
                  aria-hidden={own !== view}
                  style={{
                    "--own": own, zIndex: left ? own : last - own, width: layout.paper.width,
                    ...(!book.pdf && { padding: layout.paper.width * MARGIN, gap: layout.paper.width * GAP }),
                  } as CSSProperties}
                >
                  {page.map((n) => <div key={n} className="scan">{scans[n].show(layout.paper.width)}</div>)}
                </div>
              );
            })}
          </div>
        )}
      </div>
      {bars && (
        <Bottom
          book={book} back={view > 0 ? () => go(view - 1) : undefined} next={view < last ? () => go(view + 1) : undefined}
          turns={scans.length > 1} hidden={pages.length < 2}
          where={`${to > from ? `Pages ${from} and ${to}` : `Page ${from}`} of ${pages.length}`}
          slider={{ value: view, last, go, text: `Page ${from}` }}
        />
      )}
    </>
  );
}

function ScrollView({ book, scans, at, setAt, bars, toggleBars, timings }: ViewProps) {
  const { space, size } = useSpace();
  const start = useRef(at);
  const list = () => [...space.current!.querySelectorAll<HTMLElement>(".scan")];
  const jump = (scan: number) => space.current!.scrollTo({ top: list()[scan].offsetTop - 12, behavior: "instant" });
  useLayoutEffect(() => {
    jump(Math.min(start.current, scans.length - 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it opens
  }, []);
  useTurnKeys((by) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    space.current!.scrollBy({ top: by * space.current!.clientHeight * 0.85, behavior: calm ? "instant" : "smooth" });
  });
  const slide = (by: { top?: number; left: number }) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    space.current!.scrollBy({ ...by, behavior: calm ? "instant" : "smooth" });
  };
  /** How far from the left edge of the screen a place on a page is. */
  const across = (scan: number, x: number) => {
    const box = list()[scan].querySelector(".marked")!.getBoundingClientRect();
    return box.left + (box.width * x) / 1000 - space.current!.getBoundingClientRect().left;
  };
  useFollowedLine(scans, timings, (scan, line, before, lineBefore) => {
    const own = space.current!, view = own.getBoundingClientRect();
    const place = (n: number, l: Line) => {
      const box = list()[n].querySelector(".marked")!.getBoundingClientRect();
      return { top: box.top + (box.height * l.top) / 1000 - view.top, bottom: box.top + (box.height * l.bottom) / 1000 - view.top };
    };
    const inView = ({ top, bottom }: { top: number; bottom: number }) => bottom > 0 && top < view.height;
    // Someone who has scrolled away wants to stay there.
    if (before !== undefined && lineBefore && !inView(place(before, lineBefore))) return;
    const { top, bottom } = place(scan, line);
    slide({ top: top - Math.max(24, (view.height - (bottom - top)) / 3), left: across(scan, line.bars[0][0]) - view.width * 0.15 });
  });
  // On a phone a line is wider than the screen, so the music also moves sideways, a stretch at a time.
  const reached = useRef(false);
  useFollowing(size && scans.some((s) => s.lines) ? timings : undefined, (bar) => {
    const own = space.current!;
    if (bar === undefined || own.scrollWidth <= own.clientWidth) return;
    const scan = scans.findIndex((s) => placeOf(s.lines, bar));
    if (scan < 0) return;
    const x = across(scan, placeOf(scans[scan].lines, bar)!.x) / own.clientWidth;
    const edge = x > 0.75 && x < 1;
    if (edge && !reached.current) slide({ left: (x - 0.25) * own.clientWidth });
    reached.current = edge;
  });
  const look = () => {
    const middle = space.current!.scrollTop + space.current!.clientHeight / 2;
    setAt(Math.max(0, list().findLastIndex((s) => s.offsetTop <= middle)));
  };
  return (
    <>
      <div
        ref={space} className="stand-space scrolling" onScroll={look} onClick={toggleBars}
        style={size?.player && { paddingBottom: size.player.height + 32 }}
      >
        {scans.map((s, i) => <div key={i} className="scan">{s.show(Math.min(size?.width ?? 1000, 1400), true)}</div>)}
      </div>
      {bars && (
        <Bottom
          book={book} back={at > 0 ? () => jump(at - 1) : undefined} next={at < scans.length - 1 ? () => jump(at + 1) : undefined}
          turns={scans.length > 1}
          where={`Page ${at + 1} of ${scans.length}`}
          slider={{ value: at, last: scans.length - 1, go: jump, text: `Page ${at + 1}` }}
        />
      )}
    </>
  );
}

type BottomProps = {
  book: Book;
  back?: () => void;
  next?: () => void;
  /** Whether this music can have pages to turn at all, and whether it has none on this screen. */
  turns: boolean;
  hidden?: boolean;
  where: string;
  slider: { value: number; last: number; go: (to: number) => void; text: string };
};

/**
 * The space for music is what the bars leave, and the layout depends on that space. So this bar has to be as high for
 * one layout as for another. If it weren't, a new layout would change the space, and the two could go back and forth forever.
 */
function Bottom({ book, back, next, turns, hidden, where, slider }: BottomProps) {
  return (
    <div className="stand-bottom">
      {turns && (
        <div className="stand-turn" style={hidden ? { visibility: "hidden" } : undefined}>
          {/* aria-disabled keeps the focus on a button that has reached the end. */}
          <button type="button" aria-disabled={!back} onClick={back}>Back</button>
          <span role="status">{where}</span>
          <input
            type="range" aria-label="Page" aria-valuetext={slider.text} min={0} max={slider.last} value={slider.value}
            style={slider.last > 3 ? undefined : { visibility: "hidden" }} onChange={(e) => slider.go(Number(e.target.value))}
          />
          <button type="button" aria-disabled={!next} onClick={next}>Next</button>
        </div>
      )}
      <p>{book.source && `${book.source}. `}<Rights text={book.rights} />{" "}<ExternalLink href={book.url}>Where it came from</ExternalLink></p>
    </div>
  );
}

function FullScreen() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const look = () => setOn(!!document.fullscreenElement);
    look();
    document.addEventListener("fullscreenchange", look);
    return () => document.removeEventListener("fullscreenchange", look);
  }, []);
  // iPhones don't have it.
  if (!document.fullscreenEnabled) return null;
  // The whole page goes full screen, so that the player stays in view.
  const change = () => (on ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  return <button type="button" onClick={change}>{on ? "Leave full screen" : "Hide browser"}</button>;
}

/** Nobody can touch the screen with an oboe in their hands, so it shouldn't go dark. */
function useKeepAwake() {
  useEffect(() => {
    let left = false;
    let lock: WakeLockSentinel | undefined;
    const ask = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock?.request("screen").then((given) => {
        if (left) given.release();
        else lock = given;
      }).catch(() => {});
    };
    ask();
    // The browser lets go of it whenever the tab is hidden.
    document.addEventListener("visibilitychange", ask);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", ask);
      lock?.release().catch(() => {});
    };
  }, []);
}
