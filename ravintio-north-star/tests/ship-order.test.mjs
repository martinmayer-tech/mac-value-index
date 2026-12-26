// req-001-version-before-archive, req-002-post-merge-records: the ship step
// order and the records that land after the merge (feature 0000011).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

const read = (p) => readFileSync(join(PACK, p), "utf8");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".md")) out.push(p);
  }
  return out;
}

test("req-001-version-before-archive: ship sets the version before the archive", () => {
  const t = read("skills/ravintio-ship/SKILL.md");
  const version = t.indexOf("### Step 4: Version bump");
  const archive = t.indexOf("### Step 5: Archive");
  const assess = t.indexOf("### Step 6: Build assessment");
  assert.ok(version > 0, "Step 4 is the version bump");
  assert.ok(archive > version, "Step 5 archive follows the version bump");
  assert.ok(assess > archive, "Step 6 assessment follows the archive");
});

test("req-001-version-before-archive: ship has no version fast-batch unit", () => {
  assert.doesNotMatch(read("skills/ravintio-ship/SKILL.md"), /oa-ship-version-unit/);
});

test("req-001-version-before-archive: the pipeline reference lists the version before the archive", () => {
  const t = read("pipeline-reference.md");
  const section = t.slice(t.indexOf("## Ship Phase"), t.indexOf("### Build Log"));
  const version = section.indexOf("**Version.**");
  const archive = section.indexOf("**Archive.**");
  assert.ok(version > 0 && archive > version, "Version comes before Archive");
});

test("req-002-post-merge-records: no skill names gh run view or the old marker order", () => {
  const hits = walk(join(PACK, "skills")).filter((f) =>
    /gh run view|build-log\.md` before Step 5/.test(readFileSync(f, "utf8")),
  );
  assert.deepEqual(hits.map((f) => relative(PACK, f)), []);
});

test("req-002-post-merge-records: the post-merge commit adds the CI marker and the PR link", () => {
  const t = read("skills/ravintio-north-star/SKILL.md");
  const step5 = t.slice(t.indexOf("### Step 5"), t.indexOf("### Step 6"));
  assert.match(step5, /post-squash\.mjs/);
  const ship = read("skills/ravintio-ship/SKILL.md");
  assert.doesNotMatch(ship, /update the changelog's `\*\*PR:\*\*` field/);
});

test("req-002-post-merge-records: the metrics CI row reads not measured with no marker", (t) => {
  const dir = tempDir(t);
  writeFileSync(join(dir, "build-log.md"), "# Build Log\n\n- Complete: P4 (2026-12-05T00:00:00Z)\n");
  const r = runScript("scripts/workflow-metrics.mjs", [dir]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\| Longest CI run \(seconds\) \| not measured \|/);
});

test("req-002-post-merge-records: the metrics CI row shows a recorded run", (t) => {
  const dir = tempDir(t);
  writeFileSync(join(dir, "build-log.md"), "# Build Log\n\n- CI duration: 8s (run 42, 2026-12-05T00:00:00Z)\n");
  const r = runScript("scripts/workflow-metrics.mjs", [dir]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\| Longest CI run \(seconds\) \| 8 \(run 42\) \|/);
});
