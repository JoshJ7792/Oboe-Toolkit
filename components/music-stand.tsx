"use client";

import dynamic from "next/dynamic";
import { useStand } from "@/lib/music-stand";

const load = () => import("./stand");
const Stand = dynamic(() => load());

/** Fetches the reader's code ahead of the click. */
export const prepareStand = () => void load().catch(() => {});

/** The full-screen reader. It sits in the layout, beside the player. */
export function MusicStand() {
  const stand = useStand();
  return stand && <Stand stand={stand} />;
}
