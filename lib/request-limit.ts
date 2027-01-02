// Slows down repeated lesson requests and guesses at membership codes. No imports, so the tests can load it on its own.
// The counts live in the server's memory. A host that runs several copies of the site counts in each one, and a restart
// clears them, so this stops a flood from one place but isn't a wall. README says what to add on the host.

const HOUR = 60 * 60 * 1000;
export const PER_VISITOR = 3;
export const PER_TEACHER = 20;

const sent = new Map<string, number[]>();

/** Where a request came from. IPv6 visitors get a whole /64 block of addresses, so only that part counts. */
export function visitorOf(headers: { get(name: string): string | null }) {
  const address = (headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim();
  return address.includes(":") ? address.split(":").slice(0, 4).join(":") : address;
}

/** Lets someone try ten membership codes an hour, so nobody can guess one. */
export const countCodeTry = (userId: string, now = Date.now()) => Boolean(count([[`code ${userId}`, 10]], now));

/** Counts one lesson request. Returns a way to take it back if sending fails, or nothing when there have been too many in an hour. */
export function countRequest(visitor: string, teacherId: string, now = Date.now()) {
  return count([[`visitor ${visitor}`, PER_VISITOR], [`teacher ${teacherId}`, PER_TEACHER]], now);
}

function count(limits: [key: string, most: number][], now: number): (() => void) | undefined {
  for (const [key, times] of sent) {
    const recent = times.filter((t) => now - t < HOUR);
    if (recent.length) sent.set(key, recent);
    else sent.delete(key);
  }
  if (limits.some(([key, most]) => (sent.get(key)?.length ?? 0) >= most)) return undefined;
  for (const [key] of limits) sent.set(key, [...(sent.get(key) ?? []), now]);
  return () => {
    for (const [key] of limits) {
      const times = sent.get(key) ?? [];
      const at = times.indexOf(now);
      if (at >= 0) sent.set(key, times.toSpliced(at, 1));
    }
  };
}
