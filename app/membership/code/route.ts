import { auth, clerkClient } from "@clerk/nextjs/server";
import { accountsOpen } from "@/lib/accounts";
import { readCodes, redeem } from "@/lib/promo";
import { countCodeTry } from "@/lib/request-limit";

export type CodeAnswer = { until: string } | { problem: "not signed in" | "too many" | "unknown" | "used" | "failed" };

const answer = (body: CodeAnswer, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** Turns a code into a free membership for the signed-in person. It takes no card, and nothing is charged when it ends. */
export async function POST(request: Request) {
  if (!accountsOpen) return new Response(null, { status: 404 });
  const typed: unknown = (await request.json().catch(() => undefined))?.code;
  if (typeof typed !== "string") return answer({ problem: "failed" }, 400);
  try {
    const { userId } = await auth();
    if (!userId) return answer({ problem: "not signed in" }, 401);
    if (!countCodeTry(userId)) return answer({ problem: "too many" }, 429);
    const { users } = await clerkClient();
    const gift = redeem((await users.getUser(userId)).publicMetadata, typed, readCodes(process.env.PROMO_CODES));
    if (gift === "unknown") return answer({ problem: gift }, 404);
    if (gift === "used") return answer({ problem: gift }, 409);
    await users.updateUserMetadata(userId, { publicMetadata: gift });
    return answer({ until: gift.memberUntil });
  } catch (error) {
    console.error("A code could not be used:", error instanceof Error ? error.message : "unknown error");
    return answer({ problem: "failed" }, 500);
  }
}
