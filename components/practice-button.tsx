"use client";

import { togglePractice, usePracticeList } from "@/lib/practice-list";

export function PracticeButton({ id, of }: { id: string; /** Names the excerpt for screen readers when several buttons are near each other. */ of?: string }) {
  const saved = usePracticeList().includes(id);
  return (
    <button type="button" aria-pressed={saved} onClick={() => togglePractice(id)}>
      {saved ? "On your practice list" : "Add to practice list"}{of && <span className="hidden">: {of}</span>}
    </button>
  );
}
