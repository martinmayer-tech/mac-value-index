// req-010-housekeeping: setup creates the backlog counter and a prose-clean index.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

test("req-010-housekeeping: --init-only creates the counter and reserves no id", (t) => {
  const dir = tempDir(t);
  const file = join(dir, "plan", "backlog", ".next-id");
  const r = runScript("scripts/reserve-id.mjs", ["--init-only", "--file", file]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "");
  assert.equal(readFileSync(file, "utf8").trim(), "0000001");
});

test("req-010-housekeeping: --init-only starts after the highest id in plan", (t) => {
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan", "_archive", "0000005-old-2026-01-01"), { recursive: true });
  const file = join(dir, "plan", "backlog", ".next-id");
  assert.equal(runScript("scripts/reserve-id.mjs", ["--init-only", "--file", file]).status, 0);
  assert.equal(readFileSync(file, "utf8").trim(), "0000006");
});

test("req-010-housekeeping: --init-only leaves an existing counter alone", (t) => {
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan", "backlog"), { recursive: true });
  const file = join(dir, "plan", "backlog", ".next-id");
  writeFileSync(file, "0000042\n");
  assert.equal(runScript("scripts/reserve-id.mjs", ["--init-only", "--file", file]).status, 0);
  assert.equal(readFileSync(file, "utf8").trim(), "0000042");
});

test("req-010-housekeeping: the generated backlog index passes the prose check", (t) => {
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan", "backlog"), { recursive: true });
  assert.equal(runScript("scripts/backlog-index.mjs", ["--root", dir]).status, 0);
  assert.equal(runScript("scripts/backlog-index.mjs", ["--root", dir, "--check"]).status, 0);
  const r = runScript("scripts/prose-check.mjs", ["check", "--root", dir, "--files", "plan/backlog/index.md", "--baseline", join(dir, "none.json")]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("req-010-housekeeping: both setup scripts create the counter and the index", () => {
  for (const name of ["setup.sh", "setup.ps1"]) {
    const text = readFileSync(join(PACK, name), "utf8");
    assert.match(text, /reserve-id\.mjs.*--init-only/, name);
    assert.match(text, /backlog-index\.mjs/, name);
  }
});
