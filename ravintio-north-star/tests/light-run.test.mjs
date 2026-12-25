// req-001-light-context: a light run reads one short section for P1 to P4 in
// place of the four phase skills (feature 0000088, ADR-0072).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";

const REPO = join(PACK, "..");
const LIGHT = "skills/ravintio-orchestrator/references/orchestrator-light-discovery.md";
const INVOKE = "skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md";
const HEADING = "## Light run: P1 to P4";
const SECTION_CAP = 7000;
const PHASE_SKILLS = ["ravintio-plan", "ravintio-implement", "ravintio-validate-and-accept", "ravintio-ship"];

const read = (f) => readFileSync(join(PACK, f), "utf8");

function section() {
  const t = read(LIGHT);
  const start = t.indexOf(HEADING);
  assert.ok(start >= 0, `${LIGHT} has ${HEADING}`);
  const next = t.indexOf("\n## ", start + HEADING.length);
  return t.slice(start, next < 0 ? undefined : next);
}

function rule(file, id) {
  const t = read(file);
  const start = t.indexOf(`<!-- rule: ${id} -->`);
  assert.ok(start >= 0, `${file} has rule ${id}`);
  const end = t.indexOf("\n", start);
  return t.slice(start, end < 0 ? undefined : end);
}

test("req-001-light-context: the light-run section stays under the cap", () => {
  const s = section();
  assert.ok(s.length <= SECTION_CAP, `section holds ${s.length} characters, cap ${SECTION_CAP}`);
});

test("req-001-light-context: the section names the commands a light run uses", () => {
  const s = section();
  for (const c of ["p0-draft.mjs", "build-log-mark.mjs", "prose-check.mjs check", "run-archive.mjs", "ship-draft.mjs", "ci-wait.mjs"]) {
    assert.ok(s.includes(c), `section names ${c}`);
  }
});

test("req-001-light-context: the phase-light-run rule replaces the four phase skills with a fallback", () => {
  const r = rule(INVOKE, "phase-light-run");
  assert.ok(r.includes(HEADING.slice(3)), "rule names the section");
  for (const s of PHASE_SKILLS) assert.ok(r.includes(s), `rule names ${s}`);
  assert.match(r, /check fails/);
});

test("req-001-light-context: the local copies match the pack files", (t) => {
  if (!existsSync(join(REPO, ".claude", "skills"))) return t.skip("no .claude copy in this checkout");
  for (const f of [LIGHT, INVOKE]) {
    assert.equal(readFileSync(join(REPO, ".claude", f), "utf8"), read(f), f);
  }
});
