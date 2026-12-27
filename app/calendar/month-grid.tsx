import Link from "next/link";
import { eventName, isDue, type CalendarEvent } from "@/lib/calendar";
import { longDate, monthName } from "@/lib/format";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Props = {
  month: string;
  today: string;
  events: CalendarEvent[];
  onMonth: (month: string) => void;
  onMore: (day: string) => void;
};

export function MonthGrid({ month, today, events, onMonth, onMore }: Props) {
  const [year, number] = month.split("-").map(Number);
  const before = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const weeks = Array.from({ length: Math.ceil((before + days) / 7) }, (_, w) =>
    WEEKDAYS.map((_, d) => w * 7 + d - before + 1),
  );
  const move = (by: number) => onMonth(new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7));

  return (
    <>
      <div className="month">
        <button type="button" aria-label="Previous month" onClick={() => move(-1)}>‹</button>
        <h2 aria-live="polite">{monthName(month)}</h2>
        <button type="button" aria-label="Next month" onClick={() => move(1)}>›</button>
      </div>
      <table>
        <thead><tr>{WEEKDAYS.map((d) => <th key={d} scope="col" abbr={d}>{d.slice(0, 3)}</th>)}</tr></thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((d) =>
                d < 1 || d > days
                  ? <td key={d} />
                  : <Day key={d} day={`${month}-${String(d).padStart(2, "0")}`} today={today} events={events} onMore={onMore} />,
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Day({ day, today, events, onMore }: { day: string } & Pick<Props, "today" | "events" | "onMore">) {
  const on = events.filter((e) => e.day <= day && day <= e.end);
  const shown = on.length > 3 ? on.slice(0, 2) : on;
  const hidden = on.length - shown.length;
  const className = [day === today && "today", on.length > 0 && "has", day < today && "past"].filter(Boolean).join(" ");
  return (
    <td className={className || undefined}>
      <span className="d">{Number(day.slice(8))}</span>
      {shown.map((e) => (
        <Link
          key={e.uid}
          className={isDue(e) ? "due" : "live"}
          href={`/auditions#p-${e.audition.id}`}
          aria-label={[`${eventName(e)}: ${e.audition.organization}`, e.audition.position].filter(Boolean).join(", ")}
        >
          <span>{e.audition.organization}</span>
        </Link>
      ))}
      {hidden > 0 && (
        <button type="button" className="moreday" aria-label={`${hidden} more on ${longDate(day)}`} onClick={() => onMore(day)}>
          +{hidden}<span> more</span>
        </button>
      )}
    </td>
  );
}
