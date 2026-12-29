"use server";

import { headers } from "next/headers";
import { readRequest, waysToMeet, writeEmail, type RequestState } from "@/lib/lesson-request";
import { countRequest, visitorOf } from "@/lib/request-limit";
import { emailTeacher, emailTest, testing } from "@/lib/send-email";
import { teachers } from "@/lib/teachers";

export async function requestLesson(teacherId: string, _before: RequestState, form: FormData): Promise<RequestState> {
  const teacher = teachers.find((t) => t.id === teacherId);
  if (!teacher) return { status: "failed" };
  const { request, errors } = readRequest(form, waysToMeet(teacher));
  if (Object.keys(errors).length) return { status: "invalid", errors };
  // People never see this field, so only a program fills it in. It gets the usual answer and nothing is sent.
  if (form.get("website")) return { status: "sent", replyTo: request.email };
  const email = writeEmail(request);
  if (testing) {
    try {
      await emailTest({ replyTo: request.email, ...email });
      return { status: "sent", replyTo: request.email, test: true };
    } catch (error) {
      console.error("The test request was not sent:", error instanceof Error ? error.message : "unknown error");
      return { status: "failed" };
    }
  }
  if (teacher.draft) return { status: "preview", email };
  const takeBack = countRequest(visitorOf(await headers()), teacher.id);
  if (!takeBack) return { status: "limited" };
  try {
    await emailTeacher(teacher.id, { replyTo: request.email, ...email });
    return { status: "sent", replyTo: request.email };
  } catch (error) {
    takeBack();
    console.error("A lesson request was not sent:", error instanceof Error ? error.message : "unknown error");
    return { status: "failed" };
  }
}
