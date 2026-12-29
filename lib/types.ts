// The content fields are described in data/SCHEMA.md.
export type Source = { title: string; url: string };

/** Whether someone heard the solo start there, a source says so, or it was worked out. */
export type StartStatus = "confirmed" | "published" | "estimated";

export type Recording = {
  performers: string;
  oboist?: string;
  year?: number;
  url?: string;
  start?: string;
  note?: string;
  spotifyUrl?: string;
  /** Seconds to where the solo starts. Missing means nobody has found it yet. */
  youtubeStart?: number;
  youtubeStartStatus?: StartStatus;
  /** Where the time came from. For the confirming tool only, so data.ts leaves it out of the pages. */
  youtubeStartFrom?: string;
  spotifyStart?: number;
  spotifyStartStatus?: StartStatus;
  spotifyStartFrom?: string;
  spotifyUnconfirmed?: boolean;
  /** True when the piece or players could not be checked. */
  unconfirmed?: boolean;
};

export type Music = {
  kind: "part" | "score" | "reduction";
  label: string;
  url?: string;
  fileUrl?: string;
  /** The file's number on IMSLP. */
  imslp?: string;
  image?: string;
  /** True once the edition is identified and its rights are confirmed. */
  imageCleared?: boolean;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  source?: string;
  rights?: string;
  /** For a solo piece: the movement on this page, such as "II". */
  movement?: string;
};

/** One PDF in the score library. */
export type Score = {
  /** The file's number on IMSLP. */
  imslp: string;
  file: string;
  kind: "part" | "score";
  label: string;
  /** The excerpts or pieces it holds, all from one work. */
  for: string[];
  edition: string;
  /** The address of the Creative Commons license, for modern editions. */
  license?: string;
  /** Its page on IMSLP. */
  url: string;
  pages: number;
  bytes: number;
};

/** A score with the address of its PDF, when this site has somewhere to keep the files. */
export type ScoreFile = Score & { pdf?: string };

/** A work and every file of it. */
export type ScoreWork = {
  id: string;
  composer: string;
  title: string;
  /** "excerpt", or the category of a solo piece. */
  type: string;
  links: { href: string; label: string }[];
  files: ScoreFile[];
};

export type Pitfall = { point: string; who?: string; sourceTitle?: string; url?: string; time?: string };

export type Excerpt = {
  id: string;
  composer: string;
  work: string;
  instrument: string;
  movement?: string;
  year?: number;
  name?: string;
  part?: string;
  location?: string;
  tempo?: string;
  key?: string;
  meter?: string;
  frequency?: "core" | "common" | "occasional";
  listCount?: number;
  skills?: string[];
  context?: string;
  focus?: string[];
  music?: Music[];
  recordings?: Recording[];
  pitfalls?: Pitfall[];
  sources?: Source[];
  unverified?: string[];
};

/** The part of an excerpt that lists and search need. */
export type ExcerptSummary = Pick<
  Excerpt,
  "id" | "composer" | "work" | "movement" | "name" | "location" | "instrument" | "part" | "frequency" | "listCount" | "skills"
>;

export type Piece = {
  id: string;
  composer: string;
  title: string;
  category: string;
  period: string;
  dates?: string;
  year?: number;
  yearText?: string;
  forces?: string;
  key?: string;
  movements?: string[];
  minutes?: number;
  level?: string;
  note?: string;
  unverified?: string[];
  scoreUrl?: string;
  scoreSource?: string;
  /** Its part, for the mock audition. */
  music?: Music[];
  recordings?: Recording[];
  sources?: Source[];
};

export type AuditionDate = {
  type: "deadline" | "recording" | "audition";
  date: string;
  endDate?: string;
  label?: string;
  time?: string;
  zone?: string;
};

export type AuditionPiece = {
  work: string;
  type: "solo" | "excerpt";
  composer?: string;
  detail?: string;
  excerptIds?: string[];
  relatedIds?: string[];
  repertoireId?: string;
};

export type Audition = {
  id: string;
  organization: string;
  kind: string;
  year: number;
  position?: string;
  season?: string;
  place?: string;
  date?: string;
  endDate?: string;
  deadline?: string;
  deadlineTime?: string;
  deadlineZone?: string;
  moreDates?: AuditionDate[];
  missingDates?: string[];
  datesUrl?: string;
  pageUrl?: string;
  packetUrl?: string;
  repertoireListUrl?: string;
  repertoire?: AuditionPiece[];
  /** True when the oboe and the English horn are separate auditions, each with its own list. */
  separateLists?: boolean;
  notes?: string;
  checked?: string;
};

/** An audition whose repertoire already points at this site's own pages. */
export type AuditionView = Omit<Audition, "repertoire"> & {
  /** True when its list is long enough for a mock audition. */
  mock: boolean;
  /** This site's excerpts that everyone has to prepare. Others from the same works are left out. */
  excerptIds: string[];
  /** The ones a player can leave out: optional, or from a separate English horn list. */
  extraIds: string[];
  repertoire: { title: string; detail?: string; type: string; links: { href: string; label: string }[] }[];
};

export type Teacher = {
  id: string;
  name: string;
  /** True until the teacher has approved the page. The public site leaves drafts out. */
  draft?: boolean;
  headline?: string;
  /** One sentence on what the lessons offer. */
  summary?: string;
  about?: string[];
  /** How they teach, in their own words. */
  teaching?: string[];
  /** A path in public/, such as "teachers/kyle-cho.jpg". */
  photo?: string;
  photoAlt?: string;
  background?: string[];
  /** Which of LEVELS in lib/lesson-request.ts they teach. */
  levels?: string[];
  /** Whether students can buy reeds from them. Leave out until they have said. */
  sellsReeds?: boolean;
  helpsWith?: string[];
  /** Teaches online. */
  online?: boolean;
  /** Where they teach in person, by area only: "Maryland", never an address. */
  areas?: string[];
  /** More on where in the area, still without an address: "In person near Juilliard". */
  areaNote?: string;
  availability?: string;
  price?: string;
  firstLesson?: string;
  clipUrl?: string;
  clipTitle?: string;
};
