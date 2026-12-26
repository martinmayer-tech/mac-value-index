// req-008-rename and req-010-housekeeping: no live old path, prose-clean setup output.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir, SOURCE_ONLY } from "./helpers.mjs";

const ROOT = join(PACK, "..");
const OLD = "ravintio-" + "zero/";

// Lineage text in ADRs and in the run's own plan may name the old folder.
const SKIP = [/^plan\/current\//, /^plan\/_archive\//, /^plan\/changelog\//, /^docs\/adr\//];

test("req-008-rename: no tracked file names the old pack folder as a path", () => {
  const files = execFileSync("git", ["-C", ROOT, "ls-files"], { encoding: "utf8" })
    .split("\n")
    .filter((f) => f && !SKIP.some((re) => re.test(f)));
  const hits = files.filter((f) => {
    try {
      return readFileSync(join(ROOT, f), "utf8").includes(OLD);
    } catch {
      return false;
    }
  });
  assert.deepEqual(hits, []);
});

test("req-010-housekeeping: setup writes a prose-clean feature-structure.md", (t) => {
  const sh = readFileSync(join(PACK, "setup.sh"), "utf8");
  const start = sh.indexOf("cat << 'EOF' > \"$plan_dir/feature-structure.md\"");
  assert.ok(start > 0, "generator not found");
  const bodyStart = sh.indexOf("\n", start) + 1;
  const body = sh.slice(bodyStart, sh.indexOf("\nEOF\n", bodyStart) + 1);
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan"), { recursive: true });
  writeFileSync(join(dir, "plan", "feature-structure.md"), body);
  const r = runScript("scripts/prose-check.mjs", ["check", "--root", dir, "--files", "plan/feature-structure.md", "--baseline", join(dir, "none.json")]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("req-009-pack-tests: baseline-command prints the pack suite command", SOURCE_ONLY, () => {
  const r = runScript("scripts/baseline-command.mjs", [], { cwd: ROOT });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), "node --test --test-reporter=tap 'ravintio-north-star/tests/*.test.mjs'");
});

test("req-010-housekeeping: product template describes the no-suite result", () => {
  const t = readFileSync(join(PACK, "templates/product.template.yml"), "utf8");
  assert.doesNotMatch(t, /they run the pack suite/);
  assert.match(t, /baseline-command\.mjs exits 3/);
});

// Feature 0000014: pack housekeeping.
test("req-001-local-copy: P0 gate names .claude/, P2 copies pack edits, P3 diffs the trees", () => {
  const gate = readFileSync(join(PACK, "skills/ravintio-orchestrator/references/orchestrator-p0-gate.md"), "utf8");
  const rule = gate.slice(gate.indexOf("<!-- rule: p0-gate-pack-paths -->"));
  const para = rule.slice(0, rule.indexOf("\n\n", rule.indexOf("-->")));
  assert.match(para, /`\.claude\/`/);
  assert.doesNotMatch(para, /The two trees hold the same files/);
  const impl = readFileSync(join(PACK, "skills/ravintio-implement/references/implement-pack-edits.md"), "utf8");
  assert.match(impl, /<!-- rule: implement-local-copy -->/);
  assert.match(impl, /same path under `\.claude\/`/);
  const p3 = readFileSync(join(PACK, "skills/ravintio-validate-and-accept/references/validate-pack-edits.md"), "utf8");
  assert.match(p3, /<!-- rule: p3-local-copy-diff -->/);
  assert.match(p3, /diff -rq ravintio-north-star\/skills \.claude\/skills/);
});

test("req-002-pr-create-form: ship and the guard message name the create form", () => {
  const ship = readFileSync(join(PACK, "skills/ravintio-ship/SKILL.md"), "utf8");
  assert.match(ship, /<!-- rule: shp-pr-request-file -->/);
  assert.match(ship, /Write tool/);
  assert.match(ship, /pulls --input \{file\}/);
  const r = spawnSync(process.execPath, [join(PACK, "hooks/enforcement/merge-guard.mjs")], {
    input: JSON.stringify({ tool_name: "Bash", tool_input: { command: "gh pr merge 3 --rebase" } }),
    encoding: "utf8",
  });
  assert.equal(r.status, 2);
  assert.match(r.stdout, /pulls --input \{file\}/);
});

test("req-003-run-file-ignores: the pack .gitignore and both setup lists ignore the run files", () => {
  const lines = ["plan/.run-speed", "plan/.orchestrator-loaded"];
  const ignore = readFileSync(join(PACK, ".gitignore"), "utf8").split("\n");
  const repoIgnore = readFileSync(join(ROOT, ".gitignore"), "utf8").split("\n");
  const sh = readFileSync(join(PACK, "setup.sh"), "utf8").match(/required_ignore_lines=\(([^)]*)\)/)[1];
  const ps = readFileSync(join(PACK, "setup.ps1"), "utf8").match(/\$REQUIRED_IGNORE_LINES = @\(([^)]*)\)/)[1];
  for (const l of lines) {
    assert.ok(ignore.includes(l), `pack .gitignore lacks ${l}`);
    assert.ok(repoIgnore.includes(l), `repo .gitignore lacks ${l}`);
    assert.ok(sh.includes(`"${l}"`), `setup.sh lacks ${l}`);
    assert.ok(ps.includes(`"${l}"`), `setup.ps1 lacks ${l}`);
  }
});
