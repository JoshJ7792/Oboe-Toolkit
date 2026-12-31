import type { Excerpt, ExcerptSummary } from "./types";

/** Lower case without accents, for searching. */
export const plain = (s: unknown) =>
  String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const capitalize = (s = "") => (s ? s[0].toUpperCase() + s.slice(1) : "");

/** Keeps "E-flat" on one line, using a character nobody sees. */
export const together = (title: string) => title.replace(/-(?=flat|sharp)/g, "-\u2060");

export const unique = <T>(items: T[]) => [...new Set(items)];

export function lastName(name = "") {
  const s = name.replace(/\(.*?\)|, arr.*/g, "").trim();
  return s.endsWith("Vaughan Williams") ? "Vaughan Williams" : (s.split(" ").pop() ?? "");
}

/** "Johannes Brahms" as "Brahms, Johannes", for alphabetical lists. */
export function indexName(name: string) {
  const [, main, extra = ""] = /^(.*?)(?:,? ?\(?((?:arr\.|attributed)[^)]*)\)?)?$/.exec(name)!;
  const last = lastName(main);
  const first = main.slice(0, -last.length).trim();
  return `${last}${first && `, ${first}`}${extra && ` (${extra})`}`;
}

export const byLastName = (a: string, b: string) => lastName(a).localeCompare(lastName(b), "en");

/** True when every word typed appears somewhere in the given fields. */
export function matches(query: string, fields: unknown[]) {
  const text = plain(fields.flat(2).filter(Boolean).join(" "));
  // People also write "K314", "Op.77" and "opus 77" for "K. 314" and "Op. 77".
  const joined = text.replace(/\b([a-z]{1,3})\.? (?=\d)/g, "$1");
  return plain(query).trim().replace(/\bopus\b/g, "op").split(/\s+/)
    .every((word) => text.includes(word) || joined.includes(word.replace(/^([a-z]{1,3})\.(?=\d)/, "$1")));
}

/** How many letters to add, drop, change or swap to get from one word to the other. */
function slips(a: string, b: string) {
  const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    rows.push([i]);
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      let least = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) least = Math.min(least, rows[i - 2][j - 2] + 1);
      rows[i].push(least);
    }
  }
  return rows[a.length][b.length];
}

/** The name someone probably meant by a misspelled one, if any is close: "Mozrt" is Mozart, "Tchaikovski" is Tchaikovsky. */
export function closest(query: string, names: string[]) {
  const word = plain(query).trim();
  const allowed = word.length < 4 ? 0 : word.length < 7 ? 1 : 2;
  const near = names.map((name) => ({ name, off: slips(word, plain(name)) })).sort((a, b) => a.off - b.off)[0];
  return near && near.off <= allowed ? near.name : undefined;
}

// Dates are written the same way on the server and in the browser, so pages don't change as they load.
export function longDate(day: string) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
}

export function monthName(month: string) {
  return new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function clock(time: string) {
  return new Date(`2000-01-01T${time}:00Z`).toLocaleTimeString("en-US", { timeStyle: "short", timeZone: "UTC" });
}

/** Where an excerpt comes in its work: movement, nickname and bars, without saying the same thing twice. */
export const placeOf = (e: Pick<Excerpt, "movement" | "name" | "location">) =>
  [e.movement, e.name, e.location]
    .filter((part, i, all) => part && !all.slice(i + 1).some((later) => later?.startsWith(part)))
    .join(", ");

export const LISTS_SURVEYED = 16;

const FREQUENCY = { core: "Core", common: "Common", occasional: "Occasional" };
const RANK = { core: 0, common: 1, occasional: 2 };
const rank = (e: { frequency?: Excerpt["frequency"] }) => (e.frequency ? RANK[e.frequency] : 3);

export function howOften(e: Pick<Excerpt, "listCount" | "frequency">) {
  if (e.listCount) return `On ${e.listCount} of ${LISTS_SURVEYED} lists`;
  return e.frequency ? FREQUENCY[e.frequency] : "";
}

export const byImportance = (a: ExcerptSummary, b: ExcerptSummary) =>
  rank(a) - rank(b) || (b.listCount ?? 0) - (a.listCount ?? 0) || byLastName(a.composer, b.composer);

export const CATEGORIES: Record<string, string> = {
  concerto: "Concertos",
  sonata: "Sonatas",
  solo: "Solo oboe",
  "with piano": "With piano",
  chamber: "Chamber music",
  "english horn": "English horn",
};

/** The eras of the repertoire list, in order of time. */
export const PERIODS = ["baroque", "classical", "romantic", "20th century", "contemporary"];

export const firstName = (name: string) => name.split(" ")[0];
