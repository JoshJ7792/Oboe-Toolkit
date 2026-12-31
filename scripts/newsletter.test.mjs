import assert from "node:assert/strict";
import { test } from "node:test";
import { asking, leaving, wantsNewsletter } from "../lib/newsletter.ts";

test("nobody gets the newsletter without asking", () => {
  for (const metadata of [{}, leaving, { newsletter: true }, { newsletter: "" }, { newsletter: "yes" }]) assert.equal(wantsNewsletter(metadata), false);
  assert.equal(wantsNewsletter(asking()), true);
});
