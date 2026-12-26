// req-001-response-cut: four rules join steps into fewer responses, and the
// baseline command prints TAP (feature 0000050, ADR-0041).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir, SOURCE_ONLY } from "./helpers.mjs";

const REPO = join(PACK, "..");

function rule(file, id) {
  const t = readFileSync(join(PACK, file), "utf8");
  const start = t.indexOf(`<!-- rule: ${id} -->`);
  assert.ok(start >= 0, `${file} has rule ${id}`);
  const end = t.indexOf("\n", start);
  return t.slice(start, end < 0 ? undefined : end);
}

const RULES = [
  ["skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md", "phase-load-skill", /same response as the `open` command/],
  ["skills/ravintio-validate-and-accept/SKILL.md", "p3-commit-reports", /one response/],
  ["skills/ravintio-ship/SKILL.md", "ship-ci-wait", /foreground/],
  ["skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md", "p0-start-baseline", /ends with `node ravintio-north-star\/scripts\/baseline-failures\.mjs record/],
];

test("req-001-response-cut: each rule names its joined step", () => {
  for (const [file, id, pattern] of RULES) assert.match(rule(file, id), pattern, id);
  const p3 = rule("skills/ravintio-validate-and-accept/SKILL.md", "p3-commit-reports");
  assert.match(p3, /one commit per report/, "the P3 rule keeps one commit per report");
});

test("req-001-response-cut: north-star Step 5 waits for CI in the foreground", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-north-star/SKILL.md"), "utf8");
  const step5 = t.slice(t.indexOf("### Step 5"), t.indexOf("### Step 6"));
  const item1 = step5.slice(step5.indexOf("1. Run"), step5.indexOf("\n2. "));
  assert.match(item1, /foreground/);
});

test("req-001-response-cut: the local copies match the pack rules", (t) => {
  if (!existsSync(join(REPO, ".claude", "skills"))) return t.skip("no .claude copy in this checkout");
  for (const [file] of RULES) {
    assert.equal(readFileSync(join(REPO, ".claude", file), "utf8"), readFileSync(join(PACK, file), "utf8"), file);
  }
});

test("req-001-response-cut: the baseline command prints TAP that record reads", SOURCE_ONLY, (t) => {
  const product = readFileSync(join(REPO, "product.yml"), "utf8");
  const command = /^baselineCommand:\s*"(.*)"\s*$/m.exec(product)?.[1] ?? "";
  assert.match(command, /--test-reporter=tap/);
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan", "current"), { recursive: true });
  const output = join(dir, "out.txt");
  writeFileSync(output, "TAP version 13\nok 1 - a\n1..1\n# tests 1\n# pass 1\n# fail 0\n");
  const r = runScript("scripts/baseline-failures.mjs", ["record", output], { cwd: dir });
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(join(dir, "plan", "current", "baseline-failures.md"), "utf8"), /None\./);
});

test("req-001-inline-small-pass: a small docs edit pass runs inline (ADR-0054)", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-validate-and-accept/SKILL.md"), "utf8");
  const pass = t.slice(t.indexOf("## Docs edit pass"), t.indexOf("## Security review"));
  assert.match(pass, /git diff --numstat origin\/\{base\}/, "the pass counts added lines");
  assert.match(pass, /Under 30, run the pass inline/, "a small pass runs inline");
  assert.match(pass, /Otherwise dispatch a fresh-context subagent/, "a large pass keeps the subagent");
});

test("req-001-detach-before-merge: Step 5 detaches HEAD before the squash (ADR-0055)", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-north-star/SKILL.md"), "utf8");
  const step5 = t.slice(t.indexOf("### Step 5"), t.indexOf("### Step 6"));
  const item4 = step5.slice(step5.indexOf("\n4. "), step5.indexOf("\n5. "));
  const detach = item4.indexOf("`git checkout -q --detach`");
  assert.ok(detach >= 0, "item 4 detaches HEAD");
  assert.ok(detach < item4.indexOf("--squash"), "the detach comes before the squash command");
  assert.match(item4, /no pipe/, "the squash command still runs with no pipe");
});
