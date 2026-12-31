"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ExternalLink } from "@/components/external-link";
import {
  calendarFile, eventName, eventsFrom, eventWhen, eventWhenHere, googleCalendarLink, isDue, isOpen, isOver, localDay,
  type CalendarEvent,
} from "@/lib/calendar";
import { capitalize, monthName, unique } from "@/lib/format";
import { scrollToElement } from "@/lib/scroll";
import { useNow } from "@/lib/use-now";
import type { Audition } from "@/lib/types";
import { MonthGrid } from "./month-grid";
import { Subscribe } from "./subscribe";

type Show = "due" | "live" | "all";

function saveCalendarFile(events: CalendarEvent[], name: string) {
  const url = URL.createObjectURL(new Blob([calendarFile(events)], { type: "text/calendar" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  // An iPad asks before it downloads, and the file has to be there until the visitor answers.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function DeadlineCalendar({ auditions }: { auditions: Audition[] }) {
  const now = useNow();
  // Everything here depends on today's date, which only the visitor's browser knows.
  return now ? <Calendar auditions={auditions} now={now} /> : <p className="soft calendar-wait">Loading dates…</p>;
}

function Calendar({ auditions, now }: { auditions: Audition[]; now: Date }) {
  const [show, setShow] = useState<Show>("due");
  const [kind, setKind] = useState("");
  const [chosenMonth, setChosenMonth] = useState<string>();
  const list = useRef<HTMLDivElement>(null);

  const today = localDay(now);
  const all = eventsFrom(auditions);
  const coming = all.filter((e) => !isOver(e, now));
  const wanted = (e: CalendarEvent) =>
    (!kind || e.audition.kind === kind) && (show === "all" || isDue(e) === (show === "due"));
  const next = coming.filter(wanted);
  const months = unique(next.map((e) => e.day.slice(0, 7)));
  // Months start open until a few dates show, so the end of a month doesn't leave the list nearly empty.
  const opensAtFirst = (m: string) => m <= today.slice(0, 7) || next.filter((e) => e.day.slice(0, 7) < m).length < 4;
  const firstDeadline = coming.find(isDue);
  const month = chosenMonth ?? (firstDeadline?.day ?? today).slice(0, 7);

  const goToDay = (day: string) => {
    const row = list.current?.querySelector(`[data-day="${day}"]`);
    const monthOfRow = row?.closest("details");
    if (monthOfRow) monthOfRow.open = true;
    scrollToElement(row);
    row?.querySelector("a")?.focus({ preventScroll: true });
  };

  return (
    <>
      <div className="tools">
        <div className="field">
          <label>
            Dates
            <select value={show} onChange={(e) => setShow(e.target.value as Show)}>
              <option value="due">Deadlines</option>
              <option value="live">Audition days</option>
              <option value="all">Everything</option>
            </select>
          </label>
        </div>
        <div className="field">
          <label>
            From
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="">All kinds</option>
              {unique(coming.map((e) => e.audition.kind)).sort().map((k) => (
                <option key={k} value={k}>{capitalize(k)}s only</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="cal">
        <div className="cal-left">
          <MonthGrid month={month} today={today} events={all.filter(wanted)} onMonth={setChosenMonth} onMore={goToDay} />
          {show === "all" && <p className="key"><span className="due">Deadline</span><span className="live">Audition day</span></p>}
          {next.length > 0 && (
            <div className="all-dates">
              <button type="button" onClick={() => saveCalendarFile(next, "oboe-dates.ics")}>Save these dates to my calendar</button>
              <p className="soft">
                Saves a file for Apple Calendar, Outlook or Google Calendar. It includes reminders a week and a day
                before, which some calendars ignore.
              </p>
            </div>
          )}
          <Subscribe />
        </div>
        <div ref={list}>
          <h2>Coming up</h2>
          <div>
            {!next.length && <p className="empty">No dates coming up for this choice.</p>}
            {months.map((m) => {
              const dates = next.filter((e) => e.day.startsWith(m));
              return (
                <details key={m} open={opensAtFirst(m)}>
                  <summary><h3>{monthName(m)}</h3><div className="side">{countOf(dates.length, show)}</div></summary>
                  <ul className="rows">{dates.map((e) => <DateRow key={e.uid} event={e} now={now} />)}</ul>
                </details>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

function countOf(n: number, show: Show) {
  const noun = { due: "deadline", live: "audition day", all: "date" }[show];
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

function howSoon(e: CalendarEvent, now: Date) {
  // A stated time can fall on another day where the visitor is.
  const day = e.at ? localDay(e.at) : e.day;
  const days = Math.round((Date.parse(day) - Date.parse(localDay(now))) / (24 * 60 * 60 * 1000));
  if (days < 0) return "under way";
  if (days === 0) return "today";
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

function DateRow({ event: e, now }: { event: CalendarEvent; now: Date }) {
  const a = e.audition;
  const here = eventWhenHere(e);
  return (
    <li className="row" data-day={e.day}>
      <div>
        <h3><Link href={`/auditions#p-${a.id}`}>{a.organization}</Link></h3>
        <div className="soft">{a.position}</div>
        <div>{eventName(e)}: <b>{eventWhen(e)}</b>, {howSoon(e, now)}</div>
        {here && <div>That’s {here} where you are.</div>}
        {!isDue(e) && a.deadline && !isOpen(a, now) && <div className="soft">Applications have closed.</div>}
      </div>
      <div className="side add">
        <ExternalLink href={a.datesUrl || a.pageUrl}>Check the date</ExternalLink>
        <ExternalLink href={googleCalendarLink(e)} label={`Add ${a.organization} to Google Calendar`}>Google Calendar</ExternalLink>
        <button
          type="button"
          className="text"
          aria-label={`Save ${a.organization} as a calendar file`}
          onClick={() => saveCalendarFile([e], `${e.uid}.ics`)}
        >
          Calendar file
        </button>
      </div>
    </li>
  );
}
