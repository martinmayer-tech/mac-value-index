// req-001-ci-wait: a script waits for the PR check runs or the close run
// (feature 0000030).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";
import { fakeGh } from "./gh-fake.mjs";

const SHA = "a".repeat(40);
const REPO = "acme/widget";
const CHECKS = `repos/${REPO}/commits/${SHA}/check-runs`;
const RUNS = `repos/${REPO}/actions/runs?head_sha=${SHA}`;

function wait(mode, responses, extra = []) {
  const { env } = fakeGh(responses);
  return spawnSync(process.execPath, [join(PACK, "scripts/ci-wait.mjs"), mode, SHA, "--repo", REPO, "--interval-s", "0", ...extra], {
    env, encoding: "utf8",
  });
}
const run = (name, status, conclusion = null) => ({ name, status, conclusion });
const checks = (...runs) => ({ json: { check_runs: runs } });

test("req-001-ci-wait: checks waits for open runs and exits 0 when all pass", () => {
  const r = wait("checks", { [CHECKS]: [checks(), checks(run("tests", "in_progress")), checks(run("tests", "completed", "success"), run("cleanup", "completed", "skipped"))] });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /tests=success/);
});

test("req-001-ci-wait: checks exits 1 when a run fails", () => {
  const r = wait("checks", { [CHECKS]: [checks(run("tests", "completed", "failure"), run("prose", "completed", "success"))] });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /tests=failure/);
});

test("req-001-ci-wait: checks exits 3 when no run starts in time", () => {
  const r = wait("checks", { [CHECKS]: [checks()] }, ["--timeout-min", "0"]);
  assert.equal(r.status, 3);
  assert.match(r.stderr, /no check run/);
});

test("req-001-ci-wait: close exits 0 once the close run ends, and 3 on time-out", () => {
  const open = { json: { workflow_runs: [{ status: "completed" }, { status: "in_progress" }] } };
  const done = { json: { workflow_runs: [{ status: "completed" }, { status: "completed" }] } };
  assert.equal(wait("close", { [RUNS]: [open, done] }).status, 0);
  const one = { json: { workflow_runs: [{ status: "completed" }] } };
  assert.equal(wait("close", { [RUNS]: [one] }, ["--timeout-min", "0"]).status, 3);
});

test("req-001-ci-wait: a bad argument or a failed read exits 2", () => {
  assert.equal(wait("later", {}).status, 2);
  assert.equal(wait("checks", { [CHECKS]: [{ exit: 1 }] }).status, 2);
  const { env } = fakeGh({});
  const r = spawnSync(process.execPath, [join(PACK, "scripts/ci-wait.mjs"), "checks", "not-a-sha", "--repo", REPO], { env, encoding: "utf8" });
  assert.equal(r.status, 2);
});
