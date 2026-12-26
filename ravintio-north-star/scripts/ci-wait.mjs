#!/usr/bin/env node
// Waits for CI on a PR head commit (0000030 ADR-0025). North-star Step 5 runs it.
//
// Usage: node ci-wait.mjs <checks|close> <sha> --repo <owner/repo> [--timeout-min N] [--interval-s N]
//
//   checks  Before the squash. Polls the check runs of the head commit while any run is
//           queued or in progress. Prints one "name=conclusion" pair per run.
//           Exit 0 when every run ends success, skipped, or neutral. Exit 1 when one fails.
//           Exit 3 when no run starts, or the runs do not end, before the time-out (default 10).
//   close   After the squash. Polls the workflow runs of the head commit until it has two
//           runs or more and none is open. The latest run is the close run, which holds the
//           branch cleanup job. Exit 0 when it ends, 3 on time-out (default 5).
//
// The interval defaults to 6 seconds. A bad argument or a failed API read exits 2 with one
// stderr line. The script calls gh with an argument array and never a shell. RAVINTIO_GH
// names another gh program, for tests. The script writes no file.

import { execFileSync } from "node:child_process";

function refuse(message) {
  process.stderr.write(`ci-wait: ${message}\n`);
  process.exit(2);
}

const USAGE = "usage: ci-wait.mjs <checks|close> <sha> --repo <owner/repo> [--timeout-min N] [--interval-s N]";
const args = process.argv.slice(2);
const [mode, sha] = args;
if (mode !== "checks" && mode !== "close") refuse(USAGE);
if (!/^[0-9a-f]{40}$/.test(sha ?? "")) refuse("the sha must be 40 hex characters");
let repo = "";
let timeoutMin = mode === "checks" ? 10 : 5;
let intervalS = 6;
for (let i = 2; i < args.length; i++) {
  const value = args[i + 1];
  if (args[i] === "--repo" && value) repo = args[++i];
  else if (args[i] === "--timeout-min" && value) timeoutMin = Number(args[++i]);
  else if (args[i] === "--interval-s" && value) intervalS = Number(args[++i]);
  else refuse(`unknown argument ${args[i]}`);
}
if (!/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(repo) || repo.includes("..")) refuse("--repo must be owner/repo");
if (!(timeoutMin >= 0) || !(intervalS >= 0)) refuse("--timeout-min and --interval-s must be 0 or more");

const GH = process.env.RAVINTIO_GH || "gh";
function api(path) {
  try {
    return JSON.parse(execFileSync(GH, ["api", path], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
  } catch {
    refuse(`the read of ${path} failed`);
  }
}

function sleep(seconds) {
  if (seconds > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, seconds * 1000);
}

const OPEN = new Set(["queued", "in_progress", "waiting", "pending", "requested"]);
const PASS = new Set(["success", "skipped", "neutral"]);
const deadline = Date.now() + timeoutMin * 60_000;

for (;;) {
  if (mode === "checks") {
    const runs = api(`repos/${repo}/commits/${sha}/check-runs`).check_runs ?? [];
    if (runs.length > 0 && !runs.some((r) => OPEN.has(r.status))) {
      console.log(runs.map((r) => `${r.name}=${r.conclusion}`).join(" "));
      process.exit(runs.every((r) => PASS.has(r.conclusion)) ? 0 : 1);
    }
    if (Date.now() >= deadline) {
      process.stderr.write(runs.length === 0
        ? `ci-wait: no check run started within ${timeoutMin} minutes\n`
        : `ci-wait: the check runs did not end within ${timeoutMin} minutes\n`);
      process.exit(3);
    }
  } else {
    const runs = api(`repos/${repo}/actions/runs?head_sha=${sha}`).workflow_runs ?? [];
    if (runs.length >= 2 && !runs.some((r) => r.status !== "completed")) {
      console.log(`ci-wait: close run done (${runs.length} runs on the head)`);
      process.exit(0);
    }
    if (Date.now() >= deadline) {
      process.stderr.write(`ci-wait: the close run did not end within ${timeoutMin} minutes\n`);
      process.exit(3);
    }
  }
  sleep(intervalS);
}
