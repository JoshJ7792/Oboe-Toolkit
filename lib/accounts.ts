import { policiesReady } from "./legal";
import { showDrafts } from "./teachers";

/** Whether this copy of the site has Clerk's keys. They are set on the host or in .env.local, never in this public repository. */
export const hasKeys = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

/**
 * Whether people can sign in. Accounts collect personal details, so like the lesson form they wait for the privacy page.
 * The public site also needs Clerk's live keys: with test keys it would offer test accounts and a pretend checkout.
 * Without them the whole site still works, and nothing from Clerk loads.
 */
export const accountsOpen = hasKeys && (showDrafts || (policiesReady && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!.startsWith("pk_live_")));
