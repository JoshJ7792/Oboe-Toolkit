import assert from "node:assert/strict";
import { test } from "node:test";
import { oldEnough } from "../lib/age.ts";

const today = new Date(2026, 11, 28);

test("lets in anyone who has certainly turned 16", () => {
  assert.equal(oldEnough(2010, 11, today), true);
  assert.equal(oldEnough(1980, 12, today), true);
});

test("turns away anyone who is or might be 15", () => {
  assert.equal(oldEnough(2010, 12, today), false);
  assert.equal(oldEnough(2011, 1, today), false);
  assert.equal(oldEnough(2020, 6, today), false);
});

test("counts across the new year", () => {
  assert.equal(oldEnough(2010, 12, new Date(2027, 0, 1)), true);
  assert.equal(oldEnough(2011, 1, new Date(2027, 0, 31)), false);
});
