// req-002-prose-on-write: an advisory PostToolUse hook reports prose breaches after a Write or Edit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { PACK, runHook, tempDir } from "./helpers.mjs";

const HOOK = "hooks/enforcement/prose-on-write.mjs";

// A sentence of exactly 30 words, over the 25-word limit.
const LONG = `${Array(30).fill("word").join(" ")}.`;
const CLEAN = "A short sentence reads well.";

function project(t, files) {
  const dir = tempDir(t);
  for (const [rel, body] of Object.entries(files)) {
    const full = join(dir, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, body);
  }
  return dir;
}

const post = (dir, filePath) => ({
  cwd: dir,
  tool_name: "Write",
  tool_input: { file_path: filePath },
});

function contextOf(stdout) {
  return JSON.parse(stdout).hookSpecificOutput.additionalContext;
}

test("req-002-prose-on-write: a 30-word sentence in docs/x.md prints a sentence-length breach with its line", (t) => {
  const dir = project(t, { "docs/x.md": `# Title\n\n${LONG}\n` });
  const r = runHook(HOOK, post(dir, join(dir, "docs/x.md")), { cwd: dir });
  assert.equal(r.status, 0);
  const ctx = contextOf(r.stdout);
  assert.match(ctx, /docs\/x\.md/);
  assert.match(ctx, /sentence-length/);
  assert.match(ctx, /\b3\b/);
});

test("req-002-prose-on-write: a clean docs/x.md prints nothing and exits 0", (t) => {
  const dir = project(t, { "docs/x.md": `# Title\n\n${CLEAN}\n` });
  const r = runHook(HOOK, post(dir, join(dir, "docs/x.md")), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-002-prose-on-write: a .txt file, a plan/_archive/ file, and a path outside cwd print nothing and exit 0", (t) => {
  const dir = project(t, {
    "docs/x.txt": `${LONG}\n`,
    "plan/_archive/old.md": `# Old\n\n${LONG}\n`,
  });
  const outside = project(t, { "x.md": `# Outside\n\n${LONG}\n` });
  for (const filePath of [
    join(dir, "docs/x.txt"),
    join(dir, "plan/_archive/old.md"),
    join(outside, "x.md"),
  ]) {
    const r = runHook(HOOK, post(dir, filePath), { cwd: dir });
    assert.equal(r.status, 0, filePath);
    assert.equal(r.stdout, "", filePath);
  }
});

test("req-002-prose-on-write: a symlink that leaves cwd prints nothing", (t) => {
  const outside = project(t, { "secret.md": `# Secret\n\n${LONG}\n` });
  const dir = project(t, {});
  mkdirSync(join(dir, "docs"), { recursive: true });
  symlinkSync(join(outside, "secret.md"), join(dir, "docs/x.md"));
  const r = runHook(HOOK, post(dir, join(dir, "docs/x.md")), { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-002-prose-on-write: bad JSON on stdin exits 0 with no stdout", (t) => {
  const dir = tempDir(t);
  const r = runHook(HOOK, "{not json", { cwd: dir });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("req-002-prose-on-write: the baseline count decides whether a rule reports", (t) => {
  const make = (allowed) => project(t, {
    "docs/x.md": `# Title\n\n${LONG}\n\n${LONG}\n`,
    "plan/state/prose-baseline.json": JSON.stringify({
      version: 1,
      files: { "docs/x.md": { "sentence-length": allowed } },
    }),
  });
  const at2 = make(2);
  const quiet = runHook(HOOK, post(at2, join(at2, "docs/x.md")), { cwd: at2 });
  assert.equal(quiet.status, 0);
  assert.equal(quiet.stdout, "");
  const at1 = make(1);
  const loud = runHook(HOOK, post(at1, join(at1, "docs/x.md")), { cwd: at1 });
  assert.equal(loud.status, 0);
  assert.match(contextOf(loud.stdout), /docs\/x\.md: sentence-length count 2 is above the baseline 1/);
});

test("req-002-prose-on-write: setup wires the hook under PostToolUse for Write and Edit", () => {
  const setup = readFileSync(join(PACK, "setup.sh"), "utf8");
  assert.match(setup, /prose_write_cmd="\$launcher advisory prose-on-write\.mjs"/);
  assert.match(setup, /\{matcher:"Write\|Edit", hooks:\[\{type:"command",command:proseWriteCmd\}\]\}/);
  assert.match(setup, /\(clock-context\|prose-on-write\)\\\.mjs/);
});
