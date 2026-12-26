// req-003-self-confirmed-discovery, req-007-risk-stops: no run modes, no human gates,
// and the exception stops that remain.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { PACK } from "./helpers.mjs";

const read = (p) => readFileSync(join(PACK, p), "utf8");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".md")) out.push(p);
  }
  return out;
}

test("req-003-self-confirmed-discovery: no skill reads a gated or autonomous run mode", () => {
  const hits = walk(join(PACK, "skills")).filter((f) =>
    /\bgated\b|In `autonomous`|run-mode question|both run modes/.test(readFileSync(f, "utf8")),
  );
  assert.deepEqual(hits.map((f) => relative(PACK, f)), []);
});

test("req-003-self-confirmed-discovery: no phase skill stops for human confirmation", () => {
  for (const s of ["ravintio-plan", "ravintio-implement", "ravintio-validate-and-accept", "ravintio-ship"]) {
    const t = read(`skills/${s}/SKILL.md`);
    assert.doesNotMatch(t, /stop for human confirmation|this gate stops for the human|Should I raise the PR/, s);
  }
});

test("req-003-self-confirmed-discovery: the P0 reference writes the agent confirmation line", () => {
  const t = read("skills/ravintio-orchestrator/references/orchestrator-p0-gate.md");
  assert.match(t, /Agent confirmed against plan\/north-star\.md: yes/);
  assert.doesNotMatch(t, /run-mode question/);
});

test("req-007-risk-stops: exception stops list the north-star conflict", () => {
  const t = read("skills/ravintio-orchestrator/references/orchestrator-exception-stops.md");
  assert.match(t, /north-star conflict/);
  assert.match(t, /Blocked: north-star conflict: /);
  assert.match(t, /destructive schema/);
  assert.doesNotMatch(t, /new dependency \{name\} is not on the approved list/);
});

test("req-007-risk-stops: boot Hard Limits 3 and 4 let the agent decide additive changes", () => {
  const t = read("templates/standard-boot.md");
  assert.match(t, /3\. \*\*No direct schema modification\.\*\*.*additive change itself/);
  assert.match(t, /4\. \*\*Destructive schema operations require human approval\.\*\*/);
});

test("req-001-context-hygiene-wording: context rules name agent actions and never ask the human to clear", () => {
  const refs = [
    "skills/ravintio-orchestrator/SKILL.md",
    "skills/ravintio-orchestrator/references/orchestrator-context-hygiene.md",
    "skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md",
    "skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md",
  ];
  for (const r of refs) {
    assert.doesNotMatch(read(r), /Issue `\/clear`|compact instead|compact or clear|Clearing context/, r);
  }
  const hygiene = read("skills/ravintio-orchestrator/references/orchestrator-context-hygiene.md");
  assert.match(hygiene, /never asks the human to clear context/);
  assert.match(hygiene, /commits every artifact/);
});

test("req-002-p2-docs-check: P2 runs the docs ship check before the full suite", () => {
  const t = read("skills/ravintio-implement/SKILL.md");
  const docs = t.indexOf("docs-check.mjs ship --base origin/{base}");
  const suite = t.indexOf("**One full suite run before P2 completes.**");
  assert.ok(docs > 0, "implement names the docs ship check");
  assert.ok(docs < suite, "the docs ship check comes before the full suite rule");
  assert.match(t, /<!-- rule: implement-docs-check -->/);
});
