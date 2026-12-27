"use client";

import { togglePractice, usePracticeList } from "@/lib/practice-list";

export function PracticeButton({ id }: { id: string }) {
  const saved = usePracticeList().includes(id);
  return (
    <button type="button" aria-pressed={saved} onClick={() => togglePractice(id)}>
      {saved ? "On your practice list" : "Add to practice list"}
    </button>
  );
}
