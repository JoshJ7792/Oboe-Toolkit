"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMyFestivals } from "@/lib/my-festivals";

/** Moves between the festivals, their teachers and the visitor's own list. */
export function FestivalViews() {
  const pathname = usePathname();
  const count = useMyFestivals().length;
  const views = [
    ["/festivals", "Festivals"],
    ["/festivals/teachers", "Find a teacher"],
    ["/festivals/plan", count ? `My list (${count})` : "My list"],
  ];
  return (
    <nav className="festival-views" aria-label="Festivals">
      {views.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}
    </nav>
  );
}
