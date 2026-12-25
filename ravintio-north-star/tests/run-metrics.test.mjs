// req-001-p4-close and req-002-rework-unit: the P4 block closes at the
// merge time, and a rework maps to its unit (feature 0000020).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

const ROOT = join(PACK, "..");
const SAMPLE = join(PACK, "tests/fixtures/0000014-build-log.md");

const field = (text, block, name) => {
  const body = text.slice(text.indexOf(block));
  return new RegExp(`\\| ${name} \\| \`([^\`]+)\` \\|`).exec(body)[1];
};

test("req-001-p4-close: the close script moves P4 End and keeps the log valid", (t) => {
  const dir = tempDir(t);
  const log = join(dir, "build-log.md");
  writeFileSync(log, readFileSync(SAMPLE, "utf8"));
  const start = field(readFileSync(log, "utf8"), "### P4: Ship", "Start");
  const end = new Date(Date.parse(start) + 3 * 60000).toISOString().replace(".000", "");
  const r = runScript("scripts/build-log-close.mjs", [log, "--end", end]);
  assert.equal(r.status, 0, r.stderr);
  const text = readFileSync(log, "utf8");
  assert.equal(field(text, "### P4: Ship", "End"), end);
  assert.equal(field(text, "### P4: Ship", "Wall clock"), "3");
  const total = Math.floor((Date.parse(end) - Date.parse(field(text, "## Header", "Pipeline start"))) / 60000);
  assert.equal(field(text, "## Summary", "Total wall clock"), String(total));
  assert.match(text, new RegExp(`^- P4 closed: ${end}$`, "m"));
  const c = runScript("scripts/build-log-check.mjs", [log]);
  assert.equal(c.status, 0, c.stdout + c.stderr);
});

test("req-001-p4-close: an end before the P4 start exits 2 and changes nothing", (t) => {
  const dir = tempDir(t);
  const log = join(dir, "build-log.md");
  const before = readFileSync(SAMPLE, "utf8");
  writeFileSync(log, before);
  const r = runScript("scripts/build-log-close.mjs", [log, "--end", "2020-01-01T00:00:00Z"]);
  assert.equal(r.status, 2);
  assert.equal(readFileSync(log, "utf8"), before);
});

test("req-001-p4-close: Step 5 runs the post-squash script, which closes P4", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-north-star/SKILL.md"), "utf8");
  const step5 = t.slice(t.indexOf("### Step 5"), t.indexOf("### Step 6"));
  assert.match(step5, /post-squash\.mjs/);
  assert.doesNotMatch(step5, /`merged_at`/);
});

function dispatch(t, lines) {
  const dir = tempDir(t);
  writeFileSync(join(dir, "build-log.md"), ["# Build Log", "", ...lines, ""].join("\n"));
  const r = runScript("scripts/workflow-metrics.mjs", [dir]);
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.slice(r.stdout.indexOf("## Dispatch by class and tier"));
}

test("req-002-rework-unit: a rework that names its unit counts toward that unit", (t) => {
  const out = dispatch(t, [
    "- Done: U1-ship (content, inline, none, 2026-12-05T23:48:06Z)",
    "- Done: U2-metrics (code, inline, none, 2026-12-05T23:48:20Z)",
    "- Rework: REQ-002 (U2-metrics): the runs call returns two runs (2026-12-05T23:48:57Z)",
  ]);
  assert.match(out, /^\| code \| inline \| 1 \| 1 \|$/m);
  assert.match(out, /^\| content \| inline \| 1 \| 0 \|$/m);
  assert.doesNotMatch(out, /unclassified/);
});

test("req-002-rework-unit: a rework with no unit keeps the REQ-id rule", (t) => {
  const out = dispatch(t, [
    "- Done: U2-metrics (code, inline, none, 2026-12-05T23:48:20Z)",
    "- Rework: REQ-002: the runs call returns two runs (2026-12-05T23:48:57Z)",
  ]);
  assert.match(out, /^\| unclassified \| unclassified \| 0 \| 1 \|$/m);
});

test("req-002-rework-unit: the skills and the standard name the unit form", () => {
  for (const p of [
    "skills/ravintio-implement/SKILL.md",
    "skills/ravintio-validate-and-accept/SKILL.md",
    "standards/workflow-governance-standards.md",
  ]) {
    assert.match(readFileSync(join(PACK, p), "utf8"), /Rework: REQ-\{nnn\} \(\{unit\}\): \{reason\}/, p);
  }
});
