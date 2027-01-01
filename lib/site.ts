/**
 * The site's own address, for search engines and link previews. Vercel gives the project's domain while it builds
 * (the shortest custom one, or the vercel.app address while there is none), so a new domain needs only a redeploy.
 */
export const SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "www.beyondoboe.com"}`;
