// req-001-merged-skip and req-002-review-rule: the log check skips its git history
// checks on a merged log, so every archived log passes on main (feature 0000040).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

const ROOT = join(PACK, "..");

function git(cwd, date, ...args) {
  const r = spawnSync("git", args, {
    cwd, encoding: "utf8",
    env: { ...process.env, GIT_AUTHOR_NAME: "T", GIT_AUTHOR_EMAIL: "t@example.invalid", GIT_COMMITTER_NAME: "T",
      GIT_COMMITTER_EMAIL: "t@example.invalid", GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date,
      GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" },
  });
  assert.equal(r.status, 0, r.stderr);
}

// A repo with a full log committed at 05:10, then a changelog commit at 05:20. The P4
// Complete line at 05:05 is then early by check 13, as on main after a squash.
function repo(t, merged, path = "plan/_archive/0000999-demo/build-log.md") {
  const dir = tempDir(t);
  const log = join(dir, path);
  const phase = (args, clock) => runScript("scripts/build-log-phase.mjs", [...args, "--log", log], { env: { RAVINTIO_MARK_CLOCK: clock } });
  phase(["init", "0000999-demo"], "2026-12-06T05:00:00Z");
  for (let n = 0; n < 5; n++) {
    phase(["open", String(n), "--skills", "s"], `2026-12-06T05:0${n}:00Z`);
    if (n < 4) phase(["close", String(n)], `2026-12-06T05:0${n}:30Z`);
  }
  assert.equal(phase(["summary", "--self-corrections", "0"], "2026-12-06T05:05:00Z").status, 0);
  if (merged) appendFileSync(log, "- Merged: PR #9 (2026-12-06T05:09:00Z)\n");
  git(dir, "2026-12-06T05:10:00Z", "init", "-q", "-b", "main");
  git(dir, "2026-12-06T05:10:00Z", "add", ".");
  git(dir, "2026-12-06T05:10:00Z", "commit", "-q", "-m", "archive");
  mkdirSync(join(dir, "plan/changelog"), { recursive: true });
  writeFileSync(join(dir, "plan/changelog/0001000-next.md"), "# Next\n");
  git(dir, "2026-12-06T05:20:00Z", "add", ".");
  git(dir, "2026-12-06T05:20:00Z", "commit", "-q", "-m", "next feature");
  return log;
}

test("req-001-merged-skip: a merged log skips checks 10 and 13 and says so", (t) => {
  const r = runScript("scripts/build-log-check.mjs", [repo(t, true)]);
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /checks 10 and 13 skipped: the log holds a Merged: line/);
  assert.match(r.stdout, /build-log-check: clean/);
});

test("req-001-merged-skip: a log with no Merged: line keeps check 13", (t) => {
  const r = runScript("scripts/build-log-check.mjs", [repo(t, false, "plan/current/build-log.md")]);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Early Complete: P4/);
  assert.doesNotMatch(r.stdout, /skipped/);
});

// An archive that one commit added, as a squash leaves it, holds none of the run's
// own artefact commits. A later run's commits must not count (ADR-0064).
test("req-003-archive-commit-range: a squashed archive ignores later runs", (t) => {
  const r = runScript("scripts/build-log-check.mjs", [repo(t, false)]);
  assert.equal(r.status, 0, r.stdout);
  assert.doesNotMatch(r.stdout, /Early Complete/);
});

// A run with no P1 artefact commit, archived by a rename, then a later run that
// commits plan/current/risk-register.md. The check reads only the run's own range.
test("req-003-archive-commit-range: an archived log reads only its own commits", (t) => {
  const dir = tempDir(t);
  const current = join(dir, "plan/current/build-log.md");
  const phase = (args, clock) => runScript("scripts/build-log-phase.mjs", [...args, "--log", current], { env: { RAVINTIO_MARK_CLOCK: clock } });
  phase(["init", "0000999-demo"], "2026-12-06T05:00:00Z");
  for (let n = 0; n < 5; n++) {
    phase(["open", String(n), "--skills", "s"], `2026-12-06T05:0${n}:00Z`);
    if (n < 4) phase(["close", String(n)], `2026-12-06T05:0${n}:30Z`);
  }
  assert.equal(phase(["summary", "--self-corrections", "0"], "2026-12-06T05:05:00Z").status, 0);
  git(dir, "2026-12-06T05:05:30Z", "init", "-q", "-b", "main");
  git(dir, "2026-12-06T05:05:30Z", "add", ".");
  git(dir, "2026-12-06T05:05:30Z", "commit", "-q", "-m", "run");
  mkdirSync(join(dir, "plan/_archive/0000999-demo"), { recursive: true });
  git(dir, "2026-12-06T05:06:00Z", "mv", "plan/current/build-log.md", "plan/_archive/0000999-demo/build-log.md");
  git(dir, "2026-12-06T05:06:00Z", "commit", "-q", "-m", "archive");
  mkdirSync(join(dir, "plan/current"), { recursive: true });
  writeFileSync(join(dir, "plan/current/risk-register.md"), "# Risks\n");
  git(dir, "2026-12-06T06:00:00Z", "add", ".");
  git(dir, "2026-12-06T06:00:00Z", "commit", "-q", "-m", "next run");
  const r = runScript("scripts/build-log-check.mjs", [join(dir, "plan/_archive/0000999-demo/build-log.md")]);
  assert.equal(r.status, 0, r.stdout);
  assert.doesNotMatch(r.stdout, /Early Complete/);
});

// The fixture logs always run. Archived logs join them once the repo ships a feature.
test("req-001-merged-skip: every archived log passes the check", () => {
  const fixtures = join(PACK, "tests/fixtures");
  const archive = join(ROOT, "plan/_archive");
  const archived = existsSync(archive) ? readdirSync(archive).map((d) => join(archive, d, "build-log.md")) : [];
  const logs = [...readdirSync(fixtures).filter((f) => f.endsWith("build-log.md")).map((f) => join(fixtures, f)), ...archived]
    .filter((f) => existsSync(f));
  assert.ok(logs.length > 0, "the check has logs to read");
  for (const log of logs) {
    const r = runScript("scripts/build-log-check.mjs", [log]);
    assert.equal(r.status, 0, `${log}\n${r.stdout}`);
  }
});

test("req-002-review-rule: workflow review check 3 runs the log check", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-workflow-review/SKILL.md"), "utf8");
  const at = t.indexOf("3. **Times.**");
  assert.ok(at >= 0, "the skill has check 3");
  assert.match(t.slice(at, t.indexOf("\n", at)), /build-log-check\.mjs/);
});
