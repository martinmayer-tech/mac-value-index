// req-009-pack-tests: build-log-check check 10 counts only P2 work as P2 artifacts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { runScript, tempDir } from "./helpers.mjs";

const LOG = `# Build Log

## Phase Log

### P2: Implement

| Field | Value |
|-------|-------|
| Start | \`2026-01-01T10:10:00Z\` |
| End | \`2026-01-01T10:20:00Z\` |
| Wall clock | \`10\` |
`;

// Makes a repo with the log, then one commit of `path` at 10:00, before the P2 Start.
function repoWithEarlyCommit(t, path) {
  const dir = tempDir(t);
  const git = (args, date) =>
    execFileSync("git", args, {
      cwd: dir,
      env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
      stdio: "ignore",
    });
  git(["init", "-q"], "2026-01-01T09:00:00Z");
  git(["config", "user.email", "test@example.invalid"], "2026-01-01T09:00:00Z");
  git(["config", "user.name", "test"], "2026-01-01T09:00:00Z");
  mkdirSync(join(dir, "plan", "current"), { recursive: true });
  writeFileSync(join(dir, "plan", "current", "build-log.md"), LOG);
  git(["add", "plan"], "2026-01-01T09:00:00Z");
  git(["commit", "-q", "-m", "log"], "2026-01-01T09:00:00Z");
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), "x\n");
  git(["add", path], "2026-01-01T10:00:00Z");
  git(["commit", "-q", "-m", "early"], "2026-01-01T10:00:00Z");
  return join(dir, "plan", "current", "build-log.md");
}

test("req-009-pack-tests: a P0 product.yml commit is not a P2 artifact", (t) => {
  const log = repoWithEarlyCommit(t, "product.yml");
  const r = runScript("scripts/build-log-check.mjs", [log]);
  assert.doesNotMatch(r.stdout + r.stderr, /P2: Start .* is later than the first artifact commit/);
});

test("req-009-pack-tests: an early code commit still fails check 10", (t) => {
  const log = repoWithEarlyCommit(t, "src/app.js");
  const r = runScript("scripts/build-log-check.mjs", [log]);
  assert.match(r.stdout + r.stderr, /P2: Start .* is later than the first artifact commit/);
});

test("req-001-p2-paths: src/demo/component.yml committed early gives no P2 start finding", (t) => {
  const log = repoWithEarlyCommit(t, "src/demo/component.yml");
  const r = runScript("scripts/build-log-check.mjs", [log]);
  assert.doesNotMatch(r.stdout + r.stderr, /P2: Start .* is later than the first artifact commit/);
});

test("req-001-p2-paths: src/demo/docs/data-contract.md committed early gives no P2 start finding", (t) => {
  const log = repoWithEarlyCommit(t, "src/demo/docs/data-contract.md");
  const r = runScript("scripts/build-log-check.mjs", [log]);
  assert.doesNotMatch(r.stdout + r.stderr, /P2: Start .* is later than the first artifact commit/);
});

test("req-001-p2-paths: packages/demo/docs/migrations/proposed-x.md committed early gives no P2 start finding", (t) => {
  const log = repoWithEarlyCommit(t, "packages/demo/docs/migrations/proposed-x.md");
  const r = runScript("scripts/build-log-check.mjs", [log]);
  assert.doesNotMatch(r.stdout + r.stderr, /P2: Start .* is later than the first artifact commit/);
});

test("req-001-p2-paths: packages/demo/src/app.js committed early still fails check 10", (t) => {
  const log = repoWithEarlyCommit(t, "packages/demo/src/app.js");
  const r = runScript("scripts/build-log-check.mjs", [log]);
  assert.match(r.stdout + r.stderr, /P2: Start .* is later than the first artifact commit/);
});

test("req-009-pack-tests: a reopen that moves the log back keeps its first commit", (t) => {
  const dir = tempDir(t);
  const git = (args, date) =>
    execFileSync("git", args, {
      cwd: dir,
      env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
      stdio: "ignore",
    });
  git(["init", "-q"], "2026-01-01T09:00:00Z");
  git(["config", "user.email", "test@example.invalid"], "2026-01-01T09:00:00Z");
  git(["config", "user.name", "test"], "2026-01-01T09:00:00Z");
  mkdirSync(join(dir, "plan", "current"), { recursive: true });
  writeFileSync(join(dir, "plan", "current", "build-log.md"), LOG + "\n- Complete: P2 (2026-01-01T10:20:00Z)\n");
  git(["add", "plan"], "2026-01-01T09:00:00Z");
  git(["commit", "-q", "-m", "log"], "2026-01-01T09:00:00Z");
  mkdirSync(join(dir, "src"), { recursive: true });
  writeFileSync(join(dir, "src", "app.js"), "x\n");
  git(["add", "src"], "2026-01-01T10:15:00Z");
  git(["commit", "-q", "-m", "code"], "2026-01-01T10:15:00Z");
  mkdirSync(join(dir, "plan", "_archive"), { recursive: true });
  git(["mv", "plan/current", "plan/_archive/f"], "2026-01-01T11:00:00Z");
  git(["commit", "-q", "-m", "archive"], "2026-01-01T11:00:00Z");
  git(["mv", "plan/_archive/f", "plan/current"], "2026-01-01T12:00:00Z");
  git(["commit", "-q", "-m", "reopen"], "2026-01-01T12:00:00Z");
  writeFileSync(join(dir, "src", "app.js"), "y\n");
  git(["add", "src"], "2026-01-01T12:05:00Z");
  git(["commit", "-q", "-m", "fix"], "2026-01-01T12:05:00Z");
  const r = runScript("scripts/build-log-check.mjs", [join(dir, "plan", "current", "build-log.md")]);
  assert.doesNotMatch(r.stdout + r.stderr, /Early Complete: P2/);
});
