"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECTIONS = [
  ["/excerpts", "Excerpts"],
  ["/repertoire", "Repertoire"],
  ["/auditions", "Auditions"],
  ["/calendar", "Calendar"],
  ["/repair", "The Oboe"],
];

/** `lessons` is false until there is a teacher to show. */
export function SiteNav({ lessons }: { lessons: boolean }) {
  const pathname = usePathname();
  return (
    <header className="top">
      {/* Next.js doesn't see plain # links, which would break the Back button, so this moves focus itself. */}
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <Link className="brand" href="/">Oboe toolkit</Link>
      <nav aria-label="Main">
        {(lessons ? [...SECTIONS, ["/lessons", "Lessons"]] : SECTIONS).map(([href, label]) => (
          <Link key={href} href={href} className={href === "/lessons" ? "nav-lessons" : undefined} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
