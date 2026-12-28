// What the lesson form asks for, and the email it becomes. No imports, so the tests can load it on its own.

export const LEVELS = ["Just starting", "A few years in", "Preparing for college auditions", "College or conservatory", "Professional", "Playing for fun"];
export const TOPICS = ["Orchestral excerpts", "Solo repertoire", "Audition preparation", "Tone and intonation", "Technique", "Reeds"];

export const inPerson = (area: string) => `In person, ${area}`;

/** The ways to meet that one teacher offers. */
export const waysToMeet = ({ online, areas = [] }: { online?: boolean; areas?: string[] }) => {
  const ways = [...(online ? ["Online"] : []), ...areas.map(inPerson)];
  return ways.length > 1 ? [...ways, "Not sure yet"] : ways;
};

export type LessonRequest = {
  who: "adult" | "guardian";
  name: string;
  email: string;
  level: string;
  topics: string[];
  goal: string;
  format: string;
  times: string;
  zone: string;
};

export type RequestState = {
  status: "idle" | "invalid" | "preview" | "sent" | "limited" | "failed";
  errors?: Partial<Record<keyof LessonRequest, string>>;
  /** Where the teacher will reply. */
  replyTo?: string;
  /** The email itself, shown only for a draft teacher, when nothing is sent. */
  email?: { subject: string; text: string };
};

export const LONGEST = { name: 100, email: 254, goal: 2000, times: 500, zone: 60 };

/** Reads the form. Never trusts the browser's own checks, since anyone can post to the address directly. */
export function readRequest(form: FormData, ways: string[]): { request: LessonRequest; errors: NonNullable<RequestState["errors"]> } {
  const text = (key: string) => String(form.get(key) ?? "").replace(/\r\n?/g, "\n").trim();
  const line = (key: string) => text(key).replace(/\s+/g, " ");
  const request: LessonRequest = {
    who: text("who") as LessonRequest["who"],
    name: line("name"),
    email: line("email"),
    level: line("level"),
    topics: TOPICS.filter((t) => form.getAll("topics").includes(t)),
    goal: text("goal"),
    format: line("format"),
    times: text("times"),
    zone: line("zone"),
  };
  const errors: NonNullable<RequestState["errors"]> = {};
  if (!["adult", "guardian"].includes(request.who)) errors.who = "Choose who the lessons are for.";
  if (!request.name) errors.name = "Enter your name.";
  if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(request.email)) errors.email = "Enter an email address, such as name@example.com.";
  if (!LEVELS.includes(request.level)) errors.level = "Choose a level.";
  if (!request.goal) errors.goal = "Say what you would like to work on.";
  if (!ways.includes(request.format)) errors.format = "Choose how you would like to meet.";
  if (!request.times) errors.times = "Say when you are usually free.";
  for (const [key, most] of Object.entries(LONGEST) as [keyof typeof LONGEST, number][]) {
    if (request[key].length > most) errors[key] = `Keep this under ${most} characters.`;
  }
  return { request, errors };
}

export function writeEmail(r: LessonRequest) {
  const guardian = r.who === "guardian";
  return {
    subject: `Lesson request from ${r.name}`,
    text: [
      `${r.name} asked for a lesson through your page on the Oboe toolkit.`,
      guardian
        ? "The student is under 18. This is their parent or guardian, so please keep them on every message."
        : "The lessons are for the person writing, who says they are 18 or older.",
      [
        `Level: ${r.level}`,
        r.topics.length ? `Interested in: ${r.topics.join(", ")}` : "",
        `Meeting: ${r.format}`,
        r.zone ? `Time zone: ${r.zone}` : "",
      ].filter(Boolean).join("\n"),
      `What they want to work on:\n${r.goal}`,
      `When they are free:\n${r.times}`,
      `Reply to this email to answer them at ${r.email}.`,
    ].join("\n\n"),
  };
}
