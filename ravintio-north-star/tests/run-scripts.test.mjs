// req-001-run-start, req-002-run-archive, and req-003-rules: pack scripts start and
// archive each run, and the rules name them (feature 0000041).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

const FID = "0000999-demo";
const ROADMAP = (status, other = "planned") => `# Roadmap

## Features

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000998-old | Old | Done | ${other} | - |
| 2 | ${FID} | Demo | A demo | ${status} | - |

## Change log

- 2026-12-06T05:00:00Z: roadmap written from the north star.
`;

function repo(t, { status = "planned", other = "shipped", speed = "fast" } = {}) {
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan"), { recursive: true });
  writeFileSync(join(dir, "plan/north-star.md"), `---\ntitle: "North Star"\nstatus: "active"\nspeed: "${speed}"\n---\n# North Star\n`);
  writeFileSync(join(dir, "plan/roadmap.md"), ROADMAP(status, other));
  writeFileSync(join(dir, "product.yml"), `id: "x"\nbaselineCommand: "node --test"\n`);
  return dir;
}

const start = (dir, args = [FID], clock = "2026-12-06T06:00:00Z", sessionId = "") =>
  runScript("scripts/run-start.mjs", args, { cwd: dir, env: { RAVINTIO_MARK_CLOCK: clock, CLAUDE_CODE_SESSION_ID: sessionId } });

const snapshot = (dir) => ["plan/roadmap.md", "plan/.orchestrator-active", "plan/.run-speed", "plan/current/build-log.md"]
  .map((f) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : null));

test("req-001-run-start: the script sets the row, writes the sentinels, and opens P0", (t) => {
  const dir = repo(t);
  writeFileSync(join(dir, "plan/.run-mode"), "x\n");
  const r = start(dir);
  assert.equal(r.status, 0, r.stderr);
  const roadmap = readFileSync(join(dir, "plan/roadmap.md"), "utf8");
  assert.match(roadmap, new RegExp(`\\| 2 \\| ${FID} \\| Demo \\| A demo \\| active \\| - \\|`));
  assert.match(roadmap, new RegExp(`- 2026-12-06T06:00:00Z: ${FID} set to active \\(first planned row\\)\\.\\n$`));
  assert.equal(readFileSync(join(dir, "plan/.orchestrator-active"), "utf8").trim(), FID);
  assert.equal(readFileSync(join(dir, "plan/.orchestrator-ack"), "utf8").trim(), "2026-12-06T06:00:00Z");
  assert.equal(readFileSync(join(dir, "plan/.run-speed"), "utf8").trim(), "fast");
  assert.equal(existsSync(join(dir, "plan/.run-mode")), false);
  const log = readFileSync(join(dir, "plan/current/build-log.md"), "utf8");
  assert.match(log, /\| Run speed \| `fast` \|/);
  assert.match(log, /### P0: Discovery\n\n\| Field \| Value \|\n\|-------\|-------\|\n\| Start \| `2026-12-06T06:00:00Z` \|/);
  assert.match(log, /\| End \| `pending` \|/);
  assert.match(r.stdout, /clean-clone-test\.mjs -- sh -c "node --test"/);
  assert.match(r.stdout, /plan\/roadmap\.md/);
});

// 0000059 ADR-0049: the ack holds the session id when the environment gives a valid one.
test("req-001-ack-session-id: a valid CLAUDE_CODE_SESSION_ID goes to the ack", (t) => {
  const dir = repo(t);
  const id = "df55e41f-805b-48b1-a432-0b5fd68ec486";
  const r = start(dir, [FID], "2026-12-06T06:00:00Z", id);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(join(dir, "plan/.orchestrator-ack"), "utf8"), `${id}\n`);
});

test("req-001-ack-session-id: an empty or malformed id falls back to the run time", (t) => {
  for (const bad of ["", "a b", "x\ny", "../etc", "a".repeat(81)]) {
    const dir = repo(t);
    const r = start(dir, [FID], "2026-12-06T06:00:00Z", bad);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(join(dir, "plan/.orchestrator-ack"), "utf8"), "2026-12-06T06:00:00Z\n", JSON.stringify(bad));
  }
});

test("req-001-run-start: each refusal exits 2 and changes no file", (t) => {
  const cases = [
    [{ }, ["0000777-none"], "a feature id with no row"],
    [{ status: "shipped" }, [FID], "a row that is not planned"],
    [{ other: "active" }, [FID], "another active row"],
    [{ }, [], "no feature id"],
    [{ }, ["../x"], "a malformed feature id"],
  ];
  for (const [opts, args, why] of cases) {
    const dir = repo(t, opts);
    const before = snapshot(dir);
    const r = start(dir, args);
    assert.equal(r.status, 2, `${why}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, /^run-start: /, why);
    assert.deepEqual(snapshot(dir), before, why);
  }
  const dir = repo(t);
  mkdirSync(join(dir, "plan/current"));
  const before = snapshot(dir);
  assert.equal(start(dir).status, 2, "an existing plan/current/");
  assert.deepEqual(snapshot(dir), before);
});

const SECTIONS = "## Parallelism\n\n- One agent ran inline.\n\n## Self-corrections\n\n- None.\n";

// A run with a closed log, made by the pack scripts so it passes build-log-check.mjs.
function finishedRun(t, { report = true } = {}) {
  const dir = repo(t);
  assert.equal(start(dir).status, 0);
  const phase = (args, clock) => {
    const r = runScript("scripts/build-log-phase.mjs", args, { cwd: dir, env: { RAVINTIO_MARK_CLOCK: clock } });
    assert.equal(r.status, 0, r.stderr);
  };
  phase(["close", "0"], "2026-12-06T06:01:00Z");
  for (const n of [1, 2, 3, 4]) {
    phase(["open", String(n), "--skills", "s"], `2026-12-06T06:0${n}:00Z`);
    if (n < 4) phase(["close", String(n), "--agents", String(n), "--batches", "1"], `2026-12-06T06:0${n}:30Z`);
  }
  phase(["summary", "--self-corrections", "0"], "2026-12-06T06:05:00Z");
  writeFileSync(join(dir, "plan/current/notes.md"), "notes\n");
  if (report) writeFileSync(join(dir, "plan/current/build-report.md"), SECTIONS);
  return dir;
}

const archive = (dir, args = [FID]) =>
  runScript("scripts/run-archive.mjs", args, { cwd: dir, env: { RAVINTIO_MARK_CLOCK: "2026-12-06T07:00:00Z" } });

test("req-002-run-archive: the script writes the report, archives the run, and clears the sentinels", (t) => {
  const dir = finishedRun(t);
  const r = archive(dir);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = join(dir, `plan/_archive/${FID}-2026-12-06`);
  assert.deepEqual(readdirSync(out).sort(), ["build-log.md", "build-report.md", "notes.md"]);
  const rep = readFileSync(join(out, "build-report.md"), "utf8");
  assert.match(rep, new RegExp(`^# Build report - ${FID}\\n\\n\\*\\*Run speed:\\*\\* fast\\n\\n## Phases\\n`));
  assert.match(rep, /\| P0 Discovery \| 0 \| primary \| 1 \| 60 \| 0 \|/);
  assert.match(rep, /\| P2 Implement \| 2 \| primary \| 0 \| 30 \| 1 \|/);
  assert.match(rep, /\| P4 Ship \| 0 \| primary \| 1 \| 60 \| 0 \|/);
  assert.ok(rep.indexOf("## Parallelism") > rep.indexOf("## Phases"));
  assert.ok(rep.indexOf("## Workflow governance") > rep.indexOf("## Self-corrections"));
  assert.match(rep, /## Dispatch by class and tier/);
  for (const gone of ["plan/current", "plan/.orchestrator-active", "plan/.orchestrator-ack", "plan/.run-speed"]) {
    assert.equal(existsSync(join(dir, gone)), false, gone);
  }
  assert.match(r.stdout, new RegExp(`git add -A plan/_archive/${FID}-2026-12-06 plan/current plan/\\.orchestrator-active plan/\\.orchestrator-ack`));
});

test("req-002-run-archive: a second run on the same date takes the -2 folder", (t) => {
  const dir = finishedRun(t);
  mkdirSync(join(dir, `plan/_archive/${FID}-2026-12-06`), { recursive: true });
  const r = archive(dir);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(dir, `plan/_archive/${FID}-2026-12-06-2/build-report.md`)));
});

test("req-002-run-archive: each refusal exits 2 and changes no file", (t) => {
  const listing = (dir) => JSON.stringify([readdirSync(join(dir, "plan")).sort(), existsSync(join(dir, "plan/current")) ? readdirSync(join(dir, "plan/current")).sort() : null]);
  const noReport = finishedRun(t, { report: false });
  const badLog = finishedRun(t);
  const log = join(badLog, "plan/current/build-log.md");
  writeFileSync(log, readFileSync(log, "utf8").replace(/- Complete: P2 .*\n/, ""));
  for (const [dir, args, why] of [[noReport, [FID], "no build-report.md"], [badLog, [FID], "a log that fails the check"], [repo(t), [FID], "no plan/current/"], [noReport, ["0000777-other"], "another feature id"]]) {
    const before = listing(dir);
    const r = archive(dir, args);
    assert.equal(r.status, 2, `${why}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, /^run-archive: /, why);
    assert.equal(listing(dir), before, why);
  }
});

const read = (p) => readFileSync(join(PACK, p), "utf8");
const after = (text, start, end) => {
  const at = text.indexOf(start);
  assert.ok(at >= 0, `missing ${start}`);
  const stop = text.indexOf(end, at + start.length);
  return text.slice(at, stop < 0 ? undefined : stop);
};

test("req-003-rules: the P0 start rules, ship Steps 5 and 6, and the template name the scripts", () => {
  const p0 = read("skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md");
  for (const id of ["p0-start-baseline", "p0-start-sentinel", "p0-start-build-log"]) {
    assert.match(after(p0, `<!-- rule: ${id} -->`, "<!-- rule:"), /run-start\.mjs/, id);
  }
  const ship = read("skills/ravintio-ship/SKILL.md");
  for (const [step, next] of [["### Step 5:", "### Step 6:"], ["### Step 6:", "### Step 7:"]]) {
    assert.match(after(ship, step, next), /run-archive\.mjs/, step);
  }
  const template = read("templates/build-log.template.md");
  assert.doesNotMatch(template, /Copy and fill in this block/);
  assert.match(after(template, "<!--", "-->"), /build-log-phase\.mjs/);
});

// 0000077 REQ-001: run-start prints the facts P0 needs (ADR-0062).
function factsRepo(t, fid, { version = '"0.4.0"', archives = [], backlog = [] } = {}) {
  const dir = repo(t);
  writeFileSync(join(dir, "plan/roadmap.md"), ROADMAP("planned").replaceAll(FID, fid));
  writeFileSync(join(dir, "product.yml"), `id: "x"\n${version ? `version: ${version}\n` : ""}baselineCommand: "node --test"\n`);
  for (const a of archives) {
    // An archive given as [name, start] gets a build log with that Pipeline start (0000080).
    const [name, start] = Array.isArray(a) ? a : [a];
    mkdirSync(join(dir, "plan/_archive", name), { recursive: true });
    if (start) writeFileSync(join(dir, "plan/_archive", name, "build-log.md"), `| Pipeline start | \`${start}\` |\n`);
  }
  for (const b of backlog) mkdirSync(join(dir, "plan/backlog", b), { recursive: true });
  return dir;
}

test("req-001-run-start-facts: run-start prints the version, last archive, backlog, and inbox", (t) => {
  const dir = factsRepo(t, FID, {
    archives: ["0000004-alpha-2026-12-01", "0000006-beta-2026-12-02"],
    backlog: ["0000011-open-item"],
  });
  const r = start(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Version: 0\.4\.0, next minor 0\.5\.0$/m);
  assert.match(r.stdout, /^Last archive: plan\/_archive\/0000006-beta-2026-12-02$/m);
  assert.match(r.stdout, /^Backlog: 0000011$/m);
  assert.match(r.stdout, /^Skills inbox: empty$/m);
  assert.doesNotMatch(r.stdout, /^Like run:/m);
});

test("req-001-run-start-facts: a matching archive prints the like run and the draft command", (t) => {
  const fid = "0000009-demo-run-3";
  const dir = factsRepo(t, fid, {
    archives: ["0000002-demo-run-2025-01-01", "0000004-demo-run-2-2026-12-01", "0000006-other-2026-12-02"],
  });
  const r = start(dir, [fid]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Like run: plan\/_archive\/0000004-demo-run-2-2026-12-01$/m);
  assert.match(r.stdout, /^Draft: node ravintio-north-star\/scripts\/p0-draft\.mjs 0000009-demo-run-3 --from plan\/_archive\/0000004-demo-run-2-2026-12-01$/m);
});

test("req-001-run-start-facts: missing facts print none and the start still succeeds", (t) => {
  const dir = factsRepo(t, FID, { version: "" });
  const r = start(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Version: none$/m);
  assert.match(r.stdout, /^Last archive: none$/m);
  assert.match(r.stdout, /^Backlog: none open$/m);
  assert.ok(r.stdout.trim().split("\n").length < 12, "run-start prints under 12 lines");
});

// 0000080 REQ-001: archives sort by their Pipeline start, not their id (ADR-0066).
test("req-001-archive-order: the last archive and the like run follow the start order", (t) => {
  const fid = "0000099-demo-run-4";
  const dir = factsRepo(t, fid, {
    archives: [
      ["0000010-demo-run-2-2026-12-10", "2026-12-10T04:00:00Z"],
      ["0000009-demo-run-3-2026-12-10", "2026-12-10T05:00:00Z"],
      ["0000011-other-2026-12-10", "2026-12-10T04:30:00Z"],
    ],
  });
  const r = start(dir, [fid]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Last archive: plan\/_archive\/0000009-demo-run-3-2026-12-10$/m);
  assert.match(r.stdout, /^Like run: plan\/_archive\/0000009-demo-run-3-2026-12-10$/m);
});

test("req-001-archive-order: an archive with no start sorts first and the facts still print", (t) => {
  const dir = factsRepo(t, FID, {
    archives: ["0000012-nolog-2026-12-10", ["0000005-early-2026-12-01", "2026-12-01T01:00:00Z"]],
  });
  const r = start(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Last archive: plan\/_archive\/0000005-early-2026-12-01$/m);
});

// 0000082 REQ-002: run-start names the phase form of the draft (ADR-0068).
test("req-002-phase-rules: run-start names --phase 1 and --phase 3 after the Draft line", (t) => {
  const fid = "0000009-demo-run-3";
  const dir = factsRepo(t, fid, { archives: ["0000004-demo-run-2-2026-12-01"] });
  const r = start(dir, [fid]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Draft P1 and P3: .*--phase 1.*--phase 3/m);
});

test("req-002-phase-rules: the plan and validate skills name the phase drafts", () => {
  for (const [skill, n] of [["ravintio-plan", 1], ["ravintio-validate-and-accept", 3]]) {
    const t = readFileSync(join(PACK, "skills", skill, "SKILL.md"), "utf8");
    assert.match(t, new RegExp(`p0-draft\\.mjs[^\\n]*--phase ${n}`), skill);
  }
});
