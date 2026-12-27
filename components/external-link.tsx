import type { ReactNode } from "react";

/** A link to another site. Shows nothing when there is no web address. */
export function ExternalLink({ href, label, children }: { href?: string; label?: string; children: ReactNode }) {
  if (!href || !/^https?:\/\//i.test(href)) return null;
  return <a href={href} target="_blank" rel="noopener" aria-label={label}>{children}</a>;
}
