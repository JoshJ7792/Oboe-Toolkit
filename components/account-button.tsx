"use client";

import { useAuth, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** A link to sign in, or the account menu for someone who has. */
export function AccountButton() {
  const { isSignedIn } = useAuth();
  const pathname = usePathname();
  const back = pathname.startsWith("/sign-") ? "" : `?back=${encodeURIComponent(pathname)}`;
  return (
    <div className="account">
      {isSignedIn ? (
        <UserButton>
          <UserButton.MenuItems>
            <UserButton.Link label="Newsletter" href="/newsletter" labelIcon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1.5 3.5h13v9h-13zM1.5 4l6.5 5 6.5-5" /></svg>} />
          </UserButton.MenuItems>
        </UserButton>
      ) : (
        <Link href={`/sign-in${back}`} aria-label="Sign in" title="Sign in">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></svg>
        </Link>
      )}
    </div>
  );
}
