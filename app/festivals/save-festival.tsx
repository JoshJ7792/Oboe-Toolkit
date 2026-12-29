"use client";

import { toggleFestival, useMyFestivals } from "@/lib/my-festivals";

export function SaveFestival({ id, name }: { id: string; name: string }) {
  const saved = useMyFestivals().includes(id);
  return (
    <button type="button" aria-pressed={saved} onClick={() => toggleFestival(id)}>
      {saved ? "On my list" : "Add to my list"}<span className="hidden">: {name}</span>
    </button>
  );
}
