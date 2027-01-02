// Codes that give a free membership, for testers and as gifts. No imports, so the tests can load it on its own.
// The codes themselves are set on the host, never in this public repository. README says how.

const DAY = 24 * 60 * 60 * 1000;
const tidy = (code: string) => code.trim().toUpperCase();

/** Reads a setting such as "TESTERS=60, FRIENDS=365": each code, and how many days it gives. Anything unclear gives nothing. */
export function readCodes(setting = ""): Map<string, number> {
  const codes = new Map<string, number>();
  for (const part of setting.split(",")) {
    const [, code, days] = /^\s*([\w-]{6,30})\s*=\s*([1-9]\d{0,3})\s*$/.exec(part) ?? [];
    if (code) codes.set(tidy(code), Number(days));
  }
  return codes;
}

/** What using codes leaves on an account, in Clerk's public metadata: people can read their own, and only the server can change it. */
export type Gift = { memberUntil: string; codes: string[] };

const giftIn = (metadata: Record<string, unknown>): Gift => ({
  memberUntil: typeof metadata.memberUntil === "string" && !Number.isNaN(Date.parse(metadata.memberUntil)) ? metadata.memberUntil : "",
  codes: Array.isArray(metadata.codes) ? metadata.codes.filter((c) => typeof c === "string") : [],
});

/** When a free membership from a code ends, or nothing if there is none or it has ended. */
export function freeUntil(metadata: Record<string, unknown>, now = Date.now()): string | undefined {
  const { memberUntil } = giftIn(metadata);
  return Date.parse(memberUntil) > now ? memberUntil : undefined;
}

/** Free membership for someone who doesn't pay: from a code, or `{"member": true}` set by hand, which has no end. */
export const hasGift = (metadata: Record<string, unknown>, now = Date.now()) => metadata.member === true || Boolean(freeUntil(metadata, now));

/** What an account holds after using a code. Each person can use a code once, and a second code adds its days to the first. */
export function redeem(metadata: Record<string, unknown>, typed: string, codes: Map<string, number>, now = Date.now()): Gift | "unknown" | "used" {
  const code = tidy(typed);
  const days = codes.get(code);
  if (!days) return "unknown";
  const before = giftIn(metadata);
  if (before.codes.includes(code)) return "used";
  const from = Math.max(now, Date.parse(freeUntil(metadata, now) ?? "") || 0);
  return { memberUntil: new Date(from + days * DAY).toISOString(), codes: [...before.codes, code] };
}
