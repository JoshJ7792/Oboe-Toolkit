"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { accountsOpen } from "@/lib/accounts";
import { PLAN } from "@/lib/membership";
import { applyChange, readChange, readPrep, writePrep, type Prep } from "@/lib/prep";

export type Loaded = { member: boolean; prep: Prep };

/** The signed-in person. Members pay through Clerk, or have `{"member": true}` as public metadata there, as a gift. */
async function whoIsThis() {
  if (!accountsOpen) return undefined;
  const { userId, has } = await auth();
  if (!userId) return undefined;
  const { users } = await clerkClient();
  const user = await users.getUser(userId);
  return { users, userId, member: has({ plan: PLAN }) || user.publicMetadata.member === true, prep: readPrep(user.privateMetadata.prep) };
}

/** Someone whose membership has ended still sees what they saved. */
export async function loadPrep(): Promise<Loaded | undefined> {
  const person = await whoIsThis();
  return person && { member: person.member, prep: person.prep };
}

/** Makes one change to the saved copy. Only members can add to it, and anyone can delete what is theirs. */
export async function changePrep(input: unknown): Promise<{ prep: Prep } | { problem: "not a member" | "full" | "failed" }> {
  const change = readChange(input);
  if (!change) return { problem: "failed" };
  try {
    const person = await whoIsThis();
    const deleting = change.do.startsWith("delete") || change.do === "forget rounds";
    if (!person || !(person.member || deleting)) return { problem: "not a member" };
    const saved = writePrep(applyChange(person.prep, change));
    if (!saved) return { problem: "full" };
    await person.users.updateUserMetadata(person.userId, { privateMetadata: { prep: saved } });
    return { prep: readPrep(saved) };
  } catch (error) {
    console.error("A member's change was not saved:", error instanceof Error ? error.message : "unknown error");
    return { problem: "failed" };
  }
}
