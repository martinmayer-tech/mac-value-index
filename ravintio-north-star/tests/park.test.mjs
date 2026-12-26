// req-001-park-rest and req-002-park-rules: park.mjs raises the chore PR through the
// REST API, and the park rules name that form (feature 0000036).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PACK } from "./helpers.mjs";
import { fakeGh } from "./gh-fake.mjs";

const SCRIPT = join(PACK, "skills/ravintio-orchestrator/scripts/park.mjs");
const REPO = "acme/widget";
const BRANCH = "feat/0000099-demo";
const CHORE = "chore/park-0000099-demo";
const LIST = `repos/${REPO}/pulls?head=${encodeURIComponent(`acme:${CHORE}`)}&state=all`;
const CREATE = `repos/${REPO}/pulls`;
const ENTRY_PATH = "plan/backlog/0000100-park-demo/entry.md";
const GIT_ENV = {
  GIT_AUTHOR_NAME: "Test", GIT_AUTHOR_EMAIL: "test@example.invalid",
  GIT_COMMITTER_NAME: "Test", GIT_COMMITTER_EMAIL: "test@example.invalid",
  GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1",
};

function sh(cwd, ...args) {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", env: { ...process.env, ...GIT_ENV } });
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

// A work repo on the feature branch, with a local bare remote and an entry outside the tree.
function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "park-"));
  const remote = join(dir, "remote.git");
  const work = join(dir, "work");
  spawnSync("git", ["init", "-q", "--bare", "-b", "main", remote]);
  spawnSync("git", ["init", "-q", "-b", "main", work]);
  writeFileSync(join(work, "README.md"), "demo\n");
  sh(work, "add", "README.md");
  sh(work, "commit", "-q", "-m", "init");
  sh(work, "remote", "add", "origin", remote);
  sh(work, "push", "-q", "origin", "main");
  sh(work, "checkout", "-q", "-b", BRANCH);
  const entry = join(dir, "entry.md");
  writeFileSync(entry, `# Parked\n\n**Parked branch:** ${BRANCH}\n`);
  return { dir, remote, work, entry };
}

function finishPr(fx, responses, extra = ["--repo", REPO]) {
  const gh = fakeGh(responses);
  const r = spawnSync(process.execPath, [SCRIPT, "finish-pr", "--entry", fx.entry, "--backlog-id", "0000100", ...extra], {
    cwd: fx.work, encoding: "utf8", env: { ...gh.env, ...GIT_ENV },
  });
  const calls = readFileSync(join(gh.dir, "args.log"), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  return { r, calls };
}

test("req-001-park-rest: finish-pr lists and creates the chore PR through gh api", () => {
  const fx = fixture();
  const { r, calls } = finishPr(fx, {
    [LIST]: [{ json: [] }],
    [CREATE]: [{ json: { html_url: `https://github.com/${REPO}/pull/7` } }],
  });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /https:\/\/github\.com\/acme\/widget\/pull\/7/);
  assert.equal(sh(fx.work, "branch", "--show-current"), "main");
  assert.match(sh(fx.remote, "show", `${CHORE}:${ENTRY_PATH}`), /\*\*Parked branch:\*\* feat\/0000099-demo/);
  assert.deepEqual(calls.map((c) => c[c.length - 1]), [LIST, CREATE]);
  assert.ok(calls.every((c) => c[0] === "api" && !c.includes("pr")), "every call is gh api");
  const create = calls[1];
  for (const want of ["-X", "POST", "title=chore(backlog): park 0000099-demo", `head=${CHORE}`, "base=main"]) {
    assert.ok(create.includes(want), `create holds ${want}`);
  }
  assert.ok(create.some((a) => a.startsWith("body=Files the parked backlog entry")), "create holds the body");
});

test("req-001-park-rest: a found PR skips the chore branch", () => {
  const fx = fixture();
  const { r, calls } = finishPr(fx, { [LIST]: [{ json: [{ number: 7 }] }] });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /already exists/);
  assert.equal(calls.length, 1);
  assert.equal(spawnSync("git", ["ls-remote", "--heads", fx.remote, CHORE], { encoding: "utf8" }).stdout, "");
});

test("req-001-park-rest: a failed create exits 1 on the feature branch", () => {
  const fx = fixture();
  const { r } = finishPr(fx, { [LIST]: [{ json: [] }], [CREATE]: [{ exit: 1 }] });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /^park: gh api/);
  assert.equal(sh(fx.work, "branch", "--show-current"), BRANCH);
});

test("req-001-park-rest: a missing or malformed --repo exits 1 before any git change", () => {
  for (const extra of [[], ["--repo", "acme"], ["--repo", "acme/widget/../x"], ["--repo", "-x/y"]]) {
    const fx = fixture();
    const before = sh(fx.work, "for-each-ref");
    const { r, calls } = finishPr(fx, {}, extra);
    assert.equal(r.status, 1, `${extra.join(" ")}: ${r.stdout}`);
    assert.match(r.stderr, /--repo/);
    assert.equal(calls.length, 0);
    assert.equal(sh(fx.work, "for-each-ref"), before);
    assert.equal(sh(fx.work, "branch", "--show-current"), BRANCH);
  }
});

test("req-001-park-rest: the script holds no gh pr call", () => {
  const code = readFileSync(SCRIPT, "utf8").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  assert.doesNotMatch(code, /['"]pr['"]/);
});

// The state a dry run must leave as it was: refs, branch, tree, and remote heads (0000042).
function state(fx) {
  return [
    sh(fx.work, "for-each-ref"),
    sh(fx.work, "branch", "--show-current"),
    sh(fx.work, "status", "--porcelain", "--untracked-files=all"),
    sh(fx.remote, "for-each-ref"),
  ];
}

function dryRun(fx, cmd, responses) {
  const gh = fakeGh(responses);
  const r = spawnSync(process.execPath, [SCRIPT, cmd, "--dry-run", "--entry", fx.entry, "--backlog-id", "0000100", "--repo", REPO], {
    cwd: fx.work, encoding: "utf8", env: { ...gh.env, ...GIT_ENV },
  });
  const calls = readFileSync(join(gh.dir, "args.log"), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  return { r, calls };
}

test("req-001-finish-pr-dry-run: finish-pr --dry-run lists, prints each step, and changes nothing", () => {
  const fx = fixture();
  const before = state(fx);
  const { r, calls } = dryRun(fx, "finish-pr", { [LIST]: [{ json: [] }] });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(calls.map((c) => c[c.length - 1]), [LIST]);
  assert.deepEqual(state(fx), before);
  const lines = r.stdout.split("\n").filter((l) => l.startsWith("dry run: "));
  const want = [
    new RegExp(`cut ${CHORE} from origin/main`),
    new RegExp(`write ${ENTRY_PATH}`),
    /commit "chore\(backlog\): park 0000099-demo"/,
    new RegExp(`push origin refs/heads/${CHORE}:refs/heads/${CHORE}`),
    new RegExp(`POST repos/${REPO}/pulls title="chore\\(backlog\\): park 0000099-demo" head="${CHORE}" base="main"`),
    /check out main/,
  ];
  assert.equal(lines.length, want.length, r.stdout);
  want.forEach((re, i) => assert.match(lines[i], re));
});

test("req-001-finish-pr-dry-run: a found PR prints the skip, and a failed list exits 1, with no change", () => {
  const fx = fixture();
  const before = state(fx);
  const found = dryRun(fx, "finish-pr", { [LIST]: [{ json: [{ number: 7 }] }] });
  assert.equal(found.r.status, 0, found.r.stderr);
  assert.match(found.r.stdout, /dry run: a PR for chore\/park-0000099-demo exists/);
  const failed = dryRun(fx, "finish-pr", { [LIST]: [{ exit: 1 }] });
  assert.equal(failed.r.status, 1);
  assert.match(failed.r.stderr, /^park: gh api/);
  assert.deepEqual(state(fx), before);
});

test("req-002-park-dry-run: park --dry-run prints the push before the PR steps and changes nothing", () => {
  const fx = fixture();
  mkdirSync(join(fx.work, "plan/current"), { recursive: true });
  writeFileSync(join(fx.work, "plan/current/park.md"), "# Park\n");
  sh(fx.work, "add", "plan/current/park.md");
  sh(fx.work, "commit", "-q", "-m", "park record");
  const before = state(fx);
  const { r, calls } = dryRun(fx, "park", { [LIST]: [{ json: [] }] });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(calls.length, 1);
  assert.deepEqual(state(fx), before);
  const push = r.stdout.indexOf(`dry run: push origin refs/heads/${BRANCH}:refs/heads/${BRANCH}`);
  const create = r.stdout.indexOf("dry run: POST");
  assert.ok(push >= 0 && create > push, r.stdout);
});

test("req-002-park-rules: rule resume-park and the Park Command name the REST form and --repo", () => {
  const ref = join(PACK, "skills/ravintio-orchestrator/references");
  const resume = readFileSync(join(ref, "orchestrator-resume-detection.md"), "utf8");
  const start = resume.indexOf("<!-- rule: resume-park -->");
  assert.ok(start >= 0, "the rule exists");
  const r = resume.slice(start, resume.indexOf("\n", start));
  assert.match(r, /gh api repos\/\{owner\}\/\{repo\}\/pulls\?head=/);
  assert.match(r, /--repo \{owner\}\/\{repo\}/);
  assert.doesNotMatch(r, /gh pr /);
  const cmds = readFileSync(join(ref, "orchestrator-session-commands.md"), "utf8");
  const at = cmds.indexOf("## Park Command");
  const park = cmds.slice(at, cmds.indexOf("\n## ", at + 1));
  assert.match(park, /--repo \{owner\}\/\{repo\}/);
  assert.match(park, /repos\/\{owner\}\/\{repo\}\/pulls/);
  assert.doesNotMatch(park, /gh pr /);
});

test("req-003-rules: the Park Command runs the dry run before a live park", () => {
  const cmds = readFileSync(join(PACK, "skills/ravintio-orchestrator/references/orchestrator-session-commands.md"), "utf8");
  const at = cmds.indexOf("## Park Command");
  const park = cmds.slice(at, cmds.indexOf("\n## ", at + 1));
  const dry = park.indexOf("park.mjs park --dry-run");
  assert.ok(dry >= 0, "the Park Command names park --dry-run");
  assert.ok(dry < park.indexOf("park.mjs park --entry"), "the dry run comes before the live park");
});
