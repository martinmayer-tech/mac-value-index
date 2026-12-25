// req-001-ship-draft and req-002-pr-request: ship-draft.mjs drafts the P4 records
// from a like run and writes the PR request with its checks (0000079, ADR-0065).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

const OLD = "0000004-demo-run-2";
const NEW = "0000009-demo-run-3";
const LIKE = `plan/_archive/${OLD}-2026-12-01`;
const CLOCK = { RAVINTIO_MARK_CLOCK: "2026-12-05T10:00:00Z" };

const CHANGELOG = (id, pr) => `# Changelog (${id}, 01 Dec 2026)

**Feature:** Demo run
**Version:** 0.5.0
**PR:** ${pr}

## What changed

- One line in the meter doc.

## Why

The goal asks for a re-measure after 0000002.

## Deviations

None.

## Validation results

- Full suite: 10 passed, 0 failed.

## Skipped phases

None
`;

const REPORT = (id) => `# Build report - ${id}

## Phases

| Phase | Agents |
|-------|--------|
| P0 Discovery | 0 |

# Build report - ${id}

## Parallelism

- Every unit ran inline.

## Stops

Stops: none

## Workflow governance

| Metric | Value |
|--------|-------|
| Rework loops | 0 |

Breaches: 0.

## Dispatch by class and tier

| Class | Tier |
|-------|------|
`;

function repo(t) {
  const dir = tempDir(t);
  mkdirSync(join(dir, LIKE), { recursive: true });
  mkdirSync(join(dir, "plan/changelog"), { recursive: true });
  mkdirSync(join(dir, "plan/current"), { recursive: true });
  writeFileSync(join(dir, LIKE, "build-report.md"), REPORT(OLD));
  writeFileSync(join(dir, `plan/changelog/${OLD}-2026-12-01.md`), CHANGELOG(OLD, "[#3](https://example.invalid/3)"));
  writeFileSync(join(dir, "plan/current/design.md"), `# Design - ${NEW}\n\n- Version: 0.7.0 to 0.8.0 (minor)\n`);
  return dir;
}

const draft = (dir) => runScript("scripts/ship-draft.mjs", [NEW, "--from", LIKE], { cwd: dir, env: CLOCK });

test("req-001-ship-draft: the changelog draft holds the new id, version, date, and a pending PR", (t) => {
  const dir = repo(t);
  const r = draft(dir);
  assert.equal(r.status, 0, r.stderr);
  const log = readFileSync(join(dir, `plan/changelog/${NEW}-2026-12-05.md`), "utf8");
  assert.match(log, /^# Changelog \(0000009-demo-run-3, 05 Dec 2026\)$/m);
  assert.match(log, /^\*\*Version:\*\* 0\.8\.0$/m);
  assert.match(log, /^\*\*PR:\*\* pending\. The north-star skill sets the link in its post-merge commit$/m);
  assert.doesNotMatch(log, /0000004|#3/);
});

test("req-001-ship-draft: the build report draft holds the agent sections only", (t) => {
  const dir = repo(t);
  assert.equal(draft(dir).status, 0);
  const report = readFileSync(join(dir, "plan/current/build-report.md"), "utf8");
  assert.match(report, /^# Build report - 0000009-demo-run-3$/m);
  assert.match(report, /## Parallelism/);
  assert.doesNotMatch(report, /## Phases|## Workflow governance|## Dispatch/);
});

test("req-001-ship-draft: an existing file stays, and a line naming another id gets a Review line", (t) => {
  const dir = repo(t);
  writeFileSync(join(dir, "plan/current/build-report.md"), "# mine\n");
  const r = draft(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(join(dir, "plan/current/build-report.md"), "utf8"), "# mine\n");
  assert.match(r.stdout, /kept plan\/current\/build-report\.md/);
  assert.match(r.stdout, /Review: plan\/changelog\/0000009-demo-run-3-2026-12-05\.md:\d+: .*0000002/);
});

// The PR mode reads this run's archive and changelog.
function shipped(t, extra = "") {
  const dir = tempDir(t);
  const archive = `plan/_archive/${NEW}-2026-12-05`;
  mkdirSync(join(dir, archive), { recursive: true });
  mkdirSync(join(dir, "plan/changelog"), { recursive: true });
  writeFileSync(join(dir, archive, "build-report.md"), REPORT(NEW));
  writeFileSync(join(dir, archive, "acceptance-evidence.md"), `# Acceptance evidence - ${NEW}\n\n## Checks\n\n| Check | Result |\n|---|---|\n| Suite | 10 passed |\n`);
  // The extra line lands in What changed, which the body carries.
  const log = CHANGELOG(NEW, "pending").replace("- One line in the meter doc.\n", `- One line in the meter doc.\n${extra}`);
  writeFileSync(join(dir, `plan/changelog/${NEW}-2026-12-05.md`), log);
  return dir;
}

const pr = (dir) => runScript("scripts/ship-draft.mjs", [NEW, "--pr", "out/pr.json", "--title", "the tenth demo run", "--head", "feat/x"], { cwd: dir });

test("req-002-pr-request: the request holds the title, head, base, and every body section", (t) => {
  const dir = shipped(t);
  const r = pr(dir);
  assert.equal(r.status, 0, r.stderr);
  const req = JSON.parse(readFileSync(join(dir, "out/pr.json"), "utf8"));
  assert.equal(req.title, "0000009: the tenth demo run");
  assert.equal(req.head, "feat/x");
  assert.equal(req.base, "main");
  for (const h of ["## Summary", "## Why", "## Validation", "## Acceptance evidence", "## Workflow governance"]) {
    assert.ok(req.body.includes(h), `body lacks ${h}`);
  }
  assert.match(req.body, /One line in the meter doc/);
  assert.match(req.body, /\| Suite \| 10 passed \|/);
  assert.doesNotMatch(req.body, /# Acceptance evidence - |## Dispatch/);
  assert.match(r.stdout, /gh api repos\/\{owner\}\/\{repo\}\/pulls --input out\/pr\.json/);
});

test("req-002-pr-request: an attribution line stops the request", (t) => {
  const dir = shipped(t, "Co-Authored-By: Claude <noreply@anthropic.com>\n");
  const r = pr(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /attribution/);
  assert.equal(existsSync(join(dir, "out/pr.json")), false);
});

test("req-002-pr-request: a credential pattern stops the request and stays unprinted", (t) => {
  const token = "ghp_" + "a".repeat(36);
  const dir = shipped(t, `- token ${token}\n`);
  const r = pr(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /possible credential/);
  assert.doesNotMatch(r.stdout + r.stderr, /aaaaaaaa/);
  assert.equal(existsSync(join(dir, "out/pr.json")), false);
});

// req-003-ship-skill-text: ship names both modes (0000079, ADR-0065).
test("req-003-ship-skill-text: ship Step 1 and the request-file rule name the script", () => {
  const ship = readFileSync(join(PACK, "skills/ravintio-ship/SKILL.md"), "utf8");
  const step1 = ship.slice(ship.indexOf("### Step 1"), ship.indexOf("### Step 2"));
  assert.match(step1, /ship-draft\.mjs \{feature-id\} --from/);
  const rule = ship.slice(ship.indexOf("<!-- rule: shp-pr-request-file -->"), ship.indexOf("<!-- rule: rm-ship-option1-commands -->"));
  assert.match(rule, /ship-draft\.mjs \{feature-id\} --pr \{file\}/);
  assert.match(rule, /Write tool/);
  assert.match(rule, /pulls --input \{file\}/);
});

// 0000080 REQ-003: the changelog title comes from the roadmap row (ADR-0066).
test("req-003-ship-title: the Feature line holds the roadmap title", (t) => {
  const dir = repo(t);
  writeFileSync(join(dir, "plan/roadmap.md"), `| 33 | ${NEW} | Third demo run | x | active | - |\n`);
  assert.equal(draft(dir).status, 0);
  const log = readFileSync(join(dir, `plan/changelog/${NEW}-2026-12-05.md`), "utf8");
  assert.match(log, /^\*\*Feature:\*\* Third demo run$/m);
});

test("req-003-ship-title: with no roadmap row, a Review line names the Feature line", (t) => {
  const dir = repo(t);
  const r = draft(dir);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /^Review: plan\/changelog\/0000009-demo-run-3-2026-12-05\.md:3: \*\*Feature:\*\* Demo run$/m);
});
