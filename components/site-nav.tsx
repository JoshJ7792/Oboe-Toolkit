"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountButton } from "./account-button";
import { Logo } from "./logo";

const SECTIONS = [
  ["/excerpts", "Excerpts"],
  ["/repertoire", "Repertoire"],
  ["/scores", "Scores"],
  ["/auditions", "Auditions"],
  ["/calendar", "Calendar"],
  ["/repair", "The Oboe"],
];

/** On phones these sit beside the site's name, because the row below holds five. */
const MOVED: Record<string, string> = { "/scores": "nav-scores", "/lessons": "nav-lessons" };

/** `lessons` is false until there is a teacher to show, and `accounts` until people can sign in. */
export function SiteNav({ lessons, accounts }: { lessons: boolean; accounts: boolean }) {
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
      <Link className="brand" href="/"><Logo /></Link>
      <nav aria-label="Main">
        {(lessons ? [...SECTIONS, ["/lessons", "Lessons"]] : SECTIONS).map(([href, label]) => (
          <Link key={href} href={href} className={MOVED[href]} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      {accounts && <AccountButton />}
    </header>
  );
}
