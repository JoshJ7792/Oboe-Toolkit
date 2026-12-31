import festivalData from "@/data/festivals.json";
import peopleData from "@/data/festival-teachers.json";
import { auditions } from "./data";
import { lastName } from "./format";
import type { Audition, Festival, FestivalPerson, FestivalTeacher, FestivalView } from "./types";

// scripts/check-data.mjs checks these files before every build.
const festivals = festivalData as unknown as Festival[];
const people = peopleData as FestivalTeacher[];

/** A festival's year is the end of its id, as in "aspen-2027". */
const yearOf = (f: Festival) => Number(f.id.slice(-4));

const datesOnly = ({ id, organization, kind, year, position, date, endDate, deadline, deadlineTime, deadlineZone, moreDates }: Audition) => ({
  id, organization, kind, year, position, date, endDate, deadline, deadlineTime, deadlineZone, moreDates,
});

export const festivalViews: FestivalView[] = festivals
  .map(({ teachers = [], auditionIds = [], dates, ...f }) => {
    const records = auditions.filter((a) => auditionIds.includes(a.id));
    const own: Audition[] = dates ? [{ id: f.id, organization: f.name, kind: "festival", year: yearOf(f as Festival), moreDates: dates }] : [];
    return {
      ...f,
      year: yearOf(f as Festival),
      teachers: teachers.map((t) => ({ ...people.find((p) => p.id === t.id)!, ...t })),
      dated: [...records, ...own].map(datesOnly),
      auditions: records.map((a) => ({
        id: a.id,
        label: records.length > 1 ? a.position : undefined,
        notes: a.notes,
        repertoire: (a.repertoire ?? []).map((r) => [r.composer, r.work, r.detail].filter(Boolean).join(", ")),
        packetUrl: a.packetUrl,
        pageUrl: a.pageUrl,
      })),
    };
  })
  // Soonest first. Those without a start date come last.
  .sort((a, b) => (a.start ?? "9").localeCompare(b.start ?? "9") || a.name.localeCompare(b.name, "en"));

const EASIEST = { open: 0, application: 1, audition: 2 };

export const festivalPeople: FestivalPerson[] = people
  .map((p) => ({
    ...p,
    festivals: festivalViews
      .flatMap(({ id, name, place, entry, cost, start, end, datesNote, under18, teachers }) => {
        const here = teachers.find((t) => t.id === p.id);
        return here ? [{ id, name, place, entry, cost, start, end, datesNote, under18, season: here.season, note: here.note }] : [];
      })
      .sort((a, b) => EASIEST[a.entry] - EASIEST[b.entry]),
  }))
  .filter((p) => p.festivals.length)
  .sort((a, b) => lastName(a.name).localeCompare(lastName(b.name), "en") || a.name.localeCompare(b.name, "en"));
