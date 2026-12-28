import { auth, clerkClient } from "@clerk/nextjs/server";
import { accountsOpen } from "@/lib/accounts";
import { PLAN } from "@/lib/membership";
import { applyChange, readChange, readPrep, writePrep, type Answer } from "@/lib/prep";

const answer = (body: Answer, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** The signed-in person. Members pay through Clerk, or have `{"member": true}` as public metadata there, as a gift. */
async function whoIsThis() {
  const { userId, has } = await auth();
  if (!userId) return undefined;
  const { users } = await clerkClient();
  const user = await users.getUser(userId);
  return { users, userId, member: has({ plan: PLAN }) || user.publicMetadata.member === true, prep: readPrep(user.privateMetadata.prep) };
}

const failed = (error: unknown) => {
  console.error("A member's prep could not be reached:", error instanceof Error ? error.message : "unknown error");
  return answer({ problem: "failed" }, 500);
};

/** Someone whose membership has ended still sees what they saved. */
export async function GET() {
  if (!accountsOpen) return new Response(null, { status: 404 });
  try {
    const person = await whoIsThis();
    return person ? answer({ member: person.member, prep: person.prep }) : answer({ problem: "not signed in" }, 401);
  } catch (error) {
    return failed(error);
  }
}

/** Makes one change to the saved copy. Only members can add to it, and anyone can delete what is theirs. */
export async function POST(request: Request) {
  if (!accountsOpen) return new Response(null, { status: 404 });
  const change = readChange(await request.json().catch(() => undefined));
  if (!change) return answer({ problem: "failed" }, 400);
  try {
    const person = await whoIsThis();
    if (!person) return answer({ problem: "not signed in" }, 401);
    const deleting = change.do.startsWith("delete") || change.do === "forget rounds";
    if (!person.member && !deleting) return answer({ problem: "not a member" }, 403);
    const saved = writePrep(applyChange(person.prep, change));
    if (!saved) return answer({ problem: "full" }, 409);
    await person.users.updateUserMetadata(person.userId, { privateMetadata: { prep: saved } });
    return answer({ member: person.member, prep: readPrep(saved) });
  } catch (error) {
    return failed(error);
  }
}
