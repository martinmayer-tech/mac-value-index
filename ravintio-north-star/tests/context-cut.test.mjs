// req-001-context-cut: six skill bodies move trigger-only and repeated text into
// reference files, under a cap (feature 0000053, ADR-0043).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";

const SKILLS = [
  "ravintio-north-star",
  "ravintio-orchestrator",
  "ravintio-plan",
  "ravintio-implement",
  "ravintio-validate-and-accept",
  "ravintio-ship",
];
// The six bodies held 66,608 characters before the cut. The cap is 80% of that.
const BODY_CAP = 53286;

const body = (s) => readFileSync(join(PACK, "skills", s, "SKILL.md"), "utf8");
const refs = (s) => {
  const dir = join(PACK, "skills", s, "references");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => ({ name: f, text: readFileSync(join(dir, f), "utf8") }));
};

test("req-001-context-cut: the six bodies stay under the cap", () => {
  const total = SKILLS.reduce((n, s) => n + body(s).length, 0);
  assert.ok(total <= BODY_CAP, `bodies hold ${total} characters, cap ${BODY_CAP}`);
});

test("req-001-context-cut: each reference file has a Pack Index row in its body", () => {
  for (const s of SKILLS) {
    const t = body(s);
    assert.ok(t.includes("## Pack Index"), `${s} has a Pack Index`);
    for (const r of refs(s)) assert.ok(t.includes(`references/${r.name}`), `${s} indexes ${r.name}`);
  }
});

test("req-001-context-cut: each rule id has one home across body and references", () => {
  for (const s of SKILLS) {
    const all = [body(s), ...refs(s).map((r) => r.text)].join("\n");
    const ids = [...all.matchAll(/<!-- rule: ([\w-]+) -->/g)].map((m) => m[1]);
    const doubled = ids.filter((id, i) => ids.indexOf(id) !== i);
    assert.deepEqual(doubled, [], `${s} repeats ${doubled.join(", ")}`);
  }
});
