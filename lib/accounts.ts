import { showPolicies } from "./legal";

/** Whether this copy of the site has Clerk's keys. They are set on the host or in .env.local, never in this public repository. */
export const hasKeys = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);

/**
 * Whether people can sign in. Accounts collect personal details, so like the lesson form they wait for the privacy page.
 * Without them the whole site still works, and nothing from Clerk loads.
 */
export const accountsOpen = hasKeys && showPolicies;
