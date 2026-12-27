import { calendarFile, eventsFrom, isDue } from "@/lib/calendar";
import { auditions } from "@/lib/data";

// The feed people subscribe to. Audition days stay out, so it holds only things to send in.
export function GET() {
  return new Response(calendarFile(eventsFrom(auditions).filter(isDue)), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
}
