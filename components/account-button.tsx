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
      {isSignedIn ? <UserButton /> : (
        <Link href={`/sign-in${back}`} aria-label="Sign in" title="Sign in">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></svg>
        </Link>
      )}
    </div>
  );
}
