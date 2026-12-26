// req-005-agent-merge: check-pr-into-main passes feature and host session branches.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { runScript, tempDir } from "./helpers.mjs";

const SCRIPT = "scripts/check-pr-into-main.mjs";
const run = (headRef, root) =>
  runScript(SCRIPT, ["--head-ref", headRef, "--base", "base", "--head", "HEAD", "--root", root]);

function repoWithCommits(t, n) {
  const dir = tempDir(t);
  const git = (...a) => execFileSync("git", ["-C", dir, ...a], { stdio: "ignore" });
  git("init", "-q");
  git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "--allow-empty", "-m", "base");
  git("tag", "base");
  for (let i = 0; i < n; i++) {
    git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "--allow-empty", "-m", `c${i}`);
  }
  return dir;
}

for (const head of ["feat/0000001-x", "claude/topic-123", "ccr-fecc8ded-5vh61h"]) {
  test(`req-005-agent-merge: passes ${head} with many commits`, (t) => {
    const r = run(head, repoWithCommits(t, 3));
    assert.equal(r.status, 0, r.stdout + r.stderr);
  });
}

test("req-005-agent-merge: passes chore/ with one commit", (t) => {
  assert.equal(run("chore/x", repoWithCommits(t, 1)).status, 0);
});

test("req-005-agent-merge: fails chore/ with two commits", (t) => {
  assert.equal(run("chore/x", repoWithCommits(t, 2)).status, 1);
});

test("req-005-agent-merge: fails an unknown head", (t) => {
  assert.equal(run("topic/x", repoWithCommits(t, 1)).status, 1);
});

test("req-005-agent-merge: fails a lookalike head", (t) => {
  assert.equal(run("xccr-1", repoWithCommits(t, 1)).status, 1);
  assert.equal(run("claudex/1", repoWithCommits(t, 1)).status, 1);
});
