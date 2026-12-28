"use client";

import { useEffect } from "react";

// The browser goes back to the top of the entry in the address. A long list is easier to work through from where it was left.
const leftAt = new Map<string, number>();
if (typeof window !== "undefined") {
  window.addEventListener("click", () => leftAt.set(window.location.href, window.scrollY), true);
  window.addEventListener("popstate", () => {
    const top = leftAt.get(window.location.href);
    if (window.location.hash && top !== undefined) requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
  });
}

/** Opens and scrolls to the entry named after the # in the address. */
export function OpenFromAddress() {
  useEffect(() => {
    const open = () => {
      // Every id is plain letters, digits and hyphens, so the address never needs decoding.
      const id = window.location.hash.slice(1);
      const entry = id && document.getElementById(id);
      if (!(entry instanceof HTMLDetailsElement)) return;
      entry.open = true;
      entry.scrollIntoView({ block: "start" });
      entry.querySelector("summary")?.focus({ preventScroll: true });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
