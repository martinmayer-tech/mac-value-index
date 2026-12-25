#!/usr/bin/env node
/**
 * PreToolUse hook (matcher: Bash): merge guard (ADR-0007).
 *
 * Fail-closed design. A raw-text tripwire runs on the whole command, before
 * any parsing and whatever the length. It trips on:
 *   - `pr` then whitespace then `merge`, as words, anywhere
 *   - a GitHub API merge path (`pulls/<n>/merge`)
 *   - `gh` and `api` and `merge` in one command
 * A command that trips the wire passes only when the whole command, with
 * outer spaces and tabs trimmed, matches one of two exact squash-merge shapes:
 *   - gh pr merge <n> --squash [--delete-branch]
 *   - gh api -X PUT repos/<owner>/<repo>/pulls/<n>/merge -f merge_method=squash
 * The shapes admit no chaining, pipe, redirect, substitution, or newline.
 * Every other command that trips the wire is blocked.
 * Commands that do not trip the wire pass.
 *
 * The hook never runs, evaluates, or shells out the command text.
 * Out of scope: `git push` to main. Branch protection covers it.
 *
 * Exit codes: 0 = pass, 2 = block (message on stdout).
 * Malformed stdin and non-Bash tools exit 0, because no command text exists.
 */
import { readStdin } from "./read-stdin.mjs";

const PR_merge_RE = /\bpr\s+merge\b/;
const API_PATH_RE = /pulls\/[^\s/]*\/merge/;
const GH_RE = /\bgh\b/;
const API_RE = /\bapi\b/;
const merge_RE = /merge/;

// Owner and repo names: letters, digits, dot, underscore, and hyphen only.
// A name of only dots would make a relative path, so it never matches.
const NAME = "(?!\\.{1,2}/)[A-Za-z0-9._-]+";
const PR_NUMBER = "[1-9][0-9]*";
const ALLOWED_SHAPES = [
  new RegExp(`^gh pr merge ${PR_NUMBER} --squash( --delete-branch)?$`),
  new RegExp(
    `^gh api -X PUT repos/${NAME}/${NAME}/pulls/${PR_NUMBER}/merge -f merge_method=squash$`,
  ),
];

function block(reason) {
  const message =
    "[RAVINTIO] merge-guard: Merge blocked. " + reason +
    " Next step: run `gh pr merge {n} --squash [--delete-branch]` or" +
    " `gh api -X PUT repos/{owner}/{repo}/pulls/{n}/merge -f merge_method=squash`" +
    " as a command on its own, after a clean P3 and green CI." +
    " To write a file that names a merge command, use the Write tool." +
    " To raise a PR, write the request file with the Write tool, then run" +
    " `gh api repos/{owner}/{repo}/pulls --input {file}` on its own." +
    " To search text, use the Grep tool, or a read whose text names no merge command." +
    " Run each read on its own, apart from any log write." +
    " See ravintio-north-star/standards/hook-enforcement.md.\n";
  // Claude Code shows the agent stderr on exit 2. Stdout keeps the tests' view.
  process.stderr.write(message);
  process.stdout.write(message);
  process.exit(2);
}

function trips(command) {
  return (
    PR_merge_RE.test(command) ||
    API_PATH_RE.test(command) ||
    (GH_RE.test(command) && API_RE.test(command) && merge_RE.test(command))
  );
}

function allowed(command) {
  const trimmed = command.replace(/^[ \t]+|[ \t]+$/g, "");
  return ALLOWED_SHAPES.some((re) => re.test(trimmed));
}

let command = "";
try {
  const input = JSON.parse(await readStdin());
  const tool = input?.tool_name;
  if (tool && tool !== "Bash") process.exit(0);
  command = String(input?.tool_input?.command ?? "");
} catch {
  process.exit(0);
}

if (!trips(command)) process.exit(0);
if (allowed(command)) process.exit(0);
block("The command is not one of the two allowed squash-merge shapes.");
