/**
 * Who gets the newsletter is kept with each account at Clerk, as the time the person asked for it. No time means no newsletter.
 * It sits in Clerk's "unsafe" metadata, which means only that people can change their own from the browser.
 */
export const asking = (now = new Date()) => ({ newsletter: now.toISOString() });
/** Clerk removes a key that is set to null. */
export const leaving = { newsletter: null };

/** Whether someone asked for it. Anything that isn't a time doesn't count, so a mistake never signs anyone up. */
export const wantsNewsletter = (metadata: Record<string, unknown>) =>
  typeof metadata.newsletter === "string" && !Number.isNaN(Date.parse(metadata.newsletter));
