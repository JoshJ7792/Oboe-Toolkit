"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const PAGES: Record<string, string> = {
  home: "/", excerpts: "/excerpts", repertoire: "/repertoire", packets: "/auditions", calendar: "/calendar", repair: "/fingerings",
};

function newAddress(hash: string) {
  if (hash.startsWith("x-")) return `/excerpts/${hash.slice(2)}`;
  if (hash.startsWith("r-")) return `/repertoire#${hash}`;
  if (hash.startsWith("p-")) return `/auditions#${hash}`;
  return PAGES[hash];
}

/** The first version of the site kept every page behind a # address on the home page. */
export function OldLinks() {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    const address = pathname === "/" && newAddress(window.location.hash.slice(1));
    if (address) router.replace(address);
  }, [pathname, router]);
  return null;
}
