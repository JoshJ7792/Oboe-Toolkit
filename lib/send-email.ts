import "server-only";
import { policiesReady } from "./legal";

// Addresses and the key live in the host's settings, never in this public repository. README says how to set them.
const addressOf = (teacherId: string) => process.env[`LESSONS_TO_${teacherId.toUpperCase().replaceAll("-", "_")}`];

/** People get to read how their details are used before the form takes any, so the privacy page has to be public. */
export const canEmail = (teacherId: string) =>
  Boolean(policiesReady && process.env.RESEND_API_KEY && process.env.LESSONS_FROM && addressOf(teacherId));

/**
 * Where test requests go, and only in `npm run dev`: every built site has another NODE_ENV and ignores this setting.
 * While it is set, requests to any teacher go here, never to the teacher.
 */
const testAddress = process.env.NODE_ENV === "development" ? process.env.LESSONS_TEST_TO : undefined;
export const testing = Boolean(testAddress && process.env.RESEND_API_KEY);

type Email = { replyTo: string; subject: string; text: string };

/** Emails a teacher through Resend. Throws if Resend doesn't accept it. */
export async function emailTeacher(teacherId: string, email: Email) {
  if (!canEmail(teacherId)) throw new Error(`Email isn't set up for ${teacherId}`);
  await send(process.env.LESSONS_FROM!, addressOf(teacherId)!, email);
}

/** Sends the same email to the test address instead. Resend's own sender needs no domain, but only reaches the account's owner. */
export async function emailTest(email: Email) {
  if (!testing) throw new Error("Test requests aren't set up");
  await send(process.env.LESSONS_FROM ?? "Oboe toolkit <onboarding@resend.dev>", testAddress!, { ...email, subject: `[Test] ${email.subject}` });
}

async function send(from: string, to: string, { replyTo, subject, text }: Email) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, reply_to: replyTo, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  // Resend's explanation can name an address, so it is only shown while testing.
  if (!response.ok) throw new Error(`Resend answered ${response.status}${testing ? `: ${await response.text()}` : ""}`);
}
