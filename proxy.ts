import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { hasKeys } from "@/lib/accounts";

/** Lets server code ask who is signed in. It protects nothing by itself: each page or action has to check. */
export default hasKeys ? clerkMiddleware() : () => NextResponse.next();

export const config = {
  // Every page, but not Next.js’s own files, PDF.js, images, scores or the calendar feed.
  matcher: ["/((?!_next|pdfjs/|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|ics|pdf|glb|bin)).*)"],
};
