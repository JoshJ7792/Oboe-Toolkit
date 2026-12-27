"use client";

import { ExternalLink } from "@/components/external-link";

/** Shown only in the browser, because the feed's address depends on where the site is hosted. */
export function Subscribe() {
  const feed = new URL("/deadlines.ics", window.location.origin).href;
  const webcal = feed.replace(/^https?:/, "webcal:");
  return (
    <div className="feed">
      <h3>Subscribe to every deadline</h3>
      <p>New and changed dates reach your calendar on their own.</p>
      <div className="links">
        <a href={webcal}>Apple Calendar or Outlook</a>
        <ExternalLink href={`https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`}>Google Calendar</ExternalLink>
      </div>
      <p className="soft">Or paste this address into your calendar app: <code>{feed}</code></p>
    </div>
  );
}
