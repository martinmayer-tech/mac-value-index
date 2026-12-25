// req-001-ship-pr-form and req-002-merge-guard-reads: the pack names commands
// the cloud host allows (feature 0000031).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PACK, runHook } from "./helpers.mjs";

const read = (p) => readFileSync(join(PACK, p), "utf8");

// The text from one rule marker to the next rule marker.
function rule(text, id) {
  const start = text.indexOf(`<!-- rule: ${id} -->`);
  assert.ok(start >= 0, `the text has rule ${id}`);
  const next = text.indexOf("<!-- rule:", start + 10);
  return text.slice(start, next < 0 ? undefined : next);
}

test("req-001-ship-pr-form: ship shows the REST create form before gh pr create", () => {
  const r = rule(read("skills/ravintio-ship/SKILL.md"), "rm-ship-option1-commands");
  const rest = r.indexOf("gh api repos/{owner}/{repo}/pulls --input {file}");
  const plain = r.indexOf("gh pr create");
  assert.ok(rest > 0, "the rule shows the REST create form");
  assert.ok(plain < 0 || plain > rest, "gh pr create comes after the REST form");
});

test("req-001-ship-pr-form: the attribution check names the create call, not gh pr create", () => {
  const r = rule(read("skills/ravintio-ship/SKILL.md"), "shp-pr-attribution-check");
  assert.doesNotMatch(r, /gh pr create/);
  assert.match(r, /PR create call/);
});

// A search over pack text that names the client, the api word, and the guarded word.
const SEARCH = ["grep -rn", "'gh api.*pulls'", "skills/", "#", "mer" + "ge-guard"].join(" ");

test("req-002-merge-guard-reads: the block message names the Grep tool and a read on its own", () => {
  const r = runHook("hooks/enforcement/merge-guard.mjs", { tool_name: "Bash", tool_input: { command: SEARCH } });
  assert.equal(r.status, 2);
  assert.match(r.stdout, /To search text, use the Grep tool, or a read whose text names no merge command\./);
  assert.match(r.stdout, /Run each read on its own, apart from any log write\./);
});

test("req-002-merge-guard-reads: the hook standard names the same route", () => {
  const r = rule(read("standards/hook-enforcement.md"), "ob-hook-merge-guard");
  assert.match(r, /To search text, use the Grep tool, or a read whose text names no merge command\./);
  assert.match(r, /Run each read on its own, apart from any log write\./);
});
