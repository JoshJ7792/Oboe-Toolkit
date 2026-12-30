"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePrep } from "@/components/prep-provider";

/** Moves between the festivals, their teachers and a member's own list. */
export function FestivalViews() {
  const pathname = usePathname();
  const { who, prep } = usePrep();
  const count = prep.festivals.length;
  const views = [
    ["/festivals", "Festivals"],
    ["/festivals/teachers", "Find a teacher"],
    ...(who === "off" ? [] : [["/festivals/plan", count ? `My list (${count})` : "My list"]]),
  ];
  return (
    <nav className="festival-views" aria-label="Festivals">
      {views.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}
    </nav>
  );
}
