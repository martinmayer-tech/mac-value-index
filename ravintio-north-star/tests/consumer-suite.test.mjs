// req-001-source-repo-skip and req-002-consumer-suite-test: pack tests that read
// the source repo skip elsewhere, and the pack suite passes in a consumer repo
// (feature 0000090, ADR-0064).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PACK, isSourceRepo, tempDir } from "./helpers.mjs";

test("req-001-source-repo-skip: only the source product id marks the source repo", (t) => {
  const dir = tempDir(t);
  assert.equal(isSourceRepo(dir), false, "no product.yml");
  writeFileSync(join(dir, "product.yml"), 'id: "my-game"\nbaselineCommand: "pnpm test"\n');
  assert.equal(isSourceRepo(dir), false, "another id");
  writeFileSync(join(dir, "product.yml"), 'id: "ravintio-north-star"\n');
  assert.equal(isSourceRepo(dir), true, "the source id");
});

// The copy runs this file too, so the variable stops a second level.
const NESTED = process.env.RAVINTIO_CONSUMER_RUN === "1";

const GIT_ENV = {
  GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "T", GIT_AUTHOR_EMAIL: "t@example.invalid",
  GIT_COMMITTER_NAME: "T", GIT_COMMITTER_EMAIL: "t@example.invalid",
};

test("req-002-consumer-suite-test: the pack suite passes in a consumer repo", { skip: NESTED && "runs inside the consumer copy", timeout: 180000 }, (t) => {
  const dir = tempDir(t);
  cpSync(PACK, join(dir, "ravintio-north-star"), { recursive: true });
  // The consumer files share names with the source repo's files but not their content.
  writeFileSync(join(dir, "product.yml"), 'id: "consumer-demo"\nbaselineCommand: "pnpm test"\n');
  mkdirSync(join(dir, "docs/adr"), { recursive: true });
  writeFileSync(join(dir, "docs/architecture-overview.md"), "# Overview\n");
  writeFileSync(join(dir, "docs/adr/0008-local-viewport.md"), "# ADR-0008\n");
  mkdirSync(join(dir, ".github/workflows"), { recursive: true });
  writeFileSync(join(dir, ".github/workflows/ravintio.yml"), "name: local copy\n");
  // Setup adds the pack's ignore lines to a consumer's root .gitignore.
  cpSync(join(PACK, ".gitignore"), join(dir, ".gitignore"));
  const env = { ...process.env, ...GIT_ENV, RAVINTIO_CONSUMER_RUN: "1" };
  // The outer runner sets NODE_TEST_CONTEXT, which would turn the copy's runner into a child.
  delete env.NODE_TEST_CONTEXT;
  const steps = [["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "consumer"]];
  for (const step of steps) {
    assert.equal(spawnSync("git", step, { cwd: dir, env }).status, 0, step.join(" "));
  }
  const tests = readdirSync(join(dir, "ravintio-north-star/tests"))
    .filter((f) => f.endsWith(".test.mjs"))
    .map((f) => join("ravintio-north-star/tests", f));
  const r = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...tests], { cwd: dir, env, encoding: "utf8" });
  const passed = Number(/^# pass (\d+)$/m.exec(r.stdout)?.[1] ?? 0);
  assert.ok(passed > 100, `the copy ran its suite (${passed} passed)`);
  const failed = r.stdout.split("\n").filter((l) => /^\s*not ok/.test(l));
  assert.equal(r.status, 0, `failed in the consumer copy:\n${failed.join("\n")}`);
});
