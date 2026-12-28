import { ClerkProvider } from "@clerk/nextjs";
import type { ReactNode } from "react";
import { accountsOpen } from "@/lib/accounts";

/** The site's own colours and type, for the forms Clerk draws. */
const appearance = {
  variables: {
    colorPrimary: "var(--ink)", colorPrimaryForeground: "var(--bg)", colorBackground: "var(--bg)", colorForeground: "var(--ink)",
    colorMutedForeground: "var(--soft)", colorNeutral: "var(--ink)", colorInput: "var(--bg)", colorInputForeground: "var(--ink)",
    fontFamily: "var(--font-figtree), system-ui, sans-serif", borderRadius: "4px",
  },
  // Clerk works out a badge's background from the colors above, and with light-dark() colors it comes out the same as its text.
  elements: { badge: { background: "var(--tint)", color: "var(--ink)" } },
};

/** Clerk would otherwise use the name its own dashboard has for the site. */
const localization = { signIn: { start: { title: "Welcome back", subtitle: "Sign in to your Oboe toolkit account" } } };

/** Makes sign-in available to the pages inside. Without Clerk's keys it does nothing. */
export function Accounts({ children }: { children: ReactNode }) {
  if (!accountsOpen) return children;
  return (
    <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" appearance={appearance} localization={localization}>
      {children}
    </ClerkProvider>
  );
}
