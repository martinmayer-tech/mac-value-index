// req-002-loop-tail: the review report meters the loop end through its final merge (0000084, ADR-0070).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";

const template = readFileSync(join(PACK, "templates/north-star-review-report.template.md"), "utf8");

test("req-002-loop-tail: the report template holds a Loop tail section with the meter command", () => {
  const at = template.indexOf("## Loop tail");
  assert.ok(at >= 0, "the template has a Loop tail section");
  const section = template.slice(at, template.indexOf("\n## ", at + 5));
  assert.match(section, /token-meter\.mjs/);
  assert.match(section, /--until now/);
  assert.match(section, /final merge/);
  assert.match(section, /post-merge/);
});
