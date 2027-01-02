"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountButton } from "./account-button";
import { Logo } from "./logo";

type Page = { href: string; label: string };
type Section = { label: string; pages: Page[] };

const MUSIC: Section = {
  label: "Music",
  pages: [
    { href: "/excerpts", label: "Excerpts" },
    { href: "/repertoire", label: "Solo repertoire" },
    { href: "/scores", label: "Scores and parts" },
  ],
};
const AUDITIONS: Section = {
  label: "Auditions",
  pages: [
    { href: "/auditions", label: "Lists" },
    { href: "/calendar", label: "Deadlines" },
    { href: "/auditions/mock", label: "Mock audition" },
    { href: "/festivals", label: "Festivals" },
  ],
};
const PREP: Page = { href: "/auditions/prep", label: "Prep plan" };
const OBOE: Section = { label: "The Oboe", pages: [{ href: "/fingerings", label: "The Oboe" }] };
const LESSONS: Section = { label: "Lessons", pages: [{ href: "/lessons", label: "Lessons" }] };

const isIn = (pathname: string, { href }: Page) => pathname === href || pathname.startsWith(`${href}/`);

/**
 * A few sections at the top, and the pages of the one you're in just below.
 * `lessons` is false until there is a teacher to show, and `accounts` until people can sign in.
 */
export function SiteNav({ lessons, accounts }: { lessons: boolean; accounts: boolean }) {
  const pathname = usePathname();
  const auditions = accounts ? { ...AUDITIONS, pages: [...AUDITIONS.pages, PREP] } : AUDITIONS;
  const sections = [MUSIC, auditions, OBOE, ...(lessons ? [LESSONS] : [])];
  const section = sections.find((s) => s.pages.some((p) => isIn(pathname, p)));
  // The mock audition's address starts with that of the lists, so the longest match is the page you're on.
  const page = section?.pages.filter((p) => isIn(pathname, p)).sort((a, b) => b.href.length - a.href.length)[0];
  return (
    <>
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
          {sections.map((s) => (
            <Link key={s.label} href={s.pages[0].href} aria-current={s === section ? (pathname === s.pages[0].href ? "page" : "true") : undefined}>
              {s.label}
            </Link>
          ))}
        </nav>
        {accounts && <AccountButton />}
      </header>
      {section && section.pages.length > 1 && (
        <nav className="section-pages band" aria-label={section.label}>
          {section.pages.map((p) => (
            <Link key={p.href} href={p.href} aria-current={p === page ? (pathname === p.href ? "page" : "true") : undefined}>{p.label}</Link>
          ))}
        </nav>
      )}
    </>
  );
}
