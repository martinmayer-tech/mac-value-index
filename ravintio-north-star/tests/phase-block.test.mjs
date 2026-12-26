// req-001-phase-blocks and req-002-rules: one pack script writes the build-log header,
// phase blocks, log lines, and the Summary, and the rules name it (feature 0000035).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

const SCRIPT = "scripts/build-log-phase.mjs";

function phase(log, args, clock) {
  return runScript(SCRIPT, [...args, "--log", log], { env: { RAVINTIO_MARK_CLOCK: clock } });
}

const NAMES = ["Discovery", "Plan", "Implement", "Validate and Accept", "Ship"];

test("req-001-phase-blocks: init, open, line, and close write the header and an exact block", (t) => {
  const log = join(tempDir(t), "build-log.md");
  let r = phase(log, ["init", "0000999-demo", "--speed", "fast"], "2026-12-06T05:00:00Z");
  assert.equal(r.status, 0, r.stderr);
  let text = readFileSync(log, "utf8");
  assert.match(text, /^# Build Log - 0000999-demo$/m);
  assert.match(text, /\| Feature ID \| `0000999-demo` \|/);
  assert.match(text, /\| Pipeline start \| `2026-12-06T05:00:00Z` \|/);
  assert.match(text, /\| Run speed \| `fast` \|/);
  assert.match(text, /^## Phase Log$/m);

  r = phase(log, ["open", "0", "--skills", "ravintio-orchestrator"], "2026-12-06T05:00:05Z");
  assert.equal(r.status, 0, r.stderr);
  r = phase(log, ["line", "Track: light."], "2026-12-06T05:00:30Z");
  assert.equal(r.status, 0, r.stderr);
  r = phase(log, ["close", "0", "--agents", "2"], "2026-12-06T05:02:10Z");
  assert.equal(r.status, 0, r.stderr);
  text = readFileSync(log, "utf8");
  const block = text.slice(text.indexOf("### P0: Discovery"));
  assert.match(block, /\| Start \| `2026-12-06T05:00:05Z` \|/);
  assert.match(block, /\| End \| `2026-12-06T05:02:10Z` \|/);
  assert.match(block, /\| Wall clock \| `2` \|/);
  assert.match(block, /\| Wall clock \(s\) \| `125` \|/);
  assert.match(block, /\| Skills loaded \| ravintio-orchestrator \|/);
  assert.match(block, /\| Agents spawned \| `2` \|/);
  assert.match(block, /- Track: light\. \(2026-12-06T05:00:30Z\)\n- Complete: P0 \(2026-12-06T05:02:10Z\)/);
});

test("req-001-phase-blocks: the block rows match the template rows", (t) => {
  const tpl = readFileSync(join(PACK, "templates/build-log.template.md"), "utf8");
  const p0 = tpl.slice(tpl.indexOf("### P0: Discovery"), tpl.indexOf("\n---\n", tpl.indexOf("### P0: Discovery")));
  const want = [...p0.matchAll(/^\| ([^|]+?) \|/gm)].map((m) => m[1]).filter((f) => f !== "Field" && !/^-+$/.test(f));
  const log = join(tempDir(t), "build-log.md");
  phase(log, ["init", "0000999-demo"], "2026-12-06T05:00:00Z");
  phase(log, ["open", "0", "--skills", "x"], "2026-12-06T05:00:01Z");
  const text = readFileSync(log, "utf8");
  const got = [...text.slice(text.indexOf("### P0:")).matchAll(/^\| ([^|]+?) \|/gm)].map((m) => m[1]).filter((f) => f !== "Field" && !/^-+$/.test(f));
  assert.deepEqual(got, want);
});

test("req-001-phase-blocks: summary closes P4 and a full script-written log passes the check", (t) => {
  const log = join(tempDir(t), "build-log.md");
  phase(log, ["init", "0000999-demo"], "2026-12-06T05:00:00Z");
  for (let n = 0; n < 5; n++) {
    const r = phase(log, ["open", String(n), "--skills", "s", ...(n === 2 ? ["--tier", "cheaper"] : [])], `2026-12-06T05:0${n}:00Z`);
    assert.equal(r.status, 0, r.stderr);
    if (n < 4) {
      const c = phase(log, ["close", String(n), ...(n === 2 ? ["--agents", "3", "--batches", "1"] : [])], `2026-12-06T05:0${n}:40Z`);
      assert.equal(c.status, 0, c.stderr);
    }
  }
  const r = phase(log, ["summary", "--self-corrections", "1"], "2026-12-06T05:05:30Z");
  assert.equal(r.status, 0, r.stderr);
  const text = readFileSync(log, "utf8");
  const p4 = text.slice(text.indexOf("### P4: Ship"), text.indexOf("## Summary"));
  assert.match(p4, /\| End \| `2026-12-06T05:05:30Z` \|/);
  assert.match(p4, /\| Wall clock \(s\) \| `90` \|/);
  assert.match(p4, /- Complete: P4 \(2026-12-06T05:05:30Z\)/);
  assert.match(text, /\| Total phases completed \| `5` \|/);
  assert.match(text, /\| Total wall clock \| `5` \|/);
  assert.match(text, /\| Total wall clock \(s\) \| `330` \|/);
  assert.match(text, /\| Total agents spawned \| `3` \|/);
  assert.match(text, /\| Phases using parallelism \| `1` \|/);
  assert.match(text, /\| Primary tier agent calls \| `0` \|/);
  assert.match(text, /\| Cheaper tier agent calls \| `3` \|/);
  assert.match(text, /\| Self-corrections \| `1` \|/);
  assert.match(text, /\| Phases skipped \| `none` \|/);
  for (const name of NAMES) assert.match(text, new RegExp(`### P\\d: ${name}`));
  const check = runScript("scripts/build-log-check.mjs", [log]);
  assert.equal(check.status, 0, check.stdout + check.stderr);
});

test("req-001-phase-blocks: each refusal exits 2 and leaves the log as it was", (t) => {
  const dir = tempDir(t);
  const log = join(dir, "build-log.md");
  assert.equal(phase(log, ["open", "0", "--skills", "x"], "2026-12-06T05:00:00Z").status, 2, "no log");
  assert.equal(existsSync(log), false);
  phase(log, ["init", "0000999-demo"], "2026-12-06T05:00:00Z");
  phase(log, ["open", "0", "--skills", "x"], "2026-12-06T05:00:01Z");
  const before = readFileSync(log, "utf8");
  const cases = [
    [["init", "0000999-demo"], "an existing log"],
    [["open", "1", "--skills", "x"], "another open block"],
    [["open", "5", "--skills", "x"], "a phase outside 0 to 4"],
    [["close", "1"], "a missing block"],
    [["line", "two\nlines"], "a line break"],
    [["summary", "--self-corrections", "0"], "P4 not open"],
    [["close", "0", "--agents", "x"], "a count that is not a whole number"],
    [["open", "0"], "a missing --skills"],
    [["dance"], "an unknown command"],
  ];
  for (const [args, why] of cases) {
    const r = phase(log, args, "2026-12-06T05:00:09Z");
    assert.equal(r.status, 2, `${why}: ${r.stderr}`);
    assert.match(r.stderr, /^build-log-phase: /, why);
    assert.equal(readFileSync(log, "utf8"), before, why);
  }
  assert.equal(phase(log, ["line", "x"], "05:00").status, 2, "a malformed test clock");
  phase(log, ["close", "0"], "2026-12-06T05:00:20Z");
  const closed = readFileSync(log, "utf8");
  assert.equal(phase(log, ["close", "0"], "2026-12-06T05:00:30Z").status, 2, "a closed block");
  assert.equal(phase(log, ["open", "0", "--skills", "x"], "2026-12-06T05:00:30Z").status, 2, "a second block for P0");
  assert.equal(readFileSync(log, "utf8"), closed);
});

function rule(file, id) {
  const t = readFileSync(join(PACK, file), "utf8");
  const start = t.indexOf(`<!-- rule: ${id} -->`);
  assert.ok(start >= 0, `${file} has rule ${id}`);
  const end = t.indexOf("\n", start);
  return t.slice(start, end < 0 ? undefined : end);
}

test("req-002-rules: the P0 start, phase, and ship rules name the script commands", () => {
  const ref = "skills/ravintio-orchestrator/references/";
  const p0 = rule(`${ref}orchestrator-p0-start-actions.md`, "p0-start-build-log");
  assert.match(p0, /build-log-phase\.mjs init/);
  assert.match(p0, /open 0/);
  assert.match(rule(`${ref}orchestrator-phase-invocation.md`, "phase-build-log-first"), /build-log-phase\.mjs open/);
  assert.match(rule(`${ref}orchestrator-phase-invocation.md`, "phase-close-block"), /build-log-phase\.mjs next/);
  const ship = readFileSync(join(PACK, "skills/ravintio-ship/SKILL.md"), "utf8");
  const at = ship.indexOf("Fill the Summary table");
  assert.ok(at >= 0, "ship Step 3 has the Summary paragraph");
  assert.match(ship.slice(at, ship.indexOf("\n\n", at)), /build-log-phase\.mjs summary/);
});

test("req-003-init-folder: init creates a missing log folder", (t) => {
  const log = join(tempDir(t), "plan", "current", "build-log.md");
  const r = phase(log, ["init", "0000999-demo"], "2026-12-06T05:00:00Z");
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(log, "utf8"), /^# Build Log - 0000999-demo$/m);
});

test("req-001-line-check: a 30-word line breaks sentence-length, exits 2, and leaves the log byte-identical", (t) => {
  const log = join(tempDir(t), "build-log.md");
  assert.equal(phase(log, ["init", "0000999-demo"], "2026-12-06T05:00:00Z").status, 0);
  assert.equal(phase(log, ["open", "0", "--skills", "x"], "2026-12-06T05:00:01Z").status, 0);
  const before = readFileSync(log, "utf8");
  const longLine = `${Array(30).fill("plain").join(" ")}.`;
  const r = phase(log, ["line", longLine], "2026-12-06T05:00:09Z");
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stderr, /sentence-length/);
  assert.equal(readFileSync(log, "utf8"), before);
});

// 0000077 REQ-003: the usage names the argument form of each command (ADR-0062).
test("req-003-phase-usage: an unknown or missing command prints each argument form", (t) => {
  const dir = tempDir(t);
  for (const args of [["dance"], []]) {
    const r = runScript("scripts/build-log-phase.mjs", args, { cwd: dir });
    assert.equal(r.status, 2);
    assert.equal(r.stderr.trim().split("\n").length, 1, "one stderr line");
    for (const form of ["init <feature-id>", "open <n> --skills", "close <n>", "line <text>", "summary --self-corrections"]) {
      assert.ok(r.stderr.includes(form), `the usage names ${form}`);
    }
  }
});

// 0000081 REQ-001: confirm writes the design stamp in any locale (ADR-0067).
function confirmRepo(t, design = "# Design\n\n## Confirmation\n") {
  const dir = tempDir(t);
  const log = join(dir, "build-log.md");
  assert.equal(phase(log, ["init", "0000009-demo"], "2026-12-10T17:00:00Z").status, 0);
  assert.equal(phase(log, ["open", "0", "--skills", "ravintio-orchestrator"], "2026-12-10T17:00:00Z").status, 0);
  if (design !== null) writeFileSync(join(dir, "design.md"), design);
  return { dir, log, design: join(dir, "design.md") };
}

test("req-001-confirm-stamp: confirm writes the stamp and the confirmed line", (t) => {
  const { log, design } = confirmRepo(t);
  const r = runScript(SCRIPT, ["confirm", "--design", design, "--log", log], { env: { RAVINTIO_MARK_CLOCK: "2026-12-10T17:05:00Z", LC_ALL: "fi_FI.UTF-8", LANG: "fi_FI.UTF-8" } });
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(design, "utf8"), /\nAgent confirmed against plan\/north-star\.md: yes \/\/ Date and Time confirmed: 10 Dec 2026 @ 05:05 PM UTC\n$/);
  assert.match(readFileSync(log, "utf8"), /^- Design confirmed: agent \(2026-12-10T17:05:00Z\)$/m);
  const am = confirmRepo(t);
  assert.equal(runScript(SCRIPT, ["confirm", "--design", am.design, "--log", am.log], { env: { RAVINTIO_MARK_CLOCK: "2026-12-10T00:07:00Z" } }).status, 0);
  assert.match(readFileSync(am.design, "utf8"), /@ 12:07 AM UTC\n$/);
});

test("req-001-confirm-stamp: confirm refuses with no design or a confirmed one and writes nothing", (t) => {
  for (const design of [null, "# Design\n\nAgent confirmed against plan/north-star.md: yes // Date and Time confirmed: 1 Dec 2026 @ 01:00 AM UTC\n"]) {
    const repo = confirmRepo(t, design);
    const before = readFileSync(repo.log, "utf8");
    const r = phase(repo.log, ["confirm", "--design", repo.design], "2026-12-10T17:05:00Z");
    assert.equal(r.status, 2);
    assert.equal(readFileSync(repo.log, "utf8"), before);
  }
});

test("req-001-confirm-stamp: the P0 gate rule names the confirm command", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-orchestrator/references/orchestrator-p0-gate.md"), "utf8");
  const start = t.indexOf("<!-- rule: p0-gate-agent-confirm -->");
  assert.match(t.slice(start, t.indexOf("<!-- rule:", start + 10)), /build-log-phase\.mjs confirm/);
});

// 0000083 REQ-001: next closes one phase and opens the next (ADR-0069).
function nextLog(t) {
  const dir = tempDir(t);
  const log = join(dir, "build-log.md");
  assert.equal(phase(log, ["init", "0000009-demo"], "2026-12-10T17:00:00Z").status, 0);
  assert.equal(phase(log, ["open", "0", "--skills", "a"], "2026-12-10T17:00:00Z").status, 0);
  assert.equal(phase(log, ["close", "0"], "2026-12-10T17:01:00Z").status, 0);
  assert.equal(phase(log, ["open", "1", "--skills", "ravintio-plan"], "2026-12-10T17:01:00Z").status, 0);
  return log;
}

test("req-001-phase-next: next closes P1 with its counts and opens P2 at the same time", (t) => {
  const log = nextLog(t);
  const r = phase(log, ["next", "1", "--skills", "ravintio-implement", "--agents", "2", "--tier", "cheaper"], "2026-12-10T17:05:00Z");
  assert.equal(r.status, 0, r.stderr);
  const text = readFileSync(log, "utf8");
  const p1 = text.slice(text.indexOf("### P1:"), text.indexOf("### P2:"));
  assert.match(p1, /\| End \| `2026-12-10T17:05:00Z` \|/);
  assert.match(p1, /\| Agents spawned \| `2` \|/);
  assert.match(p1, /- Complete: P1 \(2026-12-10T17:05:00Z\)/);
  const p2 = text.slice(text.indexOf("### P2:"));
  assert.match(p2, /\| Start \| `2026-12-10T17:05:00Z` \|/);
  assert.match(p2, /\| Model tier \| cheaper \|/);
  assert.match(p2, /\| Skills loaded \| ravintio-implement \|/);
  assert.match(r.stdout, /Complete: P1[\s\S]*### P2: Implement/);
});

test("req-001-phase-next: a refusal exits 2 and leaves the log as it was", (t) => {
  const log = nextLog(t);
  const before = readFileSync(log, "utf8");
  for (const args of [["next", "0", "--skills", "x"], ["next", "4", "--skills", "x"], ["next", "1"], ["next", "2", "--skills", "x"]]) {
    const r = phase(log, args, "2026-12-10T17:05:00Z");
    assert.equal(r.status, 2, args.join(" "));
    assert.equal(readFileSync(log, "utf8"), before, args.join(" "));
  }
});

test("req-001-phase-next: the phase close rule names next", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md"), "utf8");
  const start = t.indexOf("<!-- rule: phase-close-block -->");
  assert.match(t.slice(start, t.indexOf("\n", start)), /build-log-phase\.mjs next \{n\}/);
});
