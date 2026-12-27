"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECTIONS = [
  ["/excerpts", "Excerpts"],
  ["/repertoire", "Repertoire"],
  ["/auditions", "Auditions"],
  ["/calendar", "Calendar"],
  ["/repair", "Repair"],
];

export function SiteNav() {
  const pathname = usePathname();
  return (
    <header className="top">
      <Link className="brand" href="/">Oboe toolkit</Link>
      <nav aria-label="Main">
        {SECTIONS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
