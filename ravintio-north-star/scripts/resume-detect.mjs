#!/usr/bin/env node
/**
 * resume-detect.mjs: read-only resume signal detection.
 *
 * Usage: node resume-detect.mjs [projectDir]
 *
 * Prints one fixed line per finding, in check order. It never prints file
 * text. Ids appear only after they pass a strict pattern. Writes nothing and
 * always exits 0.
 *
 * Untracked P3 report: when git lists verification-report.md, security-report.md,
 * or acceptance-evidence.md in plan/current/ as untracked and the build log holds
 * no `### P3:` heading, the script prints `untracked P3 report: no P3 block` after
 * the `last phase` line. A git failure prints nothing.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] || process.cwd();
const p = (...parts) => join(root, ...parts);
const out = [];

function read(path) {
  try {
    return readFileSync(path, "utf-8");
  } catch {
    return null;
  }
}

function list(dir) {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

// Run git in the project root. Returns trimmed stdout, or null on any failure.
function git(...args) {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"], timeout: 1500 }).trim();
  } catch {
    return null;
  }
}

try {
  const currentEntries = () => list(p("plan", "current")).filter((n) => n !== ".gitkeep");
  const artifacts = currentEntries().length > 0;
  const sentinel = existsSync(p("plan", ".orchestrator-active"));

  // 1. Artifacts in plan/current.
  if (artifacts) out.push("plan/current has artifacts");

  // 2. Interrupted ship.
  if (sentinel && !artifacts) out.push("interrupted ship: sentinel present, plan/current empty");

  // 3 to 6. Presence files.
  if ([p(".feature-id"), p("plan", ".feature-id"), p("plan", "current", ".feature-id")].some(existsSync)) {
    out.push("feature id file present");
  }
  if (existsSync(p("plan", "current", ".skips"))) out.push("skips file present");
  if (existsSync(p("plan", "current", "pause.md"))) out.push("pause record present");
  if (existsSync(p("plan", "current", "park.md"))) out.push("park record present");

  // Build log lines, with a leading "- " bullet removed.
  const logText = read(p("plan", "current", "build-log.md"));
  const log = logText === null ? [] : logText.split(/\r?\n/).map((l) => l.replace(/^- /, ""));

  // 7. Open stop.
  if (sentinel || artifacts) {
    const last = (prefix) => log.reduce((acc, l, i) => (l.startsWith(prefix) ? i : acc), -1);
    const b = last("Blocked:");
    if (b >= 0 && b > last("Resolved:")) out.push("open stop: Blocked with no Resolved");
  }

  // 8. Units in progress.
  const unitOk = /^(?:(?:REQ|U)-\d{3}(?: (?:test-writer|implementer|refactor|validate|ship|inline))?|P[0-4] cycle \d{1,2})$/;
  log.forEach((l, i) => {
    const m = /^In progress: (.*?) \(([^()]*)\)\s*$/.exec(l);
    if (!m) return;
    const unit = m[1];
    const done = log.slice(i + 1).some((d) => d.startsWith(`Done: ${unit}`));
    if (!done) out.push(`unit in progress: ${unitOk.test(unit) ? unit : "unreadable"}`);
  });

  // 9. Discovery.
  if (artifacts) {
    out.push(existsSync(p("plan", "current", "discovery.md")) ? "discovery.md present" : "discovery.md missing");
  }

  // 10. Last phase.
  let phase = null;
  for (const l of log) {
    const m = /^### P([0-4]):/.exec(l);
    if (m) phase = m[1];
  }
  if (phase !== null) out.push(`last phase: P${phase}`);

  // An untracked P3 report with no P3 block: the session ended before it committed and logged P3 (0000635).
  if (!log.some((l) => /^### P3:/.test(l))) {
    const reports = ["verification-report.md", "security-report.md", "acceptance-evidence.md"].map((n) => `plan/current/${n}`);
    const status = git("status", "--porcelain", "--untracked-files=all", "--", ...reports);
    if (status !== null && status.split("\n").some((l) => l.startsWith("??"))) out.push("untracked P3 report: no P3 block");
  }
  // 11. North star and roadmap (ADR-0002, ADR-0003).
  const ns = read(p("plan", "north-star.md"));
  const body = ns === null ? "" : ns.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const goal = /^## Goal\s*\r?\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(body)?.[1] ?? body;
  if (goal.trim() === "" || goal.includes("{{")) {
    out.push("north star missing");
  } else if (/^status:\s*"?achieved"?\s*$/m.test(ns)) {
    out.push("north star achieved");
  } else {
    out.push("north star active");
    const roadmap = read(p("plan", "roadmap.md"));
    if (roadmap === null) {
      out.push("no roadmap");
    } else {
      const idOk = /^\d{7}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
      const rows = roadmap.split(/\r?\n/)
        .filter((l) => /^\|\s*\d+\s*\|/.test(l))
        .map((l) => l.split("|").map((c) => c.trim().replace(/`/g, "")))
        .map((c) => ({ id: c[2], status: c[5] }));
      const name = (r) => (idOk.test(r.id) ? r.id : "unreadable");
      const active = rows.find((r) => r.status === "active");
      const planned = rows.find((r) => r.status === "planned");
      if (active) out.push(`roadmap: feature active: ${name(active)}`);
      else if (planned) out.push(`roadmap: next feature: ${name(planned)}`);
      else out.push("roadmap: no planned feature");
    }
  }
} catch {
  // Report what was found so far.
}

process.stdout.write((out.length ? out : ["no resume signals"]).join("\n") + "\n");
process.exit(0);
