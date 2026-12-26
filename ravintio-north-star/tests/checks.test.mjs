// req-003-self-confirmed-discovery, req-004-decision-records, req-001-north-star,
// req-006-continuous-loop: design confirmation, ADR decider, and resume findings.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { runHook, runScript, tempDir, PACK } from "./helpers.mjs";

const GATE = "hooks/enforcement/gate-write.mjs";
const CHECK = "hooks/enforcement/check-design.mjs";

const AGENT_LINE =
  "Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 05 DEC 2026 @ 08:00 PM UTC";
const HUMAN_LINE =
  "Human confirmed this design before proceeding: yes // Date and Time confirmed: 05 DEC 2026 @ 08:00 PM UTC";

function repoWithDesign(t, confirmation) {
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan", "current"), { recursive: true });
  writeFileSync(join(dir, "plan", "current", "feature-brief.md"), "# Brief\n");
  writeFileSync(
    join(dir, "plan", "current", "design.md"),
    `# Design\n\n## Component Paths\n- src/app/\n\n## Confirmation\n${confirmation}\n`,
  );
  return dir;
}

const write = (dir, rel) => ({ tool_name: "Write", cwd: dir, tool_input: { file_path: join(dir, rel) } });

test("req-003-self-confirmed-discovery: gate-write allows a write under an agent-confirmed design", (t) => {
  const dir = repoWithDesign(t, AGENT_LINE);
  assert.equal(runHook(GATE, write(dir, "src/app/x.js"), { cwd: dir }).status, 0);
});

test("req-003-self-confirmed-discovery: gate-write allows a write under a human-confirmed design", (t) => {
  const dir = repoWithDesign(t, HUMAN_LINE);
  assert.equal(runHook(GATE, write(dir, "src/app/x.js"), { cwd: dir }).status, 0);
});

for (const [name, line] of [
  ["no confirmation line", ""],
  ["the template placeholder", "Agent confirmed against plan/north-star.md: yes / no // Date and Time confirmed: {DD MMM YYYY}"],
  ["a no answer", "Agent confirmed against plan/north-star.md: no"],
]) {
  test(`req-003-self-confirmed-discovery: gate-write blocks code under ${name}`, (t) => {
    const dir = repoWithDesign(t, line);
    const r = runHook(GATE, write(dir, "src/app/x.js"), { cwd: dir });
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stdout + r.stderr, /not confirmed/);
  });
}

test("req-003-self-confirmed-discovery: gate-write still allows plan/ under an unconfirmed design", (t) => {
  const dir = repoWithDesign(t, "");
  assert.equal(runHook(GATE, write(dir, "plan/notes.md"), { cwd: dir }).status, 0);
});

test("req-003-self-confirmed-discovery: check-design passes an agent-confirmed design", (t) => {
  const dir = repoWithDesign(t, AGENT_LINE);
  const r = runHook(CHECK, { cwd: dir }, { cwd: dir });
  assert.equal(r.status, 0);
  assert.doesNotMatch(r.stdout, /not confirmed/);
});

test("req-003-self-confirmed-discovery: check-design warns on an unconfirmed design", (t) => {
  const dir = repoWithDesign(t, "");
  const r = runHook(CHECK, { cwd: dir }, { cwd: dir });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /not confirmed/);
});

test("req-003-self-confirmed-discovery: design template carries the agent line", () => {
  const t = readFileSync(join(PACK, "templates/design.template.md"), "utf8");
  assert.match(t, /^Agent confirmed against plan\/north-star\.md: /m);
});

// ---- req-004: ADR decider -------------------------------------------------

function planDir(t, adrBody) {
  const dir = tempDir(t);
  const cur = join(dir, "plan", "current");
  mkdirSync(cur, { recursive: true });
  mkdirSync(join(dir, "docs", "adr"), { recursive: true });
  writeFileSync(join(cur, "design.md"), "# Design\n\n## Component Paths\n- src/app/\n");
  writeFileSync(join(cur, "feature-brief.md"), "# Brief\n");
  writeFileSync(join(dir, "docs", "adr", "0001-x.md"), adrBody);
  writeFileSync(join(cur, "scope.md"), "# Scope\n\nSee ADR-0001.\n");
  return cur;
}

test("req-004-decision-records: ADR template holds a Decided by field", () => {
  const t = readFileSync(join(PACK, "templates/adr.template.md"), "utf8");
  assert.match(t, /^\*\*Decided by:\*\* /m);
});

test("req-004-decision-records: consistency check flags an ADR with no Decided by", (t) => {
  const cur = planDir(t, "# ADR-0001 - X\n\n**Feature:** f\n");
  const r = runScript("scripts/consistency-check.mjs", [cur]);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /0001-x\.md.*Decided by/);
});

test("req-004-decision-records: consistency check passes an ADR with Decided by", (t) => {
  const cur = planDir(t, "# ADR-0001 - X\n\n**Decided by:** agent\n");
  const r = runScript("scripts/consistency-check.mjs", [cur]);
  assert.doesNotMatch(r.stdout, /Decided by/);
});

// ---- req-001 and req-006: resume findings ---------------------------------

function repoForResume(t, northStar, roadmap) {
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan", "backlog"), { recursive: true });
  if (northStar !== null) writeFileSync(join(dir, "plan", "north-star.md"), northStar);
  if (roadmap !== null) writeFileSync(join(dir, "plan", "roadmap.md"), roadmap);
  return dir;
}

const NS = (status) => `---\ntitle: "North Star"\nstatus: "${status}"\n---\n# North Star\n\n## Goal\n\nA webhook demo.\n`;
const ROADMAP =
  "# Roadmap\n\n| Order | Feature id | Title | Outcome towards the north star | Status | PR |\n" +
  "|---|---|---|---|---|---|\n" +
  "| 1 | 0000002-skeleton | Skeleton | runs | shipped | #1 |\n" +
  "| 2 | 0000003-send | Send | sends | planned | - |\n";

const resume = (dir) => runScript("scripts/resume-detect.mjs", [], { cwd: dir }).stdout;

test("req-001-north-star: resume detection asks for a missing north star", (t) => {
  assert.match(resume(repoForResume(t, null, null)), /north star missing/);
});

test("req-001-north-star: resume detection asks for an empty north star", (t) => {
  assert.match(resume(repoForResume(t, "", null)), /north star missing/);
});

test("req-006-continuous-loop: resume detection reports the next feature", (t) => {
  const out = resume(repoForResume(t, NS("active"), ROADMAP));
  assert.match(out, /north star active/);
  assert.match(out, /0000003-send/);
});

test("req-006-continuous-loop: resume detection reports a missing roadmap", (t) => {
  assert.match(resume(repoForResume(t, NS("active"), null)), /no roadmap/);
});

test("req-006-continuous-loop: an achieved north star reports no next feature", (t) => {
  const out = resume(repoForResume(t, NS("achieved"), ROADMAP));
  assert.match(out, /north star achieved/);
  assert.doesNotMatch(out, /0000003-send/);
});

// ---- req-001-none-docs-unit: check 10 accepts a none living docs unit -----

function concurrencyPlan(t, row) {
  const dir = tempDir(t);
  const cur = join(dir, "plan", "current");
  mkdirSync(cur, { recursive: true });
  writeFileSync(
    join(cur, "execution-plan.md"),
    [
      "# Execution plan",
      "",
      "## Concurrency plan",
      "",
      "| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |",
      "| --- | --- | --- | --- | --- | --- |",
      row,
      "",
    ].join("\n"),
  );
  return cur;
}

const NO_DOCS_UNIT = /Concurrency plan has no living docs unit/;

test("req-001-none-docs-unit: check 10 passes a living docs unit that writes none", (t) => {
  const cur = concurrencyPlan(t, "| U1 (living docs) | none | none | 1 | The only unit | none |");
  const r = runScript("scripts/consistency-check.mjs", [cur]);
  assert.doesNotMatch(r.stdout, NO_DOCS_UNIT);
});

test("req-001-none-docs-unit: check 10 passes a living docs unit whose Writes cell is backticked none", (t) => {
  const cur = concurrencyPlan(t, "| U1 (living docs) | none | `none` | 1 | The only unit | none |");
  const r = runScript("scripts/consistency-check.mjs", [cur]);
  assert.doesNotMatch(r.stdout, NO_DOCS_UNIT);
});

test("req-001-none-docs-unit: check 10 still flags a plan with no docs unit and no docs write", (t) => {
  const cur = concurrencyPlan(t, "| U1 | none | `src/app.js` | 1 | The only unit | none |");
  const r = runScript("scripts/consistency-check.mjs", [cur]);
  assert.match(r.stdout, NO_DOCS_UNIT);
});
