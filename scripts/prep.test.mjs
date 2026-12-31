import assert from "node:assert/strict";
import { test } from "node:test";
import { applyChange, EMPTY, MOST, onlyDeletes, readChange, readPrep, writePrep } from "../lib/prep.ts";
import { addDays, planDays } from "../lib/prep-plan.ts";

const round = (extra = {}) => ({ at: "2026-12-28T03:00:00Z", list: "A list", round: "First round", heard: 3, asked: 4, shaky: [], ...extra });
const make = (prep, input) => applyChange(prep, readChange(input));

test("a round counts what was played and what was shaky", () => {
  let prep = make(EMPTY, { do: "add round", played: ["a", "b"], round: round({ shaky: ["b", "not played"] }) });
  prep = make(prep, { do: "add round", played: ["b"], round: round() });
  assert.deepEqual(prep.tally, { a: [1, 0], b: [2, 1] });
  assert.deepEqual(prep.rounds[1].shaky, ["b"]);
  assert.deepEqual(make(prep, { do: "forget rounds" }), EMPTY);
});

test("nonsense from a browser is turned away", () => {
  for (const bad of [null, 7, {}, { do: "drop" }, { do: "save list", list: { id: "../x", name: "a", pieces: ["a"] } }, { do: "save list", list: { id: "a", name: "", pieces: ["a"] } },
    { do: "tick day", day: "soon" }, { do: "save plan", plan: { list: "x", from: "2027-02-01", to: "2027-01-01" } }, { do: "add round", played: [], round: round() }]) assert.equal(readChange(bad), undefined);
  const long = readChange({ do: "save list", list: { id: "a", name: "n".repeat(500), pieces: Array.from({ length: 200 }, (_, i) => `=${i}${"x".repeat(500)}`) } });
  assert.equal(long.list.name.length, MOST.name);
  assert.equal(long.list.pieces.length, MOST.pieces);
  assert.ok(long.list.pieces.every((p) => p.length <= MOST.text));
});

test("lists can be added up to the limit, changed, and deleted with their plan", () => {
  let prep = EMPTY;
  for (let i = 0; i < 9; i++) prep = make(prep, { do: "save list", list: { id: `l${i}`, name: `List ${i}`, pieces: ["a"] } });
  assert.equal(prep.lists.length, MOST.lists);
  prep = make(prep, { do: "save list", list: { id: "l1", name: "New name", pieces: ["b"] } });
  assert.equal(prep.lists[1].name, "New name");
  prep = make(prep, { do: "save plan", plan: { list: "own-l1", from: "2027-01-01", to: "2027-02-01", perDay: 4 } });
  prep = make(prep, { do: "tick day", day: "2027-01-02", done: true });
  assert.deepEqual(prep.plan.done, ["2027-01-02"]);
  assert.equal("choice" in prep.plan, false);
  const optional = { list: "own-l1", from: "2027-01-01", to: "2027-02-01", perDay: 4, choice: "no" };
  assert.equal(readChange({ do: "save plan", plan: optional }).plan.choice, "no");
  assert.equal("choice" in readChange({ do: "save plan", plan: { ...optional, choice: "maybe" } }).plan, false);
  assert.equal(make(prep, { do: "delete list", id: "l0" }).plan.list, "own-l1");
  assert.equal(make(prep, { do: "delete list", id: "l1" }).plan, undefined);
});

test("what is saved always fits, and old rounds go first", () => {
  let prep = EMPTY;
  for (let i = 0; i < 60; i++) prep = make(prep, { do: "add round", played: [`excerpt-with-a-long-name-${i % 40}`], round: round({ note: `${i} ${"é".repeat(190)}` }) });
  const saved = writePrep(prep);
  assert.ok(Buffer.byteLength(JSON.stringify(saved)) <= 7500);
  const back = readPrep(saved);
  assert.ok(back.rounds.length > 3 && back.rounds[0].note.startsWith("59"));
  assert.equal(Object.keys(back.tally).length, 40);
  const huge = { ...EMPTY, lists: Array.from({ length: 5 }, (_, i) => ({ id: `${i}`, name: "x", pieces: Array.from({ length: 30 }, (_, j) => `=${j}${"y".repeat(80)}`) })) };
  assert.equal(writePrep(huge), undefined);
  assert.deepEqual(readPrep("not json"), EMPTY);
  assert.deepEqual(readPrep(undefined), EMPTY);
});

test("a plan covers every day, keeps the last one light, and brings every piece back", () => {
  const pieces = Array.from({ length: 13 }, (_, i) => `p${i}`);
  for (const length of [1, 2, 3, 8, 30, 120]) {
    const from = "2027-02-20";
    const days = planDays({ from, to: addDays(from, length), perDay: 4, shaky: ["p3"] }, pieces);
    assert.equal(days.length, length);
    assert.equal(days.at(-1).kind, "light");
    assert.deepEqual(days.map((d) => d.day), days.map((_, i) => addDays(from, i)));
    assert.ok(days.filter((d) => d.kind === "practice").every((d) => d.pieces.length === 4));
  }
  const days = planDays({ from: "2027-02-20", to: "2027-04-20", perDay: 4, shaky: ["p3"] }, pieces).filter((d) => d.kind === "practice");
  const times = (p) => days.filter((d) => d.pieces.includes(p)).length;
  assert.ok(Math.min(...pieces.map(times)) >= 10);
  const others = pieces.filter((p) => p !== "p3").map(times);
  assert.ok(Math.max(...others) - Math.min(...others) <= 2, "the rest share the days evenly");
  assert.ok(times("p3") > Math.max(...others) * 1.4);
  assert.deepEqual(new Set(days.slice(0, 4).flatMap((d) => d.pieces)).size, 13);
});

test("a plan copes with fewer pieces than a day holds, and with none", () => {
  assert.deepEqual(planDays({ from: "2027-01-01", to: "2027-01-03", perDay: 4, shaky: [] }, ["a"])[0].pieces, ["a"]);
  assert.deepEqual(planDays({ from: "2027-01-01", to: "2027-01-03", perDay: 4, shaky: [] }, [])[0].pieces, []);
});

test("festivals are added once, taken off, and kept in what people saved before", () => {
  let prep = make(readPrep('{"lists":[],"rounds":[],"tally":{}}'), { do: "add festivals", ids: ["a-2027", "b-2027", "a-2027", "../x", 7] });
  prep = make(prep, { do: "add festivals", ids: ["a-2027"] });
  assert.deepEqual(prep.festivals, ["a-2027", "b-2027"]);
  assert.deepEqual(make(prep, { do: "forget rounds" }).festivals, ["a-2027", "b-2027"]);
  assert.deepEqual(readPrep(writePrep(make(prep, { do: "delete festival", id: "a-2027" }))).festivals, ["b-2027"]);
  assert.equal(readChange({ do: "add festivals", ids: ["No good"] }), undefined);
});

test("without a membership people can only take things away", () => {
  assert.equal(onlyDeletes({ do: "add festivals", ids: ["a-2027"] }), false);
  assert.equal(onlyDeletes({ do: "delete festival", id: "a-2027" }), true);
  assert.equal(onlyDeletes({ do: "forget rounds" }), true);
});
