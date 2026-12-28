"use client";

import type { ReactNode } from "react";
import { scrollToElement } from "@/lib/scroll";

/** Goes down to the form. A plain # link would break the Back button (see lib/scroll.ts). */
export function AskButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      className="ask-button"
      onClick={() => {
        const section = document.getElementById("ask");
        scrollToElement(section);
        section?.focus({ preventScroll: true });
      }}
    >
      {children}
    </button>
  );
}
