import assert from "node:assert/strict";
import { test } from "node:test";
import { nextCorner } from "../lib/player-place.ts";

const taps = (spans) => {
  const seen = ["bottom-right"];
  for (let i = 0; i < 4; i++) seen.push(nextCorner(seen.at(-1), spans));
  return seen;
};

test("the player goes round the four corners", () => {
  assert.deepEqual(taps(false), ["bottom-right", "bottom-left", "top-left", "top-right", "bottom-right"]);
});

test("a player as wide as the screen moves on every tap", () => {
  assert.deepEqual(taps(true), ["bottom-right", "top-right", "bottom-right", "top-right", "bottom-right"]);
});
