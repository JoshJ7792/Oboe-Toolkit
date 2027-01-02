import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { hasKeys } from "@/lib/accounts";

/** Lets server code ask who is signed in. It protects nothing by itself: each page or action has to check. */
export default hasKeys ? clerkMiddleware() : () => NextResponse.next();

export const config = {
  // Only the addresses whose server code calls `auth()`. Never add a page that search engines should read: with test keys
  // Clerk sends each new visitor to its own site and back to leave a cookie, and Google keeps no cookies, so it goes
  // round in circles and never sees the page. Pages find out who is signed in from the browser instead.
  matcher: ["/auditions/prep/saved"],
};
