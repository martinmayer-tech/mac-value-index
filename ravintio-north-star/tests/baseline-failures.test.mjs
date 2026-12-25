// req-001-tap-baseline: baseline-failures.mjs reads node:test TAP output
// for record and check, and keeps the pack runner format (feature 0000013).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { runScript, tempDir } from "./helpers.mjs";

const SCRIPT = "scripts/baseline-failures.mjs";

const TAP = [
  "TAP version 13",
  "# Subtest: passes",
  "ok 1 - passes",
  "  ---",
  "  duration_ms: 0.4",
  "  ...",
  "# Subtest: fails top",
  "not ok 2 - fails top",
  "  ---",
  "  error: 'Expected values to be strictly equal'",
  "  ...",
  "# Subtest: parent",
  "    # Subtest: child fails",
  "    not ok 1 - child fails",
  "      ---",
  "      ...",
  "    1..1",
  "not ok 3 - parent",
  "  ---",
  "  ...",
  "ok 4 - skipped one # SKIP",
  "not ok 5 - known gap # TODO later",
  "not ok 6 - flaky one # TIME 3s",
  "1..6",
  "# tests 6",
  "# suites 0",
  "# pass 1",
  "# fail 4",
  "# skipped 1",
  "# todo 1",
  "",
].join("\n");

const TAP_CLEAN = "TAP version 13\nok 1 - passes\n1..1\n# tests 1\n# pass 1\n# fail 0\n";

const RUNNER = "Failed suites:\n  checks\n  gates\n\nFeature suites: 10 run, 2 failed\n";

function run(dir, mode, text) {
  const out = join(dir, "out.txt");
  const file = join(dir, "baseline-failures.md");
  writeFileSync(out, text);
  return { file, r: runScript(SCRIPT, [mode, out, "--file", file]) };
}

test("req-001-tap-baseline: record lists each failed top-level TAP test", (t) => {
  const dir = tempDir(t);
  const { file, r } = run(dir, "record", TAP);
  assert.equal(r.status, 0, r.stderr);
  const body = readFileSync(file, "utf8");
  assert.match(body, /^- `fails top`$/m);
  assert.match(body, /^- `parent`$/m);
  assert.match(body, /^- `flaky one`$/m);
  assert.doesNotMatch(body, /child fails|known gap|passes|skipped one/);
});

test("req-001-tap-baseline: record writes None. for a clean TAP run", (t) => {
  const dir = tempDir(t);
  const { file, r } = run(dir, "record", TAP_CLEAN);
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(file, "utf8"), /^None\.$/m);
});

test("req-001-tap-baseline: record exits 2 on TAP output with no tests line", (t) => {
  const dir = tempDir(t);
  const { file, r } = run(dir, "record", "TAP version 13\nnot ok 1 - fails top\n");
  assert.equal(r.status, 2);
  assert.equal(existsSync(file), false);
});

test("req-001-tap-baseline: check marks TAP failures inherited or new", (t) => {
  const dir = tempDir(t);
  const file = join(dir, "baseline-failures.md");
  writeFileSync(file, "# Baseline failures\n\n- `fails top`\n- `parent`\n");
  const out = join(dir, "out.txt");
  writeFileSync(out, TAP);
  const r = runScript(SCRIPT, ["check", out, "--file", file]);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^inherited: fails top$/m);
  assert.match(r.stdout, /^inherited: parent$/m);
  assert.match(r.stdout, /^new: flaky one$/m);
});

test("req-001-tap-baseline: the pack runner format keeps its rules", (t) => {
  const dir = tempDir(t);
  const { file, r } = run(dir, "record", RUNNER);
  assert.equal(r.status, 0, r.stderr);
  const body = readFileSync(file, "utf8");
  assert.match(body, /^- `checks`$/m);
  assert.match(body, /^- `gates`$/m);
});
