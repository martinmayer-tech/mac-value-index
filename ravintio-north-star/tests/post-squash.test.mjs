// req-002-post-squash-records and req-003-step-5-calls: a script writes the
// post-squash records, and Step 5 calls the pack scripts (feature 0000030).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PACK } from "./helpers.mjs";
import { fakeGh } from "./gh-fake.mjs";

const FID = "0000029-ci-pack-tests";
const SHA = "b".repeat(40);
const REPO = "acme/widget";
const CLOSED = "2026-12-06T04:16:53Z";
const ARCHIVE = `plan/_archive/${FID}-2026-12-06`;
const CHANGELOG = `plan/changelog/${FID}-2026-12-06.md`;

// A build log with an open P4 close: the 0000029 fixture log, less its post-squash lines.
const LOG = readFileSync(join(PACK, "tests/fixtures/0000029-build-log.md"), "utf8")
  .split("\n").filter((l) => !/^- (P4 closed|CI duration|Merged):/.test(l)).join("\n");

function fixture(rowStatus = "active") {
  const dir = mkdtempSync(join(tmpdir(), "post-squash-"));
  mkdirSync(join(dir, ARCHIVE), { recursive: true });
  mkdirSync(join(dir, "plan/changelog"), { recursive: true });
  writeFileSync(join(dir, "plan/roadmap.md"),
    `# Roadmap\n\n| Order | Feature id | Title | Outcome | Status | PR |\n|---|---|---|---|---|---|\n| 9 | ${FID} | CI pack tests | CI runs tests | ${rowStatus} | - |\n\n## Change log\n\n- 2026-12-06T04:08:00Z: ${FID} set to active.\n`);
  writeFileSync(join(dir, ARCHIVE, "build-log.md"), LOG);
  writeFileSync(join(dir, CHANGELOG), "# Changelog\n\n**Feature:** CI pack tests\n**PR:** pending\n");
  return dir;
}

const files = (dir) => ["plan/roadmap.md", `${ARCHIVE}/build-log.md`, CHANGELOG].map((f) => readFileSync(join(dir, f), "utf8"));

const OK = {
  [`repos/${REPO}/pulls/16`]: [{ json: { closed_at: CLOSED, head: { sha: SHA } } }],
  [`repos/${REPO}/actions/runs?head_sha=${SHA}`]: [{ json: { workflow_runs: [
    { id: 2, run_started_at: "2026-12-06T04:17:00Z", updated_at: "2026-12-06T04:17:05Z" },
    { id: 1, run_started_at: "2026-12-06T04:16:10Z", updated_at: "2026-12-06T04:16:20Z" },
  ] } }],
};

function records(dir, responses, args = [FID, "16", SHA, "--repo", REPO]) {
  const { env } = fakeGh(responses);
  return spawnSync(process.execPath, [join(PACK, "scripts/post-squash.mjs"), ...args], { cwd: dir, env, encoding: "utf8" });
}

test("req-002-post-squash-records: the script writes the five records at the close time", () => {
  const dir = fixture();
  const r = records(dir, OK);
  assert.equal(r.status, 0, r.stderr);
  const [roadmap, log, changelog] = files(dir);
  assert.match(roadmap, new RegExp(`\\| ${FID} \\| .* \\| shipped \\| \\[#16\\]\\(https://github\\.com/${REPO}/pull/16\\) \\|`));
  assert.match(roadmap, new RegExp(`- \\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\dZ: ${FID} set to shipped \\(PR 16 squashed into main\\)\\.\\n$`));
  assert.match(log, /- CI duration: 10s \(run 1, \d{4}-[\d-]+T[\d:]+Z\)\n/);
  assert.match(log, new RegExp(`- Merged: PR #16 \\(${CLOSED}\\)\\n$`));
  assert.match(log, new RegExp(`- P4 closed: ${CLOSED}`));
  assert.match(log, new RegExp(`\\| End \\| \`${CLOSED}\` \\|`));
  assert.match(changelog, new RegExp(`\\*\\*PR:\\*\\* \\[#16\\]\\(https://github\\.com/${REPO}/pull/16\\)`));
});

test("req-002-post-squash-records: no run on the head writes no CI marker", () => {
  const dir = fixture();
  const r = records(dir, { ...OK, [`repos/${REPO}/actions/runs?head_sha=${SHA}`]: [{ json: { workflow_runs: [] } }] });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(files(dir)[1], /CI duration/);
});

test("req-002-post-squash-records: a refusal exits 2 and changes no file", () => {
  const cases = [
    [fixture(), OK, [FID, "x", SHA, "--repo", REPO]],
    [fixture(), OK, ["../evil", "16", SHA, "--repo", REPO]],
    [fixture("planned"), OK, undefined],
    [fixture(), { ...OK, [`repos/${REPO}/pulls/16`]: [{ exit: 1 }] }, undefined],
    [fixture(), { ...OK, [`repos/${REPO}/pulls/16`]: [{ json: { closed_at: null, head: { sha: SHA } } }] }, undefined],
    [fixture(), { ...OK, [`repos/${REPO}/pulls/16`]: [{ json: { closed_at: CLOSED, head: { sha: "c".repeat(40) } } }] }, undefined],
  ];
  for (const [dir, responses, args] of cases) {
    const before = files(dir);
    const r = records(dir, responses, args);
    assert.equal(r.status, 2, `${args ?? "default"}: ${r.stderr}`);
    assert.deepEqual(files(dir), before);
  }
});

test("req-003-step-5-calls: Step 5 runs the wait and records scripts in order", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-north-star/SKILL.md"), "utf8");
  const step5 = t.slice(t.indexOf("### Step 5"), t.indexOf("### Step 6"));
  const checks = step5.indexOf("scripts/ci-wait.mjs checks");
  const squash = step5.indexOf("merge_method=squash");
  const close = step5.indexOf("scripts/ci-wait.mjs close");
  const reset = step5.indexOf("scripts/branch-reset.mjs");
  const records = step5.indexOf("scripts/post-squash.mjs");
  assert.ok(checks > 0 && checks < squash, "the check wait comes before the squash");
  assert.ok(close > squash && close < reset, "the close wait comes between the squash and the reset");
  assert.ok(records > reset, "the records follow the reset");
});
