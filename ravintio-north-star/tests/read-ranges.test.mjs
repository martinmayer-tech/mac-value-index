// req-001-read-ranges: the boot template tells the agent to read a range, not a whole file (ADR-0059).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";

const boot = readFileSync(join(PACK, "templates/standard-boot.md"), "utf8");

test("req-001-read-ranges: the boot template holds the read-range rule", () => {
  const line = boot.split("\n").find((l) => l.includes("**Read ranges:**"));
  assert.ok(line, "no Read ranges rule in the boot template");
  assert.match(line, /`grep -n`/);
  assert.match(line, /`sed/);
});

// 0000081 REQ-003: the boot names literal git add paths and the zsh word split (ADR-0067).
test("req-003-shell-rules: the boot template names the two shell rules", () => {
  const line = boot.split("\n").find((l) => l.includes("**Shell:**"));
  assert.ok(line, "the boot has a Shell directive");
  assert.match(line, /`git add`.*literal/);
  assert.match(line, /zsh/);
  assert.match(line, /\$VAR/);
});
