// Turns audition records into dated events and calendar files. Used by the pages and by /deadlines.ics.
import { clock, longDate } from "./format.ts";
import type { Audition, AuditionDate } from "./types";

type Dated = Omit<Audition, "repertoire">;

export type CalendarEvent = {
  uid: string;
  audition: Dated;
  type: AuditionDate["type"];
  day: string;
  end: string;
  label?: string;
  time?: string;
  zone?: string;
  /** The exact moment, known only when the organization states a time zone. */
  at: Date | null;
};

const isDay = (d?: string): d is string => /^\d{4}-\d\d-\d\d$/.test(d ?? "");

function instant(day: string, time?: string, zone?: string) {
  if (!zone || !/^\d\d:\d\d$/.test(time ?? "")) return null;
  const wanted = Date.parse(`${day}T${time}:00Z`);
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
  });
  const shownAt = (t: number) => {
    const p = Object.fromEntries(format.formatToParts(t).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  };
  // The second pass corrects for a clock change between the first guess and the answer.
  let t = wanted;
  for (let i = 0; i < 2; i++) t += wanted - shownAt(t);
  return new Date(t);
}

export function eventsFrom(auditions: Dated[]): CalendarEvent[] {
  return auditions
    .flatMap((a) => {
      const event = (uid: string, d: AuditionDate): CalendarEvent => ({
        uid: `${a.id}-${uid}`,
        audition: a,
        type: d.type,
        day: d.date,
        end: isDay(d.endDate) && d.endDate > d.date ? d.endDate : d.date,
        label: d.label,
        time: d.time,
        zone: d.zone,
        at: instant(d.date, d.time, d.zone),
      });
      return [
        ...(isDay(a.deadline)
          ? [event("deadline", { type: "deadline", date: a.deadline, time: a.deadlineTime, zone: a.deadlineZone })]
          : []),
        ...(isDay(a.date) ? [event("audition", { type: "audition", date: a.date, endDate: a.endDate })] : []),
        ...(a.moreDates ?? []).filter((d) => isDay(d.date)).map((d) => event(`${d.type}-${d.date}`, d)),
      ];
    })
    .sort((a, b) => a.day.localeCompare(b.day) || a.audition.organization.localeCompare(b.audition.organization, "en"));
}

/** Something to send in, as opposed to a day to turn up. */
export const isDue = (e: CalendarEvent) => e.type !== "audition";

/** The visitor's own calendar day, as 2027-01-31. */
export const localDay = (d: Date) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");

export const isOver = (e: CalendarEvent, now: Date) => (e.at ? e.at < now : e.end < localDay(now));

export const isOpen = (a: Dated, now: Date) =>
  eventsFrom([a]).some((e) => e.uid === `${a.id}-deadline` && !isOver(e, now));

export const eventName = (e: CalendarEvent) =>
  e.label || { deadline: "Application deadline", recording: "Recording due", audition: "Audition" }[e.type];

const zoneName = (zone: string) => zone.split("/").pop()!.replace(/_/g, " ");

export function eventWhen(e: CalendarEvent) {
  const range = longDate(e.day) + (e.end > e.day ? ` to ${longDate(e.end)}` : "");
  const time = e.time ? `, ${clock(e.time)}${e.zone ? ` ${zoneName(e.zone)} time` : ""}` : "";
  return range + time;
}

/** The visitor's own time, given only where it reads differently. */
export function eventWhenHere(e: CalendarEvent) {
  if (!e.at || !e.time) return "";
  const time = e.at.toLocaleTimeString("en-US", { timeStyle: "short" });
  return time === clock(e.time) ? "" : `${time} on ${e.at.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`;
}

const title = (e: CalendarEvent) =>
  `${eventName(e)}: ${e.audition.organization}${e.audition.position ? `, ${e.audition.position}` : ""}`;

const details = (e: CalendarEvent) =>
  [
    e.time && `Due by ${e.time}${e.zone ? ` (${e.zone})` : ""}`,
    e.audition.notes,
    e.audition.datesUrl || e.audition.pageUrl,
    "Confirm the date with the organization.",
  ].filter(Boolean).join("\n");

const compact = (day: string) => day.replace(/-/g, "");
const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, "");
const HALF_HOUR = 30 * 60 * 1000;
const ONE_DAY = 24 * 60 * 60 * 1000;

// A deadline with a stated time zone fills the half hour before it. Anything else lasts all day,
// and all-day events end on the following date.
function span(e: CalendarEvent) {
  if (e.at) return [stamp(e.at.getTime() - HALF_HOUR), stamp(e.at.getTime())];
  const after = new Date(Date.parse(`${e.end}T00:00Z`) + ONE_DAY).toISOString().slice(0, 10);
  return [compact(e.day), compact(after)];
}

const escapeText = (s: string) => s.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

// Calendar files limit each line to 75 bytes.
function foldLine(line: string) {
  const encoder = new TextEncoder();
  const out: string[] = [];
  let current = "";
  let size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > 73) {
      out.push(current);
      current = " ";
      size = 1;
    }
    current += character;
    size += bytes;
  }
  return [...out, current].join("\r\n");
}

export function calendarFile(events: CalendarEvent[]) {
  const lines = events.flatMap((e) => {
    const [from, to] = span(e);
    const kind = e.at ? "" : ";VALUE=DATE";
    const { checked, place } = e.audition;
    return [
      "BEGIN:VEVENT",
      // Keep the old name here: with a new one, subscribed calendars would show every deadline twice.
      `UID:${e.uid}@oboe-toolkit`,
      `DTSTAMP:${compact(isDay(checked) ? checked : e.day)}T000000Z`,
      `DTSTART${kind}:${from}`,
      `DTEND${kind}:${to}`,
      `SUMMARY:${escapeText(title(e))}`,
      `DESCRIPTION:${escapeText(details(e))}`,
      ...(place ? [`LOCATION:${escapeText(place)}`] : []),
      "TRANSP:TRANSPARENT",
      ...[7, 1].flatMap((days) => [
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escapeText(title(e))}`, `TRIGGER:-P${days}D`, "END:VALARM",
      ]),
      "END:VEVENT",
    ];
  });
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BeyondOboe//Deadlines//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Oboe deadlines",
    ...lines,
    "END:VCALENDAR",
  ].map(foldLine).join("\r\n") + "\r\n";
}

export const googleCalendarLink = (e: CalendarEvent) =>
  "https://calendar.google.com/calendar/render?" +
  new URLSearchParams({
    action: "TEMPLATE", text: title(e), dates: span(e).join("/"), details: details(e), location: e.audition.place ?? "",
  });
