// req-005-agent-merge: merge-guard allows two exact squash shapes and blocks the rest.
import { test } from "node:test";
import assert from "node:assert/strict";
import { runHook } from "./helpers.mjs";

const HOOK = "hooks/enforcement/merge-guard.mjs";
const bash = (command) => ({ tool_name: "Bash", tool_input: { command } });

const ALLOWED = [
  "gh pr merge 12 --squash",
  "gh pr merge 12 --squash --delete-branch",
  "  gh pr merge 7 --squash  ",
  "gh api -X PUT repos/acme/app/pulls/12/merge -f merge_method=squash",
  "gh api -X PUT repos/acme-co/my.app_1/pulls/3/merge -f merge_method=squash",
];

const BLOCKED = [
  "gh pr merge 12",
  "gh pr merge 12 --rebase",
  "gh pr merge 12 --merge",
  "gh pr merge 12 --squash --admin",
  "gh pr merge 12 --squash --auto",
  "gh pr merge --squash",
  "gh pr merge feat/x --squash",
  "gh pr merge 12 --squash && rm -rf .",
  "gh pr merge 12 --squash; echo done",
  "gh pr merge 12 --squash | cat",
  "gh pr merge 12 --squash > out.txt",
  "gh pr merge $(echo 12) --squash",
  "gh pr merge `echo 12` --squash",
  "gh pr merge 12 --squash\ngh pr merge 13 --merge",
  "echo x && gh pr merge 12 --squash",
  "gh api -X PUT repos/acme/app/pulls/12/merge",
  "gh api -X PUT repos/acme/app/pulls/12/merge -f merge_method=merge",
  "gh api -X PUT repos/acme/app/pulls/12/merge -f merge_method=rebase",
  "gh api -X PUT repos/acme/app/pulls/12/merge -f merge_method=squash -f sha=abc",
  "gh api -X POST repos/acme/app/merges -f base=main -f head=x",
  "gh api -X PUT repos/../x/pulls/1/merge -f merge_method=squash",
  "gh api -X PUT repos/acme/../pulls/1/merge -f merge_method=squash",
  "gh api --method PUT repos/acme/app/pulls/12/merge -f merge_method=squash",
  "curl -X PUT https://api.github.com/repos/acme/app/pulls/12/merge",
];

for (const command of ALLOWED) {
  test(`req-005-agent-merge: allows ${JSON.stringify(command)}`, () => {
    const r = runHook(HOOK, bash(command));
    assert.equal(r.status, 0, r.stdout + r.stderr);
  });
}

for (const command of BLOCKED) {
  test(`req-005-agent-merge: blocks ${JSON.stringify(command)}`, () => {
    const r = runHook(HOOK, bash(command));
    assert.equal(r.status, 2, `expected a block for ${command}`);
    assert.match(r.stdout, /merge-guard/);
  });
}

test("req-005-agent-merge: passes commands that name no merge", () => {
  for (const command of ["git status", "git merge --no-edit FETCH_HEAD", "gh api repos/acme/app/pulls/12"]) {
    assert.equal(runHook(HOOK, bash(command)).status, 0, command);
  }
});

test("req-005-agent-merge: passes non-Bash tools and bad input", () => {
  assert.equal(runHook(HOOK, { tool_name: "Write", tool_input: {} }).status, 0);
});

test("req-005-agent-merge: decides in under 1 s (NFR-002)", () => {
  const start = process.hrtime.bigint();
  runHook(HOOK, bash("gh pr merge 12 --squash"));
  const ms = Number(process.hrtime.bigint() - start) / 1e6;
  assert.ok(ms < 1000, `took ${ms} ms`);
});
