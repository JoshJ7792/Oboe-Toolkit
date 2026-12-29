// Sets out someone's saved festivals as one document. The page, the copy for Google Docs and the Word file all come from this.
import { eventName, eventsFrom, eventWhen, isOver } from "./calendar.ts";
import { dueDates, ENTRY, seasonNote, whenOf } from "./festival-text.ts";
import { longDate } from "./format.ts";
import type { FestivalView } from "./types";

export type Block =
  | { kind: "title" | "heading" | "text"; text: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  /** A label with one or more lines beside it. */
  | { kind: "facts"; rows: [label: string, lines: string[]][] }
  | { kind: "links"; links: [label: string, href: string][] };

export const PLAN_TITLE = "My festivals";

const teacherLine = (f: FestivalView, t: FestivalView["teachers"][number]) => {
  const details = [t.note, seasonNote(t.season, f.year)].filter(Boolean).join(", ");
  return [t.name, t.role && `, ${t.role}`, details && ` (${details})`].filter(Boolean).join("");
};

function applyBy(f: FestivalView, now: Date) {
  const { left, closed } = dueDates(f, now);
  if (closed) return "Applications closed";
  return left.length ? eventWhen(left[0]) : f.apply ?? "Not posted yet";
}

function details(f: FestivalView, now: Date): Block[] {
  const { closed } = dueDates(f, now);
  const dates = eventsFrom(f.dated).filter((e) => !isOver(e, now)).map((e) => `${eventName(e)}: ${eventWhen(e)}`);
  const lists = f.auditions.map((a) => [a.label ? `Repertoire, ${a.label}` : "Repertoire", a.repertoire] as [string, string[]]);
  const rows: [string, (string | undefined)[]][] = [
    ["Dates", [whenOf(f), f.start && f.datesNote]],
    ["Not posted yet", f.missing ?? []],
    ["Place", [f.place]],
    ["Ages and level", [f.ages]],
    ["How you get in", [ENTRY[f.entry], f.apply]],
    ["Dates to meet", closed ? ["Applications closed", ...dates] : dates],
    ["Cost", [...(f.costs?.map(([name, amount]) => `${name}: ${amount}`) ?? [f.cost]), f.costNote]],
    ["Teachers", [...(f.teachers.length ? f.teachers.map((t) => teacherLine(f, t)) : ["Not listed"]), f.teachersNote]],
    ...lists,
    ["About the audition", f.auditions.map((a) => (a.label && a.notes ? `${a.label}: ${a.notes}` : a.notes))],
    ["More", [f.about]],
    ["My notes", [""]],
  ];
  return [
    { kind: "heading", text: f.name },
    {
      kind: "facts",
      rows: rows
        .map(([label, lines]): [string, string[]] => [label, lines.filter((l): l is string => l !== undefined)])
        .filter(([, lines]) => lines.length),
    },
    {
      kind: "links",
      links: ([
        ["Festival page", f.pageUrl],
        ["Costs", f.costUrl],
        ["Teachers", f.teachersUrl],
        ...f.auditions.map((a) => [a.label ? `Audition packet, ${a.label}` : "Audition packet", a.packetUrl]),
      ] as [string, string | undefined][]).filter((l): l is [string, string] => !!l[1]),
    },
    { kind: "text", text: `Checked ${longDate(f.checked)}. Confirm everything on the festival’s page before you apply or pay.` },
  ];
}

export function festivalPlan(festivals: FestivalView[], now: Date): Block[] {
  return [
    { kind: "title", text: PLAN_TITLE },
    {
      kind: "table",
      head: ["Festival", "Dates", "Apply by", "Cost", "Oboe teachers"],
      rows: festivals.map((f) => [f.name, whenOf(f), applyBy(f, now), f.cost, f.teachers.map((t) => t.name).join(", ") || "Not listed"]),
    },
    ...festivals.flatMap((f) => details(f, now)),
  ];
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const lines = (list: string[]) => list.map(escape).join("<br>");

/** The plan as HTML, which Google Docs keeps as headings, tables and links when it is pasted. */
export function planHtml(blocks: Block[]) {
  const cell = (tag: string, content: string) => `<${tag} style="border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top">${content}</${tag}>`;
  const table = (rows: string[]) => `<table style="border-collapse:collapse">${rows.map((r) => `<tr>${r}</tr>`).join("")}</table>`;
  return blocks
    .map((b) => {
      switch (b.kind) {
        case "title": return `<h1>${escape(b.text)}</h1>`;
        case "heading": return `<h2>${escape(b.text)}</h2>`;
        case "text": return `<p>${escape(b.text)}</p>`;
        case "table": return table([b.head.map((h) => cell("th", escape(h))).join(""), ...b.rows.map((r) => r.map((c) => cell("td", escape(c))).join(""))]);
        case "facts": return table(b.rows.map(([label, list]) => cell("th", escape(label)) + cell("td", lines(list))));
        case "links": return `<p>${b.links.map(([label, href]) => `<a href="${escape(href)}">${escape(label)}</a>`).join(" | ")}</p>`;
      }
    })
    .join("\n");
}

/** The plan without formatting, for apps that take only text. */
export function planText(blocks: Block[]) {
  return blocks
    .map((b) => {
      switch (b.kind) {
        case "title": return b.text;
        case "heading": return `\n${b.text}`;
        case "text": return b.text;
        case "table": return b.rows.map((r) => r.join(" | ")).join("\n");
        case "facts": return b.rows.map(([label, list]) => `${label}: ${list.join("; ")}`).join("\n");
        case "links": return b.links.map(([label, href]) => `${label}: ${href}`).join("\n");
      }
    })
    .join("\n");
}
