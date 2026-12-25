// req-001-loop-continue: a Stop hook blocks the end of a turn while a roadmap row is open.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { PACK, runHook, tempDir, SOURCE_ONLY } from "./helpers.mjs";

const HOOK = "hooks/enforcement/loop-continue.mjs";

const NORTH_ACTIVE = `---\ntitle: "North star"\nstatus: "active"\n---\n# North star\n`;
const NORTH_ACTIVE_UNQUOTED = `---\ntitle: North star\nstatus: active\n---\n# North star\n`;
const NORTH_ACHIEVED = `---\ntitle: "North star"\nstatus: "achieved"\n---\n# North star\n`;

const HEADER = "| Order | Feature id | Title | Outcome | Status | PR |\n|---|---|---|---|---|---|\n";

// A roadmap whose first open row is 0000072-next (planned).
const ROADMAP_OPEN = `# Roadmap\n\n${HEADER}` +
  "| 1 | 0000070-done | Done feature | Shipped outcome | shipped | 4 |\n" +
  "| 2 | 0000072-next | Next feature | Open outcome | planned | |\n" +
  "| 3 | 0000073-later | Later feature | Later outcome | active | |\n";

const ROADMAP_ALL_CLOSED = `# Roadmap\n\n${HEADER}` +
  "| 1 | 0000070-done | Done feature | Shipped outcome | shipped | 4 |\n" +
  "| 2 | 0000071-dropped | Dropped feature | Dropped outcome | dropped | |\n";

const REPLY_SUPERVISE = "03:00 Supervise: Complete: merged PR 5.";

function project(t, files) {
  const dir = tempDir(t);
  for (const [rel, body] of Object.entries(files)) {
    const full = join(dir, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, body);
  }
  return dir;
}

function payload(dir, overrides = {}) {
  return {
    cwd: dir,
    stop_hook_active: false,
    last_assistant_message: REPLY_SUPERVISE,
    transcript_path: join(dir, "transcript.jsonl"),
    ...overrides,
  };
}

function blockOf(stdout) {
  return JSON.parse(stdout);
}

test("req-001-loop-continue: an active north star with a planned row blocks and names that row", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  assert.equal(r.status, 0);
  const out = blockOf(r.stdout);
  assert.equal(out.decision, "block");
  assert.match(out.reason, /0000072-next/);
  assert.doesNotMatch(out.reason, /0000070-done/);
});

test("req-001-loop-continue: an unquoted status: active also blocks", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE_UNQUOTED,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(blockOf(r.stdout).decision, "block");
});

test("req-001-loop-continue: a Complete reply with an open row blocks", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const r = runHook(HOOK, payload(dir, { last_assistant_message: REPLY_SUPERVISE }), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(blockOf(r.stdout).decision, "block");
});

test("req-001-loop-continue: an achieved north star prints nothing and exits 0", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACHIEVED,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: a missing north star file prints nothing and exits 0", (t) => {
  const dir = project(t, { "plan/roadmap.md": ROADMAP_OPEN });
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: a roadmap with only shipped and dropped rows prints nothing and exits 0", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_ALL_CLOSED,
  });
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: stop_hook_active true prints nothing and exits 0", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const r = runHook(HOOK, payload(dir, { stop_hook_active: true }), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: a Blocked: first line prints nothing and exits 0", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const r = runHook(
    HOOK,
    payload(dir, { last_assistant_message: "03:00 Supervise: Blocked: the CI runner is down.\n\nDetails follow." }),
    { cwd: dir },
  );
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: a Question: first line prints nothing and exits 0", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const r = runHook(
    HOOK,
    payload(dir, { last_assistant_message: "03:00 Supervise: Question: run /clear?" }),
    { cwd: dir },
  );
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: a plan/current/pause.md file prints nothing and exits 0", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
    "plan/current/pause.md": "Paused by the human.\n",
  });
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: a plan/current/park.md file prints nothing and exits 0", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
    "plan/current/park.md": "Parked by the human.\n",
  });
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: invalid JSON on stdin exits 0 with no stdout", (t) => {
  const dir = tempDir(t);
  // Raw bytes, not JSON-encoded, so the hook gets text it cannot parse.
  const r = spawnSync(process.execPath, [join(PACK, HOOK)], {
    input: "{not json",
    encoding: "utf8",
    cwd: dir,
  });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-001-loop-continue: the block decision returns in under 1 second", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const start = performance.now();
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  const elapsed = performance.now() - start;
  assert.equal(r.status, 0);
  assert.equal(blockOf(r.stdout).decision, "block");
  assert.ok(elapsed < 1000, `hook took ${Math.round(elapsed)} ms`);
});

test("req-001-loop-continue: setup.sh wires loop-continue.mjs under Stop", () => {
  const setup = readFileSync(join(PACK, "setup.sh"), "utf8");
  assert.match(setup, /loop-continue\.mjs/);
  assert.match(setup, /loop-continue/);
  assert.match(setup, /Stop/);
});

test("req-001-loop-continue: setup.ps1 wires the loop-continue hook entry", () => {
  const setup = readFileSync(join(PACK, "setup.ps1"), "utf8");
  assert.ok(setup.includes("New-HookEntry '.*' 'loop-continue'"));
});

test("req-001-loop-continue: the install lifecycle list names loop-continue", () => {
  const lifecycle = readFileSync(join(PACK, "scripts/install-lifecycle.mjs"), "utf8");
  assert.ok(lifecycle.includes('"loop-continue"'));
});

test("req-001-loop-continue: north-star Step 3 names the /clear stop and the same turn rule", () => {
  const skill = readFileSync(join(PACK, "skills/ravintio-north-star/SKILL.md"), "utf8");
  const step3 = skill.slice(skill.search(/^#+ .*Step 3/m));
  const nextHeading = step3.slice(1).search(/\n#+ /);
  const section = nextHeading === -1 ? step3 : step3.slice(0, nextHeading + 1);
  assert.ok(section.includes("/clear"), "Step 3 must name /clear");
  assert.ok(section.includes("same turn"), "Step 3 must name the same turn rule");
});

// Transcript lines for the transcript_path cases.
function transcript(...entries) {
  return entries.map((e) => JSON.stringify(e)).join("\n") + "\n";
}
const ASSISTANT_TEXT = (text) => ({ type: "assistant", message: { role: "assistant", content: [{ type: "text", text }] } });
const ASSISTANT_TOOL = {
  type: "assistant",
  message: { role: "assistant", content: [{ type: "tool_use", id: "t1", name: "Bash", input: { command: "ls" } }] },
};
const TOOL_RESULT = {
  type: "user",
  message: { role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: "ok" }] },
};
const USER_PROMPT = (text) => ({ type: "user", message: { role: "user", content: text } });

test("req-001-loop-continue: CRLF line endings in north-star and roadmap still block", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE.replace(/\n/g, "\r\n"),
    "plan/roadmap.md": ROADMAP_OPEN.replace(/\n/g, "\r\n"),
  });
  const r = runHook(HOOK, payload(dir), { cwd: dir });
  assert.equal(r.status, 0);
  const out = blockOf(r.stdout);
  assert.equal(out.decision, "block");
  assert.match(out.reason, /0000072-next/);
});

test("req-001-loop-continue: a single-quoted status and a trailing comment both read as active", (t) => {
  const quoted = project(t, {
    "plan/north-star.md": "---\ntitle: 'North star'\nstatus: 'active'\n---\n# North star\n",
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const commented = project(t, {
    "plan/north-star.md": "---\ntitle: North star\nstatus: active # note\n---\n# North star\n",
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  for (const dir of [quoted, commented]) {
    const r = runHook(HOOK, payload(dir), { cwd: dir });
    assert.equal(r.status, 0);
    assert.equal(blockOf(r.stdout).decision, "block");
  }
});

test("req-001-loop-continue: a tool-call-only newest assistant entry gives an empty reply and blocks", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
    "transcript.jsonl": transcript(
      USER_PROMPT("Check the roadmap."),
      ASSISTANT_TEXT("03:00 Supervise: Question: run /clear?"),
      ASSISTANT_TOOL,
      TOOL_RESULT,
    ),
  });
  const r = runHook(HOOK, payload(dir, { last_assistant_message: undefined }), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(blockOf(r.stdout).decision, "block");
});

test("req-001-loop-continue: a user prompt newer than the last assistant text stops the scan and blocks", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
    "transcript.jsonl": transcript(
      ASSISTANT_TEXT("03:00 Supervise: Question: run /clear?"),
      USER_PROMPT("Keep going."),
    ),
  });
  const r = runHook(HOOK, payload(dir, { last_assistant_message: undefined }), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(blockOf(r.stdout).decision, "block");
});

test("req-001-loop-continue: Question: after another status word does not let the stop through", (t) => {
  const dir = project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
  });
  const r = runHook(
    HOOK,
    payload(dir, { last_assistant_message: "03:00 Supervise: Complete: handled the Question: hook" }),
    { cwd: dir },
  );
  assert.equal(r.status, 0);
  assert.equal(blockOf(r.stdout).decision, "block");
});

// req-001-subagent-wait: a launched subagent with no task notification lets the stop through.
const AGENT_LAUNCH = (id) => ({
  type: "assistant",
  message: { role: "assistant", content: [{ type: "tool_use", id, name: "Agent", input: { description: "review" } }] },
});
const AGENT_LAUNCHED = (id) => ({
  type: "user",
  message: {
    role: "user",
    content: [{ type: "tool_result", tool_use_id: id, content: [{ type: "text", text: "Async agent launched successfully. agentId: a1" }] }],
  },
});
const NOTIFICATION_TEXT = (id) =>
  `<task-notification>\n<task-id>a1</task-id>\n<tool-use-id>${id}</tool-use-id>\n<status>completed</status>\n</task-notification>`;
const QUEUED_NOTIFICATION = (id) => ({ type: "queue-operation", operation: "enqueue", content: NOTIFICATION_TEXT(id) });
const USER_NOTIFICATION = (id) => ({ type: "user", message: { role: "user", content: NOTIFICATION_TEXT(id) } });
const RESUMING = "03:00 P2 Implement: Resuming: a reviewer is checking U1.";

function waitProject(t, ...entries) {
  return project(t, {
    "plan/north-star.md": NORTH_ACTIVE,
    "plan/roadmap.md": ROADMAP_OPEN,
    "transcript.jsonl": transcript(...entries),
  });
}

test("req-001-subagent-wait: a launched subagent with no notification lets the stop through", (t) => {
  const dir = waitProject(t, AGENT_LAUNCH("a-1"), AGENT_LAUNCHED("a-1"), ASSISTANT_TEXT(RESUMING));
  const r = runHook(HOOK, payload(dir, { last_assistant_message: RESUMING }), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), "");
});

test("req-001-subagent-wait: one finished and one pending subagent still let the stop through", (t) => {
  const dir = waitProject(
    t,
    AGENT_LAUNCH("a-1"), AGENT_LAUNCHED("a-1"),
    AGENT_LAUNCH("a-2"), AGENT_LAUNCHED("a-2"),
    QUEUED_NOTIFICATION("a-1"),
    ASSISTANT_TEXT(RESUMING),
  );
  const r = runHook(HOOK, payload(dir, { last_assistant_message: RESUMING }), { cwd: dir });
  assert.equal(r.stdout.trim(), "");
});

test("req-001-subagent-wait: a queued notification for the launch restores the block", (t) => {
  const dir = waitProject(t, AGENT_LAUNCH("a-1"), AGENT_LAUNCHED("a-1"), QUEUED_NOTIFICATION("a-1"), ASSISTANT_TEXT(RESUMING));
  const r = runHook(HOOK, payload(dir, { last_assistant_message: RESUMING }), { cwd: dir });
  assert.equal(blockOf(r.stdout).decision, "block");
});

test("req-001-subagent-wait: a notification in a user message restores the block", (t) => {
  const dir = waitProject(t, AGENT_LAUNCH("a-1"), AGENT_LAUNCHED("a-1"), USER_NOTIFICATION("a-1"), ASSISTANT_TEXT(RESUMING));
  const r = runHook(HOOK, payload(dir, { last_assistant_message: RESUMING }), { cwd: dir });
  assert.equal(blockOf(r.stdout).decision, "block");
});

test("req-001-subagent-wait: a background Bash command does not let the stop through", (t) => {
  const bashBg = {
    type: "user",
    message: { role: "user", content: [{ type: "tool_result", tool_use_id: "b-1", content: "Command running in background with ID: b1." }] },
  };
  const dir = waitProject(t, ASSISTANT_TOOL, bashBg, ASSISTANT_TEXT(RESUMING));
  const r = runHook(HOOK, payload(dir, { last_assistant_message: RESUMING }), { cwd: dir });
  assert.equal(blockOf(r.stdout).decision, "block");
});

test("req-001-subagent-wait: a 5,000-line transcript with a pending launch decides in under 1 s", (t) => {
  const filler = Array.from({ length: 5000 }, () => TOOL_RESULT);
  const dir = waitProject(t, AGENT_LAUNCH("a-1"), AGENT_LAUNCHED("a-1"), ...filler, ASSISTANT_TEXT(RESUMING));
  const start = Date.now();
  const r = runHook(HOOK, payload(dir, { last_assistant_message: RESUMING }), { cwd: dir });
  assert.ok(Date.now() - start < 1000, "the hook took 1 s or more");
  assert.equal(r.stdout.trim(), "");
});

test("req-001-subagent-wait: the hook standard and the overview name the pending subagent pass", SOURCE_ONLY, () => {
  const standard = readFileSync(join(PACK, "standards/hook-enforcement.md"), "utf-8");
  const line = standard.split("\n").find((l) => l.startsWith("- **loop-continue**")) ?? "";
  assert.match(line, /subagent/, "the loop-continue standard line must name the subagent pass");
  const overview = readFileSync(join(PACK, "..", "docs/architecture-overview.md"), "utf-8");
  assert.match(overview, /loop-continue\.mjs[^\n]*\n?[^\n]*subagent/, "the overview must name the subagent pass");
});

// 0000085 REQ-001: the line shapes a live run wrote, with the text cut (ADR-0071).
// The launch result is a user line whose tool_result content is a text-block array.
// The notification arrives as an api-request-blob line whose message holds a text block.
const LIVE_LAUNCHED = (id) => ({
  parentUuid: "p", isSidechain: false, type: "user", uuid: "u", timestamp: "2026-12-10T05:36:20.000Z",
  toolUseResult: {}, sessionId: "s", version: "v", gitBranch: "feat/x",
  message: { role: "user", content: [{ tool_use_id: id, type: "tool_result", content: [{ type: "text", text: "Async agent launched successfully. (metadata)\nagentId: a2" }] }] },
});
const LIVE_NOTIFICATION = (id) => ({
  type: "api-request-blob", sessionId: "s", hash: "h",
  message: { content: [{ type: "text", text: `[SYSTEM NOTIFICATION]\n<task-notification>\n<task-id>a2</task-id>\n<tool-use-id>${id}</tool-use-id>\n<status>completed</status>\n</task-notification>` }] },
});

test("req-001-live-wait: the live line shapes pass the stop before the notification and block it after", (t) => {
  const waiting = waitProject(t, AGENT_LAUNCH("toolu_live"), LIVE_LAUNCHED("toolu_live"), ASSISTANT_TEXT(RESUMING));
  const before = runHook(HOOK, payload(waiting, { last_assistant_message: RESUMING }), { cwd: waiting });
  assert.equal(before.status, 0);
  assert.equal(before.stdout.trim(), "");
  const done = waitProject(t, AGENT_LAUNCH("toolu_live"), LIVE_LAUNCHED("toolu_live"), LIVE_NOTIFICATION("toolu_live"), ASSISTANT_TEXT(RESUMING));
  const after = runHook(HOOK, payload(done, { last_assistant_message: RESUMING }), { cwd: done });
  assert.equal(after.status, 0);
  assert.equal(blockOf(after.stdout).decision, "block");
});
