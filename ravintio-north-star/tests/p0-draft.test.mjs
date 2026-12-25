// req-002-p0-draft: p0-draft.mjs drafts the P0 artifacts from a matching earlier run (0000077, ADR-0062).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PACK, runScript, tempDir, SOURCE_ONLY } from "./helpers.mjs";

const OLD = "0000004-demo-run-2";
const NEW = "0000009-demo-run-3";
const ARCHIVE = `plan/_archive/${OLD}-2026-12-01`;

function repo(t, { current = true, version = "0.7.0" } = {}) {
  const dir = tempDir(t);
  mkdirSync(join(dir, ARCHIVE), { recursive: true });
  writeFileSync(join(dir, "product.yml"), `id: "x"\nversion: "${version}"\n`);
  writeFileSync(join(dir, ARCHIVE, "discovery.md"),
    `# Discovery - ${OLD}\n\n| Git pre-flight | \`feat/${OLD} starts at origin/main\` |\n- Current version: \`product.yml\` reads \`0.4.0\`.\n- Comparison run: 0000002 with a mean of 5.\n`);
  writeFileSync(join(dir, ARCHIVE, "design.md"),
    `# Design - ${OLD}\n\n- Feature ID: ${OLD}\n- Version: 0.4.0 to 0.5.0 (minor)\n\n## Confirmation\nAgent confirmed against plan/north-star.md: yes // Date and Time confirmed: 01 Dec 2026 @ 01:00 AM UTC\n`);
  writeFileSync(join(dir, ARCHIVE, "feature-brief.md"),
    `# Feature Brief - demo-run-2\n\n**Feature ID:** ${OLD}\n\n| demo-run-2 | story | must-have | 1 |\n`);
  if (current) mkdirSync(join(dir, "plan/current"), { recursive: true });
  return dir;
}

const draft = (dir, args = [NEW, "--from", ARCHIVE]) => runScript("scripts/p0-draft.mjs", args, { cwd: dir });
const read = (dir, f) => readFileSync(join(dir, "plan/current", f), "utf8");

test("req-002-p0-draft: the drafts name the new id and versions and drop the confirmation", (t) => {
  const dir = repo(t);
  const r = draft(dir);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ["discovery.md", "design.md", "feature-brief.md"]) {
    const text = read(dir, f);
    assert.doesNotMatch(text, /0000004|demo-run-2\b/, `${f} still names the old run`);
    assert.doesNotMatch(text, /Agent confirmed against/, `${f} keeps the confirmation`);
    assert.match(r.stdout, new RegExp(`wrote plan/current/${f}`));
  }
  assert.match(read(dir, "design.md"), /- Feature ID: 0000009-demo-run-3\n- Version: 0\.7\.0 to 0\.8\.0 \(minor\)/);
  assert.match(read(dir, "discovery.md"), /feat\/0000009-demo-run-3 starts/);
  assert.match(read(dir, "discovery.md"), /reads `0\.7\.0`/);
  assert.match(read(dir, "feature-brief.md"), /\| demo-run-3 \| story/);
});

test("req-002-p0-draft: a line with another feature id gets a Review line, and an existing file stays", (t) => {
  const dir = repo(t);
  writeFileSync(join(dir, "plan/current/design.md"), "mine\n");
  const r = draft(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(read(dir, "design.md"), "mine\n");
  assert.match(r.stdout, /kept plan\/current\/design\.md/);
  assert.match(r.stdout, /^Review: plan\/current\/discovery\.md:5: - Comparison run: 0000002/m);
  assert.doesNotMatch(r.stdout, /Review: [^\n]*0000009-demo-run-3 starts/);
});

test("req-002-p0-draft: each refusal exits 2 and writes no file", (t) => {
  const cases = [
    [repo(t), ["bad-id", "--from", ARCHIVE], "a bad feature id"],
    [repo(t), [NEW, "--from", "plan/_archive/none"], "a missing archive"],
    [repo(t), [NEW], "no --from"],
    [repo(t, { current: false }), [NEW, "--from", ARCHIVE], "no plan/current"],
  ];
  for (const [dir, args, why] of cases) {
    const r = draft(dir, args);
    assert.equal(r.status, 2, `${why}: ${r.stdout}`);
    assert.match(r.stderr, /^p0-draft: /, why);
    if (existsSync(join(dir, "plan/current"))) assert.deepEqual(readdirSync(join(dir, "plan/current")), [], why);
  }
});

test("req-002-p0-draft: the script ends in under 2 s", (t) => {
  const dir = repo(t);
  const start = Date.now();
  assert.equal(draft(dir).status, 0);
  assert.ok(Date.now() - start < 2000);
});

test("req-002-p0-draft: the P0 start reference and the overview name the draft", SOURCE_ONLY, () => {
  const ref = readFileSync(join(PACK, "skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md"), "utf8");
  const step = ref.split("\n").find((l) => l.includes("rule: p0-start-discovery-md")) ?? "";
  assert.match(step, /Like run:/);
  assert.match(step, /p0-draft\.mjs|Draft:/);
  const overview = readFileSync(join(PACK, "..", "docs/architecture-overview.md"), "utf8");
  assert.match(overview, /p0-draft\.mjs/);
});

// 0000080 REQ-002: the drafts carry the current facts and the prose check (ADR-0066).
function factRepo(t) {
  const dir = repo(t);
  const like = join(dir, ARCHIVE);
  writeFileSync(join(like, "discovery.md"), [
    `# Discovery - ${OLD}`, "",
    "| Detection signal | `the pack source sits beside plan/_archive/0000003-old-2026-11-30` |",
    `| Git pre-flight | \`feat/${OLD} starts at origin/main (PR #3) plus its merge record\` |`,
    "- Current version: `product.yml` reads `0.4.0`.",
    "- Prior features: `0000003-old` (2026-11-30) shipped the last row.",
    "- Backlog: `0000001` serves no row, so the run leaves it.",
    "- Comparison runs: this line runs on for far too many words so that the prose check flags it as one sentence that is much longer than the limit allows here.", "",
  ].join("\n"));
  writeFileSync(join(like, "design.md"), `# Design - ${OLD}\n\n- Adoption mode: standard-iterative (signal: pack source beside the 0000003 archive)\n- Version: 0.4.0 to 0.5.0 (minor)\n`);
  writeFileSync(join(like, "feature-brief.md"), `# Feature Brief - demo-run-2\n\n> The agent drafted this brief from roadmap row 4 and \`plan/north-star.md\`.\n`);
  writeFileSync(join(like, "build-log.md"), "| Pipeline start | `2026-12-01T01:00:00Z` |\n");
  const newest = "0000008-latest-2026-12-04";
  mkdirSync(join(dir, "plan/_archive", newest), { recursive: true });
  writeFileSync(join(dir, "plan/_archive", newest, "build-log.md"), "| Pipeline start | `2026-12-04T01:00:00Z` |\n");
  mkdirSync(join(dir, "plan/changelog"), { recursive: true });
  writeFileSync(join(dir, "plan/changelog/0000008-latest-2026-12-04.md"), "# Changelog\n\n**PR:** [#41](https://example.invalid/41). The north-star skill sets the link\n");
  writeFileSync(join(dir, "plan/roadmap.md"), `| Order | Feature id | Title |\n|---|---|---|\n| 12 | ${NEW} | Demo run 3 | x | planned | - |\n`);
  return dir;
}

test("req-002-draft-facts: the drafts name the newest archive, its PR, the version, the backlog, and the row", (t) => {
  const dir = factRepo(t);
  const r = draft(dir);
  assert.equal(r.status, 0, r.stderr);
  const disc = read(dir, "discovery.md");
  assert.match(disc, /^\| Detection signal \| `the pack source sits beside plan\/_archive\/0000008-latest-2026-12-04` \|$/m);
  assert.match(disc, /^\| Git pre-flight \| `feat\/0000009-demo-run-3 starts at origin\/main \(PR #41\) plus its merge record` \|$/m);
  assert.match(disc, /^- Current version: `product\.yml` reads `0\.7\.0`\.$/m);
  assert.match(disc, /^- Prior features: `0000008-latest` \(2026-12-04\) shipped the last row\.$/m);
  assert.match(disc, /^- Backlog: none open\.$/m);
  assert.match(read(dir, "design.md"), /signal: pack source beside the 0000008 archive/);
  assert.match(read(dir, "feature-brief.md"), /from roadmap row 12 and/);
  assert.doesNotMatch(r.stdout, /Review: [^\n]*(Detection signal|Git pre-flight|Prior features|Backlog:|Adoption mode)/);
});

test("req-002-draft-facts: a prose breach in a draft prints as a Review line", (t) => {
  const dir = factRepo(t);
  const r = draft(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Review: plan\/current\/discovery\.md:\d+ sentence-length/m);
});

// 0000082 REQ-001: --phase 1 and --phase 3 draft the P1 files and P3 reports (ADR-0068).
function phaseRepo(t) {
  const dir = repo(t);
  const a = join(dir, ARCHIVE);
  mkdirSync(join(a, "requirements"), { recursive: true });
  for (const f of ["story-map.md", "execution-plan.md", "scope.md", "risk-register.md", "domain-glossary.md"]) {
    writeFileSync(join(a, f), `# ${f} - ${OLD}\n\n**Feature:** ${OLD}\n**Version:** 0.5.0\n`);
  }
  writeFileSync(join(a, "requirements/req-001-measure.md"), `# REQ-001\n\n**Feature:** ${OLD}\n`);
  writeFileSync(join(a, "requirements/req-002-demo-run-2.md"), `# REQ-002\n`);
  for (const f of ["verification-report.md", "security-report.md", "acceptance-evidence.md"]) {
    writeFileSync(join(a, f), `# ${f} - ${OLD}\n\n**Feature:** ${OLD}\n`);
  }
  return dir;
}

test("req-001-phase-drafts: --phase 1 drafts the P1 files and each requirement", (t) => {
  const dir = phaseRepo(t);
  const r = draft(dir, [NEW, "--from", ARCHIVE, "--phase", "1"]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ["story-map.md", "execution-plan.md", "scope.md", "risk-register.md", "domain-glossary.md", "requirements/req-001-measure.md"]) {
    assert.match(read(dir, f), new RegExp(`\\*\\*Feature:\\*\\* ${NEW}`), f);
    assert.match(r.stdout, new RegExp(`wrote plan/current/${f}`));
  }
  assert.match(read(dir, "scope.md"), /\*\*Version:\*\* 0\.8\.0/);
  assert.ok(existsSync(join(dir, "plan/current/requirements/req-002-demo-run-3.md")), "the file name takes the new slug");
  assert.ok(!existsSync(join(dir, "plan/current/design.md")), "no P0 file");
  assert.ok(!existsSync(join(dir, "plan/current/security-report.md")), "no P3 file");
});

test("req-001-phase-drafts: --phase 3 drafts the three reports", (t) => {
  const dir = phaseRepo(t);
  const r = draft(dir, [NEW, "--from", ARCHIVE, "--phase", "3"]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ["verification-report.md", "security-report.md", "acceptance-evidence.md"]) {
    assert.match(read(dir, f), new RegExp(NEW), f);
  }
  assert.deepEqual(readdirSync(join(dir, "plan/current")).sort(), ["acceptance-evidence.md", "security-report.md", "verification-report.md"]);
});

test("req-001-phase-drafts: a bad phase, or a like run with no file for it, exits 2 and writes nothing", (t) => {
  for (const [args, dir] of [[["--phase", "2"], phaseRepo(t)], [["--phase", "3"], repo(t)]]) {
    const r = draft(dir, [NEW, "--from", ARCHIVE, ...args]);
    assert.equal(r.status, 2, r.stdout);
    assert.match(r.stderr, /^p0-draft: /);
    assert.deepEqual(readdirSync(join(dir, "plan/current")), []);
  }
});

// req-001-fresh-facts (0000094, ADR-0074): the draft takes the comparison runs and the
// P0 target from plan/token-baseline.md.
const section = (id, p0, total, responses) => `## Re-measure: ${id}

### Input tokens

| Phase | Uncached | Cache read | Cache write | Total | Responses |
|-------|----------|------------|-------------|-------|-----------|
| P0 | 0 | 0 | 0 | 0 | ${p0} |
| Total | 0 | ${total} | 0 | ${total} | ${responses} |
`;
const BASELINE = `# Token baseline

## Input tokens

| Total | 0 | 0 | 0 | 6000 | 60 |

${section("0000001-r-a", 9, 100000, 10)}
${section("0000002-r-b", 5, 90000, 10)}
${section(OLD, 7, 80000, 10)}
${section("0000006-r-d", 4, 70000, 10)}`;

function remeasureRepo(t) {
  const dir = repo(t);
  writeFileSync(join(dir, "plan/token-baseline.md"), BASELINE);
  writeFileSync(join(dir, ARCHIVE, "discovery.md"), `# Discovery - ${OLD}

- It compares with 0000002 and 0000001.
- Means of the clean runs:
  - \`0000001-r-a\`: 10,000
  - \`0000002-r-b\`: 9,000
- In 0000002, P0 took 5 responses.
- Rows 0000002 and 0000044 shipped first.
- Runs 0000006 and 0000001 began elsewhere.
- It repeats 0000002, and compares with 0000001 and 0000002.
`);
  mkdirSync(join(dir, ARCHIVE, "requirements"));
  writeFileSync(join(dir, ARCHIVE, "requirements/req-001-demo-run-2.md"), "- P0 takes no more than the 5 responses of 0000002.\n");
  return dir;
}

test("req-001-fresh-facts: AC-1 remeasures reads each section", async () => {
  const { remeasures } = await import(join(PACK, "scripts/run-facts.mjs"));
  const root = mkdtempSync(join(tmpdir(), "rns-facts-"));
  mkdirSync(join(root, "plan"));
  writeFileSync(join(root, "plan/token-baseline.md"), BASELINE);
  assert.deepEqual(remeasures(root).map((r) => [r.id, r.mean, r.p0]), [
    ["0000001-r-a", 10000, 9],
    ["0000002-r-b", 9000, 5],
    [OLD, 8000, 7],
    ["0000006-r-d", 7000, 4],
  ]);
  assert.deepEqual(remeasures(join(root, "none")), []);
  rmSync(root, { recursive: true, force: true });
});

test("req-001-fresh-facts: AC-2 the drafts name the last two re-measures and the P0 target", (t) => {
  const dir = remeasureRepo(t);
  const r = draft(dir);
  assert.equal(r.status, 0, r.stderr);
  const text = read(dir, "discovery.md");
  assert.match(text, /- It compares with 0000006 and 0000004\./);
  assert.match(text, /  - `0000004-demo-run-2`: 8,000\n  - `0000006-r-d`: 7,000\n- In/);
  assert.match(text, /- In 0000006, P0 took 4 responses\./);
  assert.match(text, /- Rows 0000002 and 0000044 shipped first\./, "a list with a non-re-measure id stays");
  assert.match(text, /- Runs 0000006 and 0000001 began elsewhere\./, "a list without the comparison run stays");
  assert.match(text, /- It repeats 0000006, and compares with 0000004 and 0000006\./);
  assert.doesNotMatch(r.stdout, /Review: [^\n]*(compares with|P0 took|`0000006-r-d`)/);
  const p1 = draft(dir, [NEW, "--from", ARCHIVE, "--phase", "1"]);
  assert.equal(p1.status, 0, p1.stderr);
  assert.match(read(dir, "requirements/req-001-demo-run-3.md"), /no more than the 4 responses of 0000006\./);
});
