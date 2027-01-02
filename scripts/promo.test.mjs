import assert from "node:assert/strict";
import { test } from "node:test";
import { freeUntil, hasGift, readCodes, redeem } from "../lib/promo.ts";
import { countCodeTry } from "../lib/request-limit.ts";

const DAY = 86400e3;
const now = Date.parse("2027-01-02T12:00:00Z");
const codes = readCodes("testers-1=60, FRIENDS=365");

test("reads the codes on the host, and ignores what isn't clear", () => {
  assert.deepEqual([...codes], [["TESTERS-1", 60], ["FRIENDS", 365]]);
  assert.equal(readCodes(undefined).size, 0);
  assert.equal(readCodes("SHORT=60, NODAYS1, ZERODAYS=0, =5, LETTERS=abc, LONGDAYS=99999").size, 0);
});

test("a code gives its days, however it is typed", () => {
  const gift = redeem({}, " Testers-1 ", codes, now);
  assert.deepEqual(gift, { memberUntil: new Date(now + 60 * DAY).toISOString(), codes: ["TESTERS-1"] });
  assert.ok(hasGift(gift, now + 59 * DAY));
  assert.ok(!hasGift(gift, now + 61 * DAY));
  assert.equal(freeUntil(gift, now + 61 * DAY), undefined);
});

test("each code works once, also after it has ended, and a second adds its days", () => {
  const gift = redeem({}, "TESTERS-1", codes, now);
  assert.equal(redeem(gift, "testers-1", codes, now + 100 * DAY), "used");
  assert.equal(redeem(gift, "FRIENDS", codes, now).memberUntil, new Date(now + 425 * DAY).toISOString());
  assert.equal(redeem(gift, "FRIENDS", codes, now + 100 * DAY).memberUntil, new Date(now + 465 * DAY).toISOString());
});

test("nothing else makes someone a member", () => {
  for (const typed of ["", "TESTER", "constructor"]) assert.equal(redeem({}, typed, codes, now), "unknown");
  for (const m of [{}, { member: "true" }, { memberUntil: true }, { memberUntil: "soon" }]) assert.equal(hasGift(m, now), false);
  assert.ok(hasGift({ member: true }, now));
});

test("stops guessing after ten tries an hour", () => {
  for (let i = 0; i < 10; i++) assert.ok(countCodeTry("a", now + i));
  assert.ok(!countCodeTry("a", now + 20));
  assert.ok(countCodeTry("b", now + 20));
  assert.ok(countCodeTry("a", now + 3600e3));
});
