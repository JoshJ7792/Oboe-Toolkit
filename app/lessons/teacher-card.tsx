import Link from "next/link";
import type { ReactNode } from "react";
import type { Teacher } from "@/lib/types";
import { TeacherPhoto } from "./portrait";

/** One teacher in a list. The whole card is the link. */
export function TeacherCard({ teacher: t, href, children }: { teacher: Teacher; href: string; children?: ReactNode }) {
  return (
    <li>
      <TeacherPhoto teacher={t} sizes="200px" />
      <div>
        <h2><Link href={href}>{t.name}</Link></h2>
        {t.headline && <p>{t.headline}</p>}
        {t.summary && <p>{t.summary}</p>}
        {children}
        {t.price && <p className="soft">{t.price}</p>}
        <span className="more" aria-hidden="true">See profile and ask for a lesson</span>
      </div>
    </li>
  );
}
