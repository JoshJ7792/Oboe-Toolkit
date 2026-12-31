"use client";

import { useLayoutEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { setPlace, type Corner } from "./player-place";

const SLACK = 6; // pixels a press may wander and still count as a click

/** Lets the element with `box` as its ref be dragged by its handle. When let go, it settles in the nearest corner. */
export function useDragToCorner(corner: Corner) {
  const box = useRef<HTMLElement>(null);
  const press = useRef<{ id: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const from = useRef<DOMRect | null>(null);

  // Slides from where it was to its corner. Only styles change, because moving the element would restart the recording.
  const settle = () => {
    const element = box.current;
    const before = from.current;
    from.current = null;
    if (!element || !before) return;
    element.style.translate = "";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const after = element.getBoundingClientRect();
    element.animate(
      [{ translate: `${before.x - after.x}px ${before.y - after.y}px` }, { translate: "0px 0px" }],
      { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
  };
  useLayoutEffect(settle, [corner]);

  const moveTo = (next: Corner) => {
    from.current = box.current!.getBoundingClientRect();
    if (next === corner) settle();
    else setPlace({ corner: next });
  };

  const end = (e: PointerEvent) => {
    if (press.current?.id !== e.pointerId) return;
    press.current = null;
    if (!dragged.current) return;
    if (e.type === "pointercancel") return moveTo(corner);
    const { x, y, width, height } = box.current!.getBoundingClientRect();
    const side = x + width / 2 < innerWidth / 2 ? "left" : "right";
    moveTo(`${y + height / 2 < innerHeight / 2 ? "top" : "bottom"}-${side}`);
  };

  const handle = {
    onPointerDown: (e: PointerEvent) => {
      dragged.current = false;
      if (e.button !== 0 || !e.isPrimary) return;
      press.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      // A quick flick can leave the handle before its first move. A link or button would lose its click, so those wait.
      if (!(e.target as Element).closest("a, button")) e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent) => {
      const start = press.current;
      if (start?.id !== e.pointerId) return;
      const [dx, dy] = [e.clientX - start.x, e.clientY - start.y];
      if (!dragged.current) {
        if (Math.hypot(dx, dy) < SLACK) return;
        dragged.current = true;
        e.currentTarget.setPointerCapture(e.pointerId); // or the recording would swallow the pointer
      }
      box.current!.style.translate = `${dx}px ${dy}px`;
    },
    onPointerUp: end,
    onPointerCancel: end,
    // Letting go over a link or button shouldn't press it.
    onClickCapture: (e: MouseEvent) => {
      if (!dragged.current) return;
      dragged.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
  return { box, handle, moveTo };
}
