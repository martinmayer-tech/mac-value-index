// req-001-token-meter: the token meter reports a run's input tokens per build-log phase (feature 0000043).
import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { runScript, tempDir } from "./helpers.mjs";

const SCRIPT = "scripts/token-meter.mjs";

// A build log with a header row and one phase block per entry. Each entry is [name, start, end].
function buildLog(phases, pipelineStart = "2026-12-06T10:00:00Z") {
  const blocks = phases.map(([name, start, end]) => `### ${name}

| Field | Value |
|-------|-------|
| Start | \`${start}\` |
| End | \`${end}\` |
`);
  return `# Build Log - 0000043-token-meter

## Header

| Field | Value |
|-------|-------|
| Feature ID | \`0000043-token-meter\` |
| Pipeline start | \`${pipelineStart}\` |

---

## Phase Log

${blocks.join("\n")}`;
}

// One assistant line with a usage object. The text carries a marker that must never reach the output.
function reply(id, timestamp, { input = 0, read = 0, write = 0 } = {}) {
  return JSON.stringify({
    type: "assistant",
    timestamp,
    message: {
      id,
      usage: {
        input_tokens: input,
        cache_read_input_tokens: read,
        cache_creation_input_tokens: write,
        output_tokens: 9,
      },
      content: [{ type: "text", text: "SECRET-MARKER" }],
    },
  });
}

// A user line that carries a usage object. The meter must ignore it because its type is not assistant.
function userLine(timestamp) {
  return JSON.stringify({
    type: "user",
    timestamp,
    message: {
      id: "msg_user",
      usage: { input_tokens: 999, cache_read_input_tokens: 999, cache_creation_input_tokens: 999, output_tokens: 0 },
      content: [{ type: "text", text: "SECRET-MARKER" }],
    },
  });
}

// An assistant line with no usage object. The meter must ignore it.
function streamLine(timestamp) {
  return JSON.stringify({
    type: "assistant",
    timestamp,
    message: { id: "msg_stream", content: [{ type: "text", text: "SECRET-MARKER" }] },
  });
}

// Writes a project folder with a build log and a transcript folder. Each transcript path maps to its lines.
function project(t, { log, transcripts = {} }) {
  const dir = tempDir(t);
  writeFileSync(join(dir, "build-log.md"), log);
  const transcriptDir = join(dir, "transcripts");
  mkdirSync(transcriptDir, { recursive: true });
  for (const [path, lines] of Object.entries(transcripts)) {
    const file = join(transcriptDir, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${lines.join("\n")}\n`);
  }
  return { dir, log: join(dir, "build-log.md"), transcripts: transcriptDir };
}

const meter = (cwd, args) => runScript(SCRIPT, args, { cwd });

// A refusal exits 2 with no stdout and exactly one stderr line that starts with the script name.
function assertRefusal(r) {
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.equal(r.stdout, "");
  const lines = r.stderr.split("\n").filter(Boolean);
  assert.equal(lines.length, 1, r.stderr);
  assert.match(lines[0], /^token-meter:/);
}

// The phase split: P0 and P1 each keep their own responses, and the total adds them.
const SPLIT_LOG = buildLog([
  ["P0: Discovery", "2026-12-06T10:00:00Z", "2026-12-06T10:10:00Z"],
  ["P1: Plan", "2026-12-06T10:10:00Z", "2026-12-06T10:20:00Z"],
]);

const SPLIT_TRANSCRIPTS = {
  "s1.jsonl": [
    userLine("2026-12-06T10:05:00.000Z"),
    reply("msg_p0", "2026-12-06T10:05:00.000Z", { input: 3, read: 100, write: 50 }),
    streamLine("2026-12-06T10:06:00.000Z"),
    reply("msg_p1", "2026-12-06T10:15:00.000Z", { input: 4, read: 200, write: 0 }),
  ],
};

test("req-001-token-meter: AC-1 each phase row holds the sums of its own responses and the total adds them", (t) => {
  const p = project(t, { log: SPLIT_LOG, transcripts: SPLIT_TRANSCRIPTS });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--json"]);
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stdout, /SECRET-MARKER/);
  const out = JSON.parse(r.stdout);
  assert.deepEqual(out.phases, [
    { phase: "P0", uncached: 3, cacheRead: 100, cacheWrite: 50, total: 153, responses: 1 },
    { phase: "P1", uncached: 4, cacheRead: 200, cacheWrite: 0, total: 204, responses: 1 },
  ]);
  assert.deepEqual(out.total, { uncached: 7, cacheRead: 300, cacheWrite: 50, total: 357, responses: 2 });
});

test("req-001-token-meter: AC-2 subagent responses count, a repeated message id counts once, and out-of-window responses are skipped", (t) => {
  const log = buildLog([
    ["P0: Discovery", "2026-12-06T10:00:00Z", "2026-12-06T10:10:00Z"],
    ["P1: Plan", "2026-12-06T10:20:00Z", "2026-12-06T10:30:00Z"],
  ]);
  const p = project(t, {
    log,
    transcripts: {
      "s1.jsonl": [
        reply("msg_early", "2026-12-06T09:55:00.000Z", { input: 1000, read: 1000, write: 1000 }),
        reply("msg_p0", "2026-12-06T10:05:00.000Z", { input: 3, read: 100, write: 50 }),
        reply("msg_p0", "2026-12-06T10:05:00.000Z", { input: 3, read: 100, write: 50 }),
        reply("msg_gap", "2026-12-06T10:15:00.000Z", { input: 2 }),
        reply("msg_late", "2026-12-06T10:40:00.000Z", { input: 1000, read: 1000, write: 1000 }),
      ],
      "s1/subagents/agent-a.jsonl": [
        reply("msg_sub", "2026-12-06T10:25:00.000Z", { input: 5, write: 10 }),
      ],
    },
  });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--json"]);
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stdout, /SECRET-MARKER/);
  const out = JSON.parse(r.stdout);
  assert.deepEqual(out.phases, [
    { phase: "P0", uncached: 3, cacheRead: 100, cacheWrite: 50, total: 153, responses: 1 },
    { phase: "P1", uncached: 5, cacheRead: 0, cacheWrite: 10, total: 15, responses: 1 },
    { phase: "between phases", uncached: 2, cacheRead: 0, cacheWrite: 0, total: 2, responses: 1 },
  ]);
  assert.deepEqual(out.total, { uncached: 10, cacheRead: 100, cacheWrite: 60, total: 170, responses: 3 });
});

test("req-001-token-meter: AC-3 an empty transcript folder gives zero in every row, and a missing build log exits 2", (t) => {
  const empty = project(t, { log: SPLIT_LOG });
  const r = meter(empty.dir, [empty.log, "--transcripts", empty.transcripts, "--json"]);
  assert.equal(r.status, 0, r.stderr);
  const zero = (phase) => ({ ...(phase ? { phase } : {}), uncached: 0, cacheRead: 0, cacheWrite: 0, total: 0, responses: 0 });
  const out = JSON.parse(r.stdout);
  assert.deepEqual(out.phases, [zero("P0"), zero("P1")]);
  assert.deepEqual(out.total, zero());

  const missing = project(t, { log: SPLIT_LOG, transcripts: SPLIT_TRANSCRIPTS });
  const gone = join(missing.dir, "no-such-build-log.md");
  const bad = meter(missing.dir, [gone, "--transcripts", missing.transcripts, "--json"]);
  assertRefusal(bad);
});

test("req-001-token-meter: the default output is a markdown table that ends with a Total row and holds no message text", (t) => {
  const p = project(t, { log: SPLIT_LOG, transcripts: SPLIT_TRANSCRIPTS });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts]);
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stdout, /SECRET-MARKER/);
  const lines = r.stdout.trim().split("\n");
  assert.match(lines[lines.length - 1], /^\| Total \|/);
  // The column order is not fixed by the contract, so each row is checked as a set of numbers.
  const numbers = (row) => row.split("|").slice(2, -1).map((cell) => cell.trim()).map((cell) => {
    assert.match(cell, /^\d+$/, `non-numeric cell in ${row}`);
    return Number(cell);
  }).sort((a, b) => a - b);
  const rowOf = (label) => lines.find((line) => new RegExp(`^\\|\\s*${label}\\b`).test(line));
  assert.deepEqual(numbers(rowOf("P0")), [1, 3, 50, 100, 153]);
  assert.deepEqual(numbers(rowOf("P1")), [0, 1, 4, 200, 204]);
  assert.deepEqual(numbers(lines[lines.length - 1]), [2, 7, 50, 300, 357]);

  const json = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--json"]);
  assert.equal(json.status, 0, json.stderr);
  assert.doesNotMatch(json.stdout, /SECRET-MARKER/);
});

test("req-001-token-meter: a missing transcript folder exits 2 with one stderr line and no stdout", (t) => {
  const p = project(t, { log: SPLIT_LOG });
  const gone = join(p.dir, "no-such-transcripts");
  const r = meter(p.dir, [p.log, "--transcripts", gone]);
  assertRefusal(r);
});

test("req-001-token-meter: --transcripts with no value exits 2", (t) => {
  const p = project(t, { log: SPLIT_LOG, transcripts: SPLIT_TRANSCRIPTS });
  const r = meter(p.dir, [p.log, "--transcripts"]);
  assertRefusal(r);
});

// The until-flag log: one phase ends at 10:00, and a response lands at 10:05, five minutes after that End.
const UNTIL_LOG = buildLog([
  ["P0: Discovery", "2026-12-06T09:00:00Z", "2026-12-06T09:30:00Z"],
  ["P4: Ship", "2026-12-06T09:30:00Z", "2026-12-06T10:00:00Z"],
]);

const UNTIL_TRANSCRIPTS = {
  "s1.jsonl": [reply("msg_post", "2026-12-06T10:05:00.000Z", { input: 7 })],
};

test("req-001-until-flag: AC-1 a response after the latest End and before --until counts under a post-merge row", (t) => {
  const p = project(t, { log: UNTIL_LOG, transcripts: UNTIL_TRANSCRIPTS });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--until", "2026-12-06T10:10:00Z", "--json"]);
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stdout, /SECRET-MARKER/);
  const out = JSON.parse(r.stdout);
  const row = out.phases.find((phase) => phase.phase === "post-merge");
  assert.ok(row, r.stdout);
  assert.equal(row.responses, 1);
  assert.equal(row.uncached, 7);
  assert.deepEqual(out.total, { uncached: 7, cacheRead: 0, cacheWrite: 0, total: 7, responses: 1 });
});

test("req-001-until-flag: AC-2 without --until a response after the latest End is skipped and has no post-merge row", (t) => {
  const p = project(t, { log: UNTIL_LOG, transcripts: UNTIL_TRANSCRIPTS });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--json"]);
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stdout, /SECRET-MARKER/);
  const out = JSON.parse(r.stdout);
  assert.equal(out.phases.find((phase) => phase.phase === "post-merge"), undefined, r.stdout);
  assert.deepEqual(out.total, { uncached: 0, cacheRead: 0, cacheWrite: 0, total: 0, responses: 0 });
});

test("req-001-until-flag: AC-3 --until with no value exits 2 with one stderr line and no stdout", (t) => {
  const p = project(t, { log: UNTIL_LOG, transcripts: UNTIL_TRANSCRIPTS });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--until"]);
  assertRefusal(r);
});

test("req-001-until-flag: AC-3 --until before the latest End, or a value that is not a time, exits 2 with no stdout", (t) => {
  const p = project(t, { log: UNTIL_LOG, transcripts: UNTIL_TRANSCRIPTS });
  const early = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--until", "2026-12-06T09:55:00Z"]);
  assertRefusal(early);
  const notTime = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--until", "notatime"]);
  assertRefusal(notTime);
});

test("req-001-until-flag: without --until a response at the latest End stays under between phases", (t) => {
  const transcripts = { "s1.jsonl": [reply("msg_edge", "2026-12-06T10:00:00.000Z", { input: 3 })] };
  const p = project(t, { log: UNTIL_LOG, transcripts });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--json"]);
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.phases.find((phase) => phase.phase === "post-merge"), undefined, r.stdout);
  assert.equal(out.phases.find((phase) => phase.phase === "between phases")?.responses, 1, r.stdout);
});

// 0000084 REQ-001: --until now reads the clock (ADR-0070).
test("req-001-until-now: --until now counts a response after the latest End under post-merge", (t) => {
  const p = project(t, { log: UNTIL_LOG, transcripts: UNTIL_TRANSCRIPTS });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--until", "now", "--json"]);
  assert.equal(r.status, 0, r.stderr);
  const row = JSON.parse(r.stdout).phases.find((phase) => phase.phase === "post-merge");
  assert.ok(row, r.stdout);
  assert.equal(row.responses, 1);
});

test("req-001-until-now: --until soon exits 2 with one stderr line", (t) => {
  const p = project(t, { log: UNTIL_LOG, transcripts: UNTIL_TRANSCRIPTS });
  const r = meter(p.dir, [p.log, "--transcripts", p.transcripts, "--until", "soon"]);
  assert.equal(r.status, 2);
  assert.equal(r.stderr.trim().split("\n").length, 1);
});
