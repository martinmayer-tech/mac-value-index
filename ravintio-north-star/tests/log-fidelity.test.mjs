// req-001-wall-clock-seconds and req-002-marker-timing: phase blocks record
// seconds, and a GREEN never shares a second with its RED (feature 0000032).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PACK, runScript } from "./helpers.mjs";

const temp = () => mkdtempSync(join(tmpdir(), "log-fidelity-"));

// A five-phase log. Each block starts on the minute and lasts 20 seconds.
function log({ seconds = true, p2Seconds = "20" } = {}) {
  const block = (n, name) => {
    const s = `2026-12-06T04:0${n}:00Z`;
    const e = `2026-12-06T04:0${n}:20Z`;
    const sec = seconds ? `| Wall clock (s) | \`${n === 2 ? p2Seconds : "20"}\` |\n` : "";
    return `### P${n}: ${name}\n\n| Field | Value |\n|-------|-------|\n| Start | \`${s}\` |\n| End | \`${e}\` |\n| Wall clock | \`0\` |\n${sec}| Notes | \`none\` |\n- Complete: P${n} (${e})\n\n`;
  };
  const names = ["Discovery", "Plan", "Implement", "Validate and Accept", "Ship"];
  return `# Build Log - x\n\n## Header\n\n| Field | Value |\n|-------|-------|\n| Pipeline start | \`2026-12-06T04:00:00Z\` |\n\n---\n\n## Phase Log\n\n` +
    names.map((name, n) => block(n, name)).join("") +
    `---\n\n## Summary\n\n| Metric | Value |\n|--------|-------|\n| Total wall clock | \`4\` |\n${seconds ? "| Total wall clock (s) | `260` |\n" : ""}`;
}

function check(text) {
  const dir = temp();
  writeFileSync(join(dir, "build-log.md"), text);
  return runScript("scripts/build-log-check.mjs", [join(dir, "build-log.md")]);
}

test("req-001-wall-clock-seconds: the template has the seconds rows", () => {
  const t = readFileSync(join(PACK, "templates/build-log.template.md"), "utf8");
  assert.equal(t.match(/^\| Wall clock \(s\) \| `\{\{whole seconds from Start to End\}\}` \|$/gm)?.length, 2);
  assert.match(t, /\| Total wall clock \(s\) \|/);
});

test("req-001-wall-clock-seconds: the check passes exact seconds and fails any other value", () => {
  assert.equal(check(log()).status, 0, check(log()).stdout);
  const off = check(log({ p2Seconds: "25" }));
  assert.notEqual(off.status, 0);
  assert.match(off.stdout + off.stderr, /P2: Wall clock \(s\) 25 differs from the 20 seconds between Start and End/);
  assert.notEqual(check(log({ p2Seconds: "20.5" })).status, 0);
  assert.equal(check(log({ seconds: false })).status, 0, "a log with no seconds row passes");
});

function mark(text, args, clock) {
  const dir = temp();
  const file = join(dir, "build-log.md");
  writeFileSync(file, text);
  const r = runScript("scripts/build-log-mark.mjs", [...args, "--log", file], { env: { RAVINTIO_MARK_CLOCK: clock } });
  return { r, after: readFileSync(file, "utf8") };
}

const MARKED = "# Build Log\n\n### P2: Implement\n\n- RED: U1-docs (docs, 2026-12-06T04:40:00Z)\n";

test("req-002-marker-timing: a GREEN in the same second as its RED exits 2 and changes nothing", () => {
  const same = mark(MARKED, ["GREEN", "U1-docs", "--class", "docs"], "2026-12-06T04:40:00Z");
  assert.equal(same.r.status, 2);
  assert.match(same.r.stderr, /same second as "RED: U1-docs"/);
  assert.equal(same.after, MARKED);
  const later = mark(MARKED, ["GREEN", "U1-docs", "--class", "docs"], "2026-12-06T04:40:01Z");
  assert.equal(later.r.status, 0, later.r.stderr);
  assert.match(later.after, /- GREEN: U1-docs \(docs, 2026-12-06T04:40:01Z\)/);
  const other = mark(MARKED, ["GREEN", "U2-code", "--class", "code"], "2026-12-06T04:40:00Z");
  assert.equal(other.r.status, 0, "another unit may share the second");
  assert.equal(mark(MARKED, ["GREEN", "U1-docs"], "04:40").r.status, 2, "a malformed test clock exits 2");
});

test("req-002-marker-timing: the implement skill states the timing rule and the docs unit check", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-implement/SKILL.md"), "utf8");
  const start = t.indexOf("<!-- rule: imp-marker-timing -->");
  assert.ok(start >= 0, "the skill has rule imp-marker-timing");
  const r = t.slice(start, t.indexOf("\n\n", start));
  assert.match(r, /between RED and GREEN/);
  assert.match(r, /docs ship check/);
  assert.match(r, /same second/);
});

test("req-001-wall-clock-seconds: the close script sets the P4 and total seconds", () => {
  const dir = temp();
  const file = join(dir, "build-log.md");
  writeFileSync(file, log());
  const r = runScript("scripts/build-log-close.mjs", [file, "--end", "2026-12-06T04:06:05Z"]);
  assert.equal(r.status, 0, r.stderr);
  const t = readFileSync(file, "utf8");
  const p4 = t.slice(t.indexOf("### P4:"), t.indexOf("## Summary"));
  assert.match(p4, /\| Wall clock \(s\) \| `125` \|/);
  assert.match(p4, /\| Wall clock \| `2` \|/);
  assert.match(t, /\| Total wall clock \(s\) \| `365` \|/);
  assert.match(t, /\| Total wall clock \| `6` \|/);
});

// 0000081 REQ-002: under the real clock, a GREEN in its RED's second waits (ADR-0067).
test("req-002-green-wait: a GREEN right after its RED waits for the next second", () => {
  const dir = mkdtempSync(join(tmpdir(), "green-wait-"));
  const file = join(dir, "build-log.md");
  writeFileSync(file, "# Build Log\n\n### P2: Implement\n");
  for (const kind of ["RED", "GREEN"]) {
    const r = runScript("scripts/build-log-mark.mjs", [kind, "U1", "--log", file], { env: { RAVINTIO_MARK_CLOCK: "" } });
    assert.equal(r.status, 0, r.stderr);
  }
  const text = readFileSync(file, "utf8");
  const red = text.match(/- RED: U1 \(([^)]+)\)/)[1];
  const green = text.match(/- GREEN: U1 \(([^)]+)\)/)[1];
  assert.ok(Date.parse(green) > Date.parse(red), `${green} after ${red}`);
});

test("req-002-green-wait: the implement rule names the wait", () => {
  const t = readFileSync(join(PACK, "skills/ravintio-implement/SKILL.md"), "utf8");
  const start = t.indexOf("<!-- rule: imp-marker-timing -->");
  assert.match(t.slice(start, t.indexOf("\n\n", start)), /waits for the next second/);
});
