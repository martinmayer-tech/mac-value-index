// req-001-remeasure-draft and req-002-loop-end-step: one command writes the re-measure
// records from the meter output (feature 0000093, ADR-0073).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

const SCRIPT = "scripts/remeasure-draft.mjs";
const FID = "0000099-remeasure-run-9";
const URL = "https://github.com/acme/repo/pull";
const CLOCK = "2026-12-13T10:30:00Z";

const meterTable = (rows) => [
  "| Phase | Uncached | Cache read | Cache write | Total | Responses |",
  "|-------|----------|------------|-------------|-------|-----------|",
  ...rows.map((r) => `| ${r.join(" | ")} |`),
].join("\n");

const BASELINE = `---
title: "Token baseline"
---
# Token baseline

| Field | Value |
|-------|-------|
| Feature | \`0000044-baseline-run\` |
| PR | [#3](https://github.com/acme/old-name/pull/3) |

## Input tokens

${meterTable([["P0", 10, 590, 0, 600, 4], ["Total", 10, 990, 0, 1000, 10]])}

## Notes

- The baseline.

## Re-measure: 0000097-remeasure-run-7

| Field | Value |
|-------|-------|
| PR | [#7](${URL}/7) |

### Input tokens

${meterTable([["P0", 0, 400, 0, 400, 4], ["Total", 0, 800, 0, 800, 8], ["post-merge (with `--until`)", 0, 100, 0, 100, 1], ["Total with `--until`", 0, 900, 0, 900, 9]])}

## Re-measure: 0000098-remeasure-run-8

| Field | Value |
|-------|-------|
| PR | [#8](${URL}/8) |

### Input tokens

${meterTable([["P0", 0, 300, 0, 300, 3], ["P1", 0, 100, 0, 100, 1], ["Total", 0, 400, 0, 400, 4], ["Total with `--until`", 0, 600, 0, 600, 6]])}

### Notes

- Run 8.
`;

const REPORT = `---
title: "North Star Report"
---
# North Star Report

**Achieved:** 2026-12-12T03:04:32Z
**North star:** \`plan/north-star.md\`

## Summary

One more feature shipped.

The results:

- An old bullet.
- Another old bullet.

\`plan/token-baseline.md\` holds the baseline and each re-measure.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|------------|-------|----|---------|
| 8 | 0000098-remeasure-run-8 | Eighth re-measure run | [#8](${URL}/8) | 0.8.0 |

## Measurements

| Run | Total input tokens | Responses | Mean tokens per response | Change in total from the baseline | Change in mean from the baseline |
|-----|--------------------|-----------|--------------------------|-----------------------------------|----------------------------------|
| 0000044 baseline | 1000 | 10 | 100 | none | none |
| 0000098, a repeat | 400 | 4 | 100 | -60.0% | +0.0% |

Run 8 notes.

## Decisions
`;

const ROADMAP = `# Roadmap

| Order | Feature id | Title | Goal | Status | PR |
|-------|------------|-------|------|--------|----|
| 9 | ${FID} | Ninth re-measure run | A repeat of row 8 after \`/clear\` | shipped | [#9](${URL}/9) |
`;

const LOG = `# Build Log - ${FID}

## Header

| Field | Value |
|-------|-------|
| Feature ID | \`${FID}\` |
| Pipeline start | \`2026-12-13T10:00:00Z\` |

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | \`2026-12-13T10:00:00Z\` |
| End | \`2026-12-13T10:10:00Z\` |

### P1: Plan

| Field | Value |
|-------|-------|
| Start | \`2026-12-13T10:10:00Z\` |
| End | \`2026-12-13T10:20:00Z\` |
`;

const reply = (id, timestamp, read) =>
  JSON.stringify({ type: "assistant", timestamp, message: { id, usage: { input_tokens: 0, cache_read_input_tokens: read, cache_creation_input_tokens: 0 } } });

function fixture(t) {
  const root = tempDir(t);
  const archive = join(root, "plan/_archive", `${FID}-2026-12-13`);
  mkdirSync(archive, { recursive: true });
  mkdirSync(join(root, "transcripts"));
  writeFileSync(join(archive, "build-log.md"), LOG);
  writeFileSync(join(root, "plan/token-baseline.md"), BASELINE);
  writeFileSync(join(root, "plan/north-star-report.md"), REPORT);
  writeFileSync(join(root, "plan/roadmap.md"), ROADMAP);
  writeFileSync(join(root, "product.yml"), 'id: "acme"\nversion: "0.9.0"\n');
  writeFileSync(join(root, "transcripts/s.jsonl"), [
    reply("a", "2026-12-13T10:01:00Z", 100),
    reply("b", "2026-12-13T10:02:00Z", 100),
    reply("c", "2026-12-13T10:11:00Z", 100),
    reply("d", "2026-12-13T10:25:00Z", 100),
  ].join("\n"));
  return root;
}

const run = (root, extra = []) =>
  runScript(SCRIPT, [FID, "--pr", "9", "--body", "body.md", "--transcripts", "transcripts", ...extra], { cwd: root, env: { RAVINTIO_MARK_CLOCK: CLOCK } });

test("req-001-remeasure-draft: AC-1 appends the re-measure record", (t) => {
  const root = fixture(t);
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  const text = readFileSync(join(root, "plan/token-baseline.md"), "utf8");
  const section = text.slice(text.indexOf(`## Re-measure: ${FID}`));
  assert.ok(section.length > 0 && text.startsWith(BASELINE.trimEnd()));
  assert.match(section, new RegExp(`\\| PR \\| \\[#9\\]\\(${URL}/9\\) \\|`));
  assert.match(section, /\| Change \| A repeat of row 8 after `\/clear` \|/);
  assert.match(section, /\| Run window \| `2026-12-13T10:00:00Z` to `2026-12-13T10:20:00Z` \|/);
  assert.match(section, /\| Total \| 0 \| 300 \| 0 \| 300 \| 3 \|/);
  assert.match(section, /\| post-merge \(with `--until`\) \| 0 \| 100 \| 0 \| 100 \| 1 \|/);
  assert.match(section, /\| Total with `--until` \| 0 \| 400 \| 0 \| 400 \| 4 \|/);
  assert.match(section, /\| Measure \| Baseline \| 0000097 \| 0000098 \| This run \|/);
  assert.match(section, /\| Total input tokens \| 1000 \| 800 \| 400 \| 300 \| -700 \(-70\.0%\) \| -500 \(-62\.5%\) \| -100 \(-25\.0%\) \|/);
  assert.match(section, /\| Mean tokens per response \| 100 \| 100 \| 100 \| 100 \| \+0 \(\+0\.0%\)/);
  assert.match(section, /P0 used 2 responses against 3 in 0000098\./);
  assert.match(r.stdout, /Review: /);
});

test("req-001-remeasure-draft: AC-2 updates the report", (t) => {
  const root = fixture(t);
  assert.equal(run(root).status, 0);
  const text = readFileSync(join(root, "plan/north-star-report.md"), "utf8");
  assert.match(text, /\*\*Achieved:\*\* 2026-12-13T10:30:00Z/);
  assert.match(text, new RegExp(`\\| 8 \\| 0000098-remeasure-run-8 .*\\n\\| 9 \\| ${FID} \\| Ninth re-measure run \\| \\[#9\\]\\(${URL}/9\\) \\| 0\\.9\\.0 \\|`));
  assert.match(text, /\| 0000098, a repeat .*\n\| 0000099 Ninth re-measure run \| 300 \| 3 \| 100 \| -70\.0% \| \+0\.0% \|\n\nRun 8 notes\./);
  assert.doesNotMatch(text, /old bullet/);
  assert.match(text, /The results:\n\n- In 0000099, the run used 3 responses against 4 in 0000098\.\n/);
});

test("req-001-remeasure-draft: AC-3 writes the PR body and refuses a second run", (t) => {
  const root = fixture(t);
  assert.equal(run(root).status, 0);
  const body = readFileSync(join(root, "body.md"), "utf8");
  for (const heading of ["## Summary", "## Result", "## Test plan"]) assert.ok(body.includes(heading), heading);
  assert.match(body, /PR #9/);
  const before = ["plan/token-baseline.md", "plan/north-star-report.md"].map((f) => readFileSync(join(root, f), "utf8"));
  const again = run(root);
  assert.equal(again.status, 2);
  assert.match(again.stderr, /already/);
  assert.deepEqual(["plan/token-baseline.md", "plan/north-star-report.md"].map((f) => readFileSync(join(root, f), "utf8")), before);
});

test("req-001-remeasure-draft: AC-3 refuses a missing archive and writes nothing", (t) => {
  const root = fixture(t);
  const r = runScript(SCRIPT, ["0000100-none", "--pr", "9", "--body", "body.md", "--transcripts", "transcripts"], { cwd: root, env: { RAVINTIO_MARK_CLOCK: CLOCK } });
  assert.equal(r.status, 2);
  assert.equal(r.stdout, "");
  assert.equal(existsSync(join(root, "body.md")), false);
  assert.equal(readFileSync(join(root, "plan/token-baseline.md"), "utf8"), BASELINE);
});

test("req-002-loop-end-step: the loop end names the draft command", () => {
  const rel = "skills/ravintio-north-star/references/north-star-files.md";
  const text = readFileSync(join(PACK, rel), "utf8");
  assert.match(text, /remeasure-draft\.mjs \{feature-id\} --pr \{n\} --body \{file\}/);
  const copy = join(PACK, "..", ".claude", rel);
  if (existsSync(copy)) assert.equal(readFileSync(copy, "utf8"), text);
});
