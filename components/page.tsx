import { ViewTransition, type ReactNode } from "react";

/** Fades a page in as the one before it fades out. Every page starts with this. */
export function Page({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page-in" exit="page-out" default="none"><div>{children}</div></ViewTransition>;
}
