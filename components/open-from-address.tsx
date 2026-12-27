"use client";

import { useEffect } from "react";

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
