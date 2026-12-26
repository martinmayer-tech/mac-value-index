#!/usr/bin/env node
/**
 * build-log-check.mjs — deterministic check of a finished build log
 * (feature 0000248, ADR-001). Ship runs it in Step 3, before Archive.
 *
 * Usage: node build-log-check.mjs [buildLogPath]   (default: plan/current/build-log.md)
 *
 * Checks:
 *   1. Phases P0 to P4 each have a "### P<n>:" block, unless a line
 *      "Skipped: P<n>" marks the phase as skipped.
 *   2. Each block has a readable Start and End, and a whole-number Wall clock.
 *   3. Wall clock is within one minute of End minus Start. A "Wall clock (s)" row, where
 *      present, is a whole number of seconds equal to End minus Start (0000032).
 *   4. The Summary "Total wall clock" row is filled and not "not recorded".
 *   5. A closed block (its End holds a time) holds a "Complete: P<n>" line,
 *      unless a "Skipped: P<n>" line excuses the phase (0000358).
 *   6. No logged time is later than the commit that adds its line, with a
 *      one-minute margin. A line not yet committed, or a log outside git,
 *      is compared with the current clock (0000358).
 *
 *   7. Every "GREEN: {unit}" line has an earlier "RED: {unit}" line, and every
 *      "Done: {unit} (..., inline, ...)" line has both markers (0000386). A "Done:" line of class docs needs both markers too (0000580).
 *      A unit name is the text between the marker and " (".
 *
 *   8. A "Pin update: {suite}: ..." line names a suite file that the
 *      execution-plan.md beside the log also names (0000629).
 *
 *  10. A phase Start is not later than the first commit of that phase's
 *      artifacts, with a one-minute margin (0000576). The commit counts only
 *      after the one that added the log. A commit that reaches the branch
 *      through a merge never counts, and a merge commit never counts either.
 *      Without git or an artifact, it skips.
 *
 *  11. Three or more units do not share one RED or GREEN time (0000617). The
 *      finding names each unit and its line numbers.
 *
 *  12. A RED line is not timed before the In progress line of its unit (0000617).
 *
 *  13. A Complete: P<n> line is not timed before the first commit of that
 *      phase's artefacts. P4 uses plan/changelog (0000617).
 *
 *  Checks 10 and 13 read branch history, which the squash replaces. A log that holds a
 *  "- Merged: PR #n (time)" line skips both, and the output names the skip (0000040).
 *
 * Every finding names the phase or the unit. Exit codes: 0 = clean, 1 = findings.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, basename, join } from "node:path";

const file = process.argv[2] ?? join(process.cwd(), "plan", "current", "build-log.md");
const findings = [];

let text;
try {
  text = readFileSync(file, "utf-8");
} catch {
  console.error("build-log-check: cannot read the build log");
  process.exit(1);
}

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?Z$/;

/** Value of a "| Field | `value` |" row, with backticks removed. Null if absent. */
function field(body, name) {
  const m = new RegExp(`^\\|\\s*${name}\\s*\\|(.*)\\|\\s*$`, "im").exec(body);
  return m ? m[1].replace(/`/g, "").trim() : null;
}

/** A value that holds nothing: empty, or a template placeholder. */
const blank = (v) => v === null || v === "" || v.includes("{{");

const heads = [...text.matchAll(/^### P([0-4]):.*$/gm)];
const blocks = new Map();
heads.forEach((h, i) => {
  const rest = text.slice(h.index + h[0].length);
  const end = rest.search(/^(###? |---\s*$)/m);
  blocks.set(Number(h[1]), end === -1 ? rest : rest.slice(0, end));
});
const skipped = new Set(
  [...text.matchAll(/^\s*(?:[-*]\s*)?Skipped:\s*P([0-4])\b/gm)].map((m) => Number(m[1])),
);

for (let n = 0; n <= 4; n++) {
  const body = blocks.get(n);
  if (body === undefined) {
    if (!skipped.has(n)) findings.push(`P${n}: no phase block and no "Skipped: P${n}" line`);
    continue;
  }
  const start = field(body, "Start");
  const end = field(body, "End");
  const wall = field(body, "Wall clock");
  let readable = true;
  if (blank(start)) { findings.push(`P${n}: Start is blank`); readable = false; }
  else if (!ISO.test(start)) { findings.push(`P${n}: Start is not an ISO-8601 UTC time`); readable = false; }
  if (blank(end)) { findings.push(`P${n}: End is blank`); readable = false; }
  else if (!ISO.test(end)) { findings.push(`P${n}: End is not an ISO-8601 UTC time`); readable = false; }
  if (blank(wall)) { findings.push(`P${n}: Wall clock is blank`); continue; }
  if (!/^\d+$/.test(wall)) { findings.push(`P${n}: Wall clock is not a whole number of minutes`); continue; }
  const secs = field(body, "Wall clock \\(s\\)");
  if (secs !== null) {
    const exact = readable ? (Date.parse(end) - Date.parse(start)) / 1000 : null;
    if (!/^\d+$/.test(secs)) findings.push(`P${n}: Wall clock (s) is not a whole number of seconds`);
    else if (exact !== null && exact >= 0 && Number(secs) !== exact) {
      findings.push(`P${n}: Wall clock (s) ${secs} differs from the ${exact} seconds between Start and End`);
    }
  }
  if (readable) {
    const span = (Date.parse(end) - Date.parse(start)) / 60000;
    if (span < 0) findings.push(`P${n}: End is before Start`);
    else if (Math.abs(Number(wall) - span) > 1) {
      findings.push(`P${n}: Wall clock ${wall} differs by more than one minute from the ${span.toFixed(1)} minutes between Start and End`);
    }
  }
}

// Check 5: a closed block holds a Complete line.
for (const [n, body] of blocks) {
  const end = field(body, "End");
  const closed = end !== null && ISO.test(end);
  if (closed && !skipped.has(n) && !new RegExp(`^\\s*(?:[-*]\\s*)?Complete:\\s*P${n}\\b`, "m").test(body)) {
    findings.push(`P${n}: End is filled and the block has no "Complete: P${n}" line`);
  }
}

// Check 6: no logged time is later than the commit that adds its line.
/** Committer time in ms for each line of the file, or null when git can't say. */
function commitTimes(path) {
  try {
    const out = execFileSync("git", ["blame", "--porcelain", "--", basename(path)], {
      cwd: dirname(path), encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024,
    });
    const times = new Map(); // sha -> ms
    const lines = [];        // final line index -> ms
    let sha = null, finalLine = 0;
    for (const row of out.split("\n")) {
      const head = /^([0-9a-f]{40}) \d+ (\d+)/.exec(row);
      if (head) { sha = head[1]; finalLine = Number(head[2]); continue; }
      const ct = /^committer-time (\d+)$/.exec(row);
      if (ct) times.set(sha, Number(ct[1]) * 1000);
      if (row.startsWith("\t")) lines[finalLine - 1] = times.get(sha);
    }
    return lines;
  } catch {
    return null;
  }
}
{
  const MARGIN = 60000;
  const now = Date.now();
  const lineTimes = commitTimes(file);
  const rows = text.split("\n");
  let phase = null;
  rows.forEach((row, i) => {
    const h = /^### P([0-4]):/.exec(row);
    if (h) phase = Number(h[1]);
    const limit = (lineTimes && lineTimes[i] !== undefined ? lineTimes[i] : now) + MARGIN;
    const source = lineTimes && lineTimes[i] !== undefined ? "the commit that adds it" : "the clock";
    for (const m of row.matchAll(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?Z/g)) {
      const t = Date.parse(m[0].length === 17 ? m[0].replace("Z", ":00Z") : m[0]);
      if (Number.isNaN(t) || t <= limit) continue;
      findings.push(`${phase === null ? "Header" : `P${phase}`}: time ${m[0]} on line ${i + 1} is later than ${source}`);
    }
  });
}

// Check 7: RED before GREEN for each unit, and both markers for an inline Done.
{
  const red = new Set(), green = new Set();
  const seen = new Set();
  const flag = (msg) => { if (!seen.has(msg)) { seen.add(msg); findings.push(msg); } };
  const marker = (row, word) => {
    const m = new RegExp(`^\\s*(?:[-*]\\s*)?${word}:\\s*(.+?)\\s+\\(`).exec(row);
    return m ? m[1] : null;
  };
  let fence = null;
  for (const row of text.split("\n")) {
    const f = /^\s*(```|~~~)/.exec(row);
    if (f) { fence = fence === null ? f[1] : fence === f[1] ? null : fence; continue; }
    if (fence !== null) continue;
    const r = marker(row, "RED");
    if (r !== null) { red.add(r); continue; }
    const g = marker(row, "GREEN");
    if (g !== null) {
      if (!red.has(g)) flag(`Unit ${g}: "GREEN: ${g}" has no earlier "RED: ${g}" line`);
      green.add(g);
      continue;
    }
    const d = /^\s*(?:[-*]\s*)?Done:\s*(.+?)\s+\(([^)]*)\)/.exec(row);
    const fields = d ? d[2].split(",").map((x) => x.trim()) : [];
    const std = fields.slice(0, 3);
    if (d && std.includes("inline") && fields[1] !== "inline") {
      flag(`Unit ${d[1]}: "Done:" line has inline in field ${fields.indexOf("inline") + 1}, but the tier field is second`);
    }
    if (d && std.includes("docs") && fields[0] !== "docs") {
      flag(`Unit ${d[1]}: "Done:" line has docs in field ${fields.indexOf("docs") + 1}, but the class field is first`);
    }
    if (d && (std.includes("inline") || std.includes("docs"))) {
      if (!red.has(d[1])) flag(`Unit ${d[1]}: inline "Done:" line has no "RED: ${d[1]}" line`);
      if (!green.has(d[1])) flag(`Unit ${d[1]}: inline "Done:" line has no "GREEN: ${d[1]}" line`);
    }
  }
}

// Check 11: three or more units must not share one RED or GREEN time (0000617).
// Lines inside a code fence are examples and never count.
{
  const byTime = new Map(); // time -> Map(unit -> line numbers)
  let fence = null;
  text.split("\n").forEach((row, i) => {
    const f = /^\s*(```|~~~)/.exec(row);
    if (f) { fence = fence === null ? f[1] : fence === f[1] ? null : fence; return; }
    if (fence !== null) return;
    const m = /^\s*(?:[-*]\s*)?(?:RED|GREEN):\s*(.+?)\s+\(([^)]*)\)/.exec(row);
    const time = m && /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?Z/.exec(m[2]);
    if (!time) return;
    if (!byTime.has(time[0])) byTime.set(time[0], new Map());
    const units = byTime.get(time[0]);
    units.set(m[1], [...(units.get(m[1]) ?? []), i + 1]);
  });
  for (const [time, units] of byTime) {
    if (units.size < 3) continue;
    const named = [...units].map(([unit, lines]) => `${unit} (line ${lines.join(", ")})`).join(", ");
    findings.push(`Batched markers: ${units.size} units share the time ${time}: ${named}`);
  }
}

// Check 12: a RED line is not timed before the In progress line of its unit (0000617).
// A unit with no In progress line has no finding.
{
  const ISO_TIME = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?Z/;
  const ms = (s) => Date.parse(s.length === 17 ? s.replace("Z", ":00Z") : s);
  const started = new Map(); // unit -> ms of its In progress line
  let fence = null;
  text.split("\n").forEach((row, i) => {
    const f = /^\s*(```|~~~)/.exec(row);
    if (f) { fence = fence === null ? f[1] : fence === f[1] ? null : fence; return; }
    if (fence !== null) return;
    const m = /^\s*(?:[-*]\s*)?(In progress|RED):\s*(.+?)\s+\(([^)]*)\)/.exec(row);
    const time = m && ISO_TIME.exec(m[3]);
    if (!time) return;
    if (m[1] === "In progress") { if (!started.has(m[2])) started.set(m[2], ms(time[0])); return; }
    if (started.has(m[2]) && ms(time[0]) < started.get(m[2])) {
      findings.push(`Backdated RED: ${m[2]} (line ${i + 1}) is timed ${time[0]}, before its In progress line`);
    }
  });
}

// Check 8b: a planned pin update needs no postmortem when the plan names the suite (0000629).
{
  const planPath = join(dirname(file), "execution-plan.md");
  const planText = existsSync(planPath) ? readFileSync(planPath, "utf-8") : "";
  for (const m of text.matchAll(/^\s*(?:[-*]\s*)?Pin update:\s*([^\s:]+)/gm)) {
    if (!planText.includes(m[1])) {
      findings.push(`Pin update: ${m[1]} is not named in the plan (execution-plan.md)`);
    }
  }
}

// A merged log skips checks 10 and 13, because the squash replaced their history (0000040).
const merged = /^\s*[-*]\s*Merged:\s*PR #\d+ \(/m.test(text);

// Checks 10 and 13 search plan/current/ paths, which every later run reuses. For an
// archived log, the range ends at the commit that added the log at its own path, so
// a later run's commits never count. A squash adds the log and its archive in one
// commit, so that range is empty and both checks skip (0000090 ADR-0064).
const rangeEnd = (git, dir) => {
  if (/(^|[\\/])plan[\\/]current[\\/][^\\/]+$/.test(file)) return "HEAD";
  return git(dir, ["log", "--no-renames", "--diff-filter=A", "--format=%H", "-1", "--", basename(file)]) || "HEAD";
};

// Check 10: a phase Start is not later than the first commit of its artifacts (0000576).
// The first artifact commit is the oldest commit after the one that added the log
// that touches the phase's artifact paths, on the first-parent line without merges.
// P2 counts any path outside plan/ and docs/, except the paths listed below.
// A phase with no such commit, a skipped phase, and a log outside git are skipped.
// P0 writes product.yml, so the P2 paths leave it out. P1 writes each component
// manifest and data contract, so the P2 paths leave out src/*/component.yml and
// src/*/docs/ too (0000068 ADR-0052). Any top folder counts, such as packages/
// or apps/ (mac-value-index ADR-0014). The log lookup follows
// renames, so an archive and reopen keep the log's first commit.
{
  const PHASE_PATHS = {
    1: ["requirements", "scope.md", "execution-plan.md", "risk-register.md", "story-map.md", "domain-glossary.md"]
      .map((p) => `:(top)plan/current/${p}`),
    2: [":(top)", ":(top,exclude)plan", ":(top,exclude)docs", ":(top,exclude)product.yml",
      ":(top,exclude,glob)*/*/component.yml", ":(top,exclude,glob)*/*/docs/**"],
    3: ["verification-report.md", "security-report.md", "acceptance-evidence.md"].map((p) => `:(top)plan/current/${p}`),
    4: [":(top)plan/current/build-report.md"],
  };
  const git = (cwd, args) =>
    execFileSync("git", args, { cwd, encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  try {
    const dir = dirname(file);
    const added = merged ? "" : git(dir, ["log", "--follow", "--diff-filter=A", "--format=%H", "-1", "--", basename(file)]);
    const end = added ? rangeEnd(git, dir) : "HEAD";
    if (added && added !== end) {
      for (const [n, paths] of Object.entries(PHASE_PATHS)) {
        const body = blocks.get(Number(n));
        if (body === undefined || skipped.has(Number(n))) continue;
        const start = field(body, "Start");
        if (blank(start) || !ISO.test(start)) continue;
        const first = git(dir, ["log", "--first-parent", "--no-merges", "--reverse", "--format=%ct", `${added}..${end}`, "--", ...paths]).split("\n")[0];
        if (!first) continue;
        const firstMs = Number(first) * 1000;
        const startMs = Date.parse(start.length === 17 ? start.replace("Z", ":00Z") : start);
        if (startMs > firstMs + 60000) {
          findings.push(`P${n}: Start ${start} is later than the first artifact commit at ${new Date(firstMs).toISOString().replace(".000", "")}`);
        }
      }
    }
  } catch {
    // A log outside git, or a git failure, skips the check.
  }
}

// Check 13: a Complete: P<n> line is not timed before the first commit of that
// phase's artefacts (0000617). P1 to P3 use the paths of check 10. P4 uses the
// changelog, because ship writes it before this check and writes the archive after.
// A phase with no such commit, a log outside git, and a git failure are skipped.
{
  const COMPLETE_PATHS = {
    1: ["requirements", "scope.md", "execution-plan.md", "risk-register.md", "story-map.md", "domain-glossary.md"]
      .map((p) => `:(top)plan/current/${p}`),
    2: [":(top)", ":(top,exclude)plan", ":(top,exclude)docs", ":(top,exclude)product.yml"],
    3: ["verification-report.md", "security-report.md", "acceptance-evidence.md"].map((p) => `:(top)plan/current/${p}`),
    4: [":(top)plan/changelog"],
  };
  const git = (cwd, args) =>
    execFileSync("git", args, { cwd, encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  try {
    const dir = dirname(file);
    const added = merged ? "" : git(dir, ["log", "--follow", "--diff-filter=A", "--format=%H", "-1", "--", basename(file)]);
    const end = added ? rangeEnd(git, dir) : "HEAD";
    if (added && added !== end) {
      const first = {};
      let fence = null;
      text.split("\n").forEach((row, i) => {
        const f = /^\s*(```|~~~)/.exec(row);
        if (f) { fence = fence === null ? f[1] : fence === f[1] ? null : fence; return; }
        if (fence !== null) return;
        const m = /^\s*(?:[-*]\s*)?Complete:\s*P([1-4])\b[^\n]*?(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?Z)/.exec(row);
        if (!m) return;
        const n = Number(m[1]);
        if (!(n in first)) {
          first[n] = git(dir, ["log", "--reverse", "--format=%ct", `${added}..${end}`, "--", ...COMPLETE_PATHS[n]]).split("\n")[0];
        }
        if (!first[n]) return;
        const firstMs = Number(first[n]) * 1000;
        const doneMs = Date.parse(m[2].length === 17 ? m[2].replace("Z", ":00Z") : m[2]);
        if (doneMs + 60000 < firstMs) {
          findings.push(`Early Complete: P${n} (line ${i + 1}) is timed ${m[2]}, before the first artefact commit at ${new Date(firstMs).toISOString().replace(".000", "")}`);
        }
      });
    }
  } catch {
    // A log outside git, or a git failure, skips the check.
  }
}

const total = field(text, "Total wall clock");
if (blank(total) || /^not recorded$/i.test(total)) {
  findings.push(`Total wall clock: blank or "not recorded"`);
}

if (merged) console.log("build-log-check: checks 10 and 13 skipped: the log holds a Merged: line");
if (findings.length === 0) {
  console.log("build-log-check: clean");
  process.exit(0);
}
console.log(`build-log-check: ${findings.length} finding(s)`);
for (const f of findings) console.log(`  ✖ ${f}`);
process.exit(1);
