// req-001-workflow-review and req-002-north-star-review-report: a skill for the
// post-run workflow review, and a template for the downloadable north star report
// (feature 0000022).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";

const read = (p) => readFileSync(join(PACK, p), "utf8");

test("req-001-workflow-review: the skill names its sources and checks, and files entries", () => {
  const t = read("skills/ravintio-workflow-review/SKILL.md");
  assert.match(t, /^---\nname: ravintio-workflow-review\ndescription: .+\n/);
  for (const source of ["build-log.md", "build-report.md", "plan/changelog/", "docs/adr/", "CI duration", "plan/backlog/"]) {
    assert.ok(t.includes(source), `the skill names ${source}`);
  }
  assert.match(t, /## Checks/);
  assert.match(t, /reserve-id\.mjs/);
  assert.match(t, /templates\/workflow-review\.template\.md/);
});

test("req-001-workflow-review: the template holds the sections the skill names", () => {
  const t = read("templates/workflow-review.template.md");
  const skill = read("skills/ravintio-workflow-review/SKILL.md");
  const sections = [...t.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  assert.ok(sections.length >= 5, "the template has its sections");
  for (const s of sections) assert.ok(skill.includes(s), `the skill names the section ${s}`);
});

test("req-002-north-star-review-report: the template holds the downloadable report sections", () => {
  const t = read("templates/north-star-review-report.template.md");
  for (const s of ["Result", "Run flow", "What changed", "Evidence from live runs", "Decisions",
    "Departures from the rules", "Not verified", "Stops", "Open backlog", "Next step"]) {
    assert.match(t, new RegExp(`^## ${s}$`, "m"), `the template has ## ${s}`);
  }
  assert.match(t, /not recorded/);
});

test("req-002-north-star-review-report: Step 6 writes the report from the template and offers it", () => {
  const t = read("skills/ravintio-north-star/SKILL.md");
  const step6 = t.slice(t.indexOf("### Step 6"), t.indexOf("## Context"));
  assert.match(step6, /templates\/north-star-review-report\.template\.md/);
  assert.match(step6, /offer/i);
});
