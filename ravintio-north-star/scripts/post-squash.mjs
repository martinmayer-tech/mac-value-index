#!/usr/bin/env node
// Writes the post-squash records of one feature (0000030 ADR-0025). North-star Step 5 runs it
// from the repo root, after the close run ends and the branch reset.
//
// Usage: node post-squash.mjs <feature-id> <pr> <sha> --repo <owner/repo>
//
// It reads first, and writes nothing until every read and check passes:
//   - the PR: its closed_at time, and its head commit, which must equal <sha>
//   - the workflow runs on <sha>
//   - plan/roadmap.md, which must hold the feature row as "active"
//   - the newest plan/_archive/{feature-id}-*/build-log.md
//   - the newest plan/changelog/{feature-id}-*.md, whose PR field must read "pending"
// Then it writes, in this order:
//   1. the P4 close at closed_at, through build-log-close.mjs (ADR-0020)
//   2. the roadmap row set to "shipped" with the PR link, and a change-log line
//   3. "- CI duration: {s}s (run {id}, {now})" from the earliest run, if any run exists
//   4. "- Merged: PR #{pr} ({closed_at})", so the marker matches the squash time
//   5. the changelog PR field set to the PR link
// A refusal exits 2 with one stderr line and changes no file. The script calls gh with an
// argument array and never a shell. RAVINTIO_GH names another gh program, for tests.

import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, appendFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

function refuse(message) {
  process.stderr.write(`post-squash: ${message}\n`);
  process.exit(2);
}

const USAGE = "usage: post-squash.mjs <feature-id> <pr> <sha> --repo <owner/repo>";
const args = process.argv.slice(2);
const [fid, pr, sha] = args;
let repo = "";
for (let i = 3; i < args.length; i++) {
  if (args[i] === "--repo" && args[i + 1]) repo = args[++i];
  else refuse(`unknown argument ${args[i]}`);
}
if (!/^\d{7}-[a-z0-9]+(-[a-z0-9]+)*$/.test(fid ?? "")) refuse(USAGE);
if (!/^[1-9]\d*$/.test(pr ?? "")) refuse("the PR must be a number");
if (!/^[0-9a-f]{40}$/.test(sha ?? "")) refuse("the sha must be 40 hex characters");
if (!/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(repo) || repo.includes("..")) refuse("--repo must be owner/repo");

const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
const GH = process.env.RAVINTIO_GH || "gh";
function api(path) {
  try {
    return JSON.parse(execFileSync(GH, ["api", path], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
  } catch {
    refuse(`the read of ${path} failed`);
  }
}

// Reads.
const pull = api(`repos/${repo}/pulls/${pr}`);
const closedAt = pull?.closed_at;
if (typeof closedAt !== "string" || !ISO.test(closedAt)) refuse(`PR ${pr} has no closed_at time`);
if (pull?.head?.sha !== sha) refuse(`PR ${pr} head is not ${sha}`);
const runs = api(`repos/${repo}/actions/runs?head_sha=${sha}`)?.workflow_runs ?? [];

function newest(folder, test) {
  if (!existsSync(folder)) return null;
  const names = readdirSync(folder).filter(test).sort();
  return names.length ? join(folder, names[names.length - 1]) : null;
}
const archive = newest("plan/_archive", (n) => n.startsWith(`${fid}-`));
const log = archive && join(archive, "build-log.md");
if (!log || !existsSync(log)) refuse(`no archived build log for ${fid}`);
const changelog = newest("plan/changelog", (n) => n.startsWith(`${fid}-`) && n.endsWith(".md"));
if (!changelog) refuse(`no changelog for ${fid}`);
const changelogText = readFileSync(changelog, "utf8");
if (!changelogText.includes("**PR:** pending")) refuse(`${changelog} has no pending PR field`);
if (!existsSync("plan/roadmap.md")) refuse("plan/roadmap.md is missing");
const roadmap = readFileSync("plan/roadmap.md", "utf8").split("\n");
const row = roadmap.findIndex((l) => l.startsWith("| ") && l.includes(`| ${fid} |`));
if (row < 0 || !roadmap[row].endsWith("| active | - |")) refuse(`the roadmap row for ${fid} is not active`);

// Writes. The P4 close goes first, because it checks the log and refuses with no change.
const close = spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), "build-log-close.mjs"), log, "--end", closedAt], { encoding: "utf8" });
if (close.status !== 0) refuse(`build-log-close refused: ${(close.stderr || "").trim()}`);

const url = `https://github.com/${repo}/pull/${pr}`;
const now = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
roadmap[row] = roadmap[row].replace(/\| active \| - \|$/, `| shipped | [#${pr}](${url}) |`);
const text = roadmap.join("\n").replace(/\n+$/, "") + `\n- ${now}: ${fid} set to shipped (PR ${pr} squashed into main).\n`;
writeFileSync("plan/roadmap.md", text);

const lines = [];
if (runs.length > 0) {
  const first = [...runs].sort((a, b) => a.run_started_at.localeCompare(b.run_started_at))[0];
  const seconds = Math.round((Date.parse(first.updated_at) - Date.parse(first.run_started_at)) / 1000);
  lines.push(`- CI duration: ${seconds}s (run ${first.id}, ${now})`);
}
lines.push(`- Merged: PR #${pr} (${closedAt})`);
const body = readFileSync(log, "utf8");
appendFileSync(log, (body.endsWith("\n") ? "" : "\n") + lines.join("\n") + "\n");

writeFileSync(changelog, changelogText.replace("**PR:** pending", `**PR:** [#${pr}](${url})`));

console.log(`post-squash: ${fid} shipped as PR ${pr}, closed ${closedAt}`);
for (const l of lines) console.log(l);
