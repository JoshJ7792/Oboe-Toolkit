import "server-only";
import { policiesReady } from "./legal";

// Addresses and the key live in the host's settings, never in this public repository. README says how to set them.
const addressOf = (teacherId: string) => process.env[`LESSONS_TO_${teacherId.toUpperCase().replaceAll("-", "_")}`];

/** People get to read how their details are used before the form takes any, so the privacy page has to be public. */
export const canEmail = (teacherId: string) =>
  Boolean(policiesReady && process.env.RESEND_API_KEY && process.env.LESSONS_FROM && addressOf(teacherId));

/** Emails a teacher through Resend. Throws if Resend doesn't accept it. */
export async function emailTeacher(teacherId: string, { replyTo, subject, text }: { replyTo: string; subject: string; text: string }) {
  if (!canEmail(teacherId)) throw new Error(`Email isn't set up for ${teacherId}`);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.LESSONS_FROM, to: addressOf(teacherId), reply_to: replyTo, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}`);
}
