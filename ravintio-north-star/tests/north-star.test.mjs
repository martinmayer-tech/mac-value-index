// req-001-north-star, req-002-roadmap, req-006-continuous-loop: templates and skill.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PACK, SOURCE_ONLY } from "./helpers.mjs";

const read = (p) => readFileSync(join(PACK, p), "utf8");

test("req-001-north-star: template holds Goal, Limits, Quality bar, and Status", () => {
  const t = read("templates/north-star.template.md");
  for (const h of ["## Goal", "## Limits", "## Quality bar", "## Status"]) {
    assert.ok(t.includes(h), `missing ${h}`);
  }
  assert.match(t, /^status: "active"$/m);
  assert.match(t, /^speed: "standard"$/m);
});

test("req-002-roadmap: template holds the feature table and a change log", () => {
  const t = read("templates/roadmap.template.md");
  assert.match(t, /\| Order \| Feature id \| Title \|.*\| Status \| PR \|/);
  assert.ok(t.includes("## Change log"));
  for (const s of ["planned", "active", "shipped", "dropped"]) assert.ok(t.includes(s), s);
});

test("req-002-roadmap: the skill writes the roadmap before the first P0", () => {
  const s = read("skills/ravintio-north-star/SKILL.md");
  assert.ok(s.indexOf("### Step 2: Write the roadmap") < s.indexOf("### Step 4: Run the feature"));
  assert.match(s, /no `planned` or `active` row remains/);
});

test("req-006-continuous-loop: skill and report template exist", () => {
  assert.ok(existsSync(join(PACK, "skills/ravintio-north-star/SKILL.md")));
  const s = read("skills/ravintio-north-star/SKILL.md");
  assert.match(s, /^name: ravintio-north-star$/m);
  assert.match(s, /status: achieved/);
  assert.ok(existsSync(join(PACK, "templates/north-star-report.template.md")));
});

test("req-001-deleted-branch-reset: Step 5 waits for the close run, then resets the branch", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-north-star/SKILL.md"), "utf8");
  const step5 = t.slice(t.indexOf("### Step 5"), t.indexOf("### Step 6"));
  const wait = step5.indexOf("ci-wait.mjs close");
  const reset = step5.indexOf("branch-reset.mjs");
  assert.ok(wait > 0 && reset > wait, "the wait on the close run comes before the reset");
});

test("req-001-deleted-branch-reset: ADR-0008 has a revision for the deleted branch", SOURCE_ONLY, () => {
  const t = readFileSync(join(PACK, "..", "docs/adr/0008-session-branches.md"), "utf8");
  const rev = t.slice(t.indexOf("## Revision"));
  assert.ok(t.includes("## Revision"), "a revision section exists");
  assert.match(rev, /ADR-0016/);
  assert.match(rev, /deleted/);
});
