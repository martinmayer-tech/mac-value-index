#!/usr/bin/env node
/**
 * PostToolUse hook: prose on write (0000060 REQ-002, ADR-0050).
 *
 * After a Write or Edit to a Markdown file in scope, this hook checks the
 * file against the writing standard. It reports each rule whose count is
 * above the file's baseline in plan/state/prose-baseline.json. The report
 * is advisory. The hook blocks nothing and always exits 0.
 *
 * Reads the hook payload from stdin. On any error, the hook exits 0 silently.
 */

import fs from "node:fs";
import path from "node:path";
import { readStdin } from "./read-stdin.mjs";
import { checkText, RULES } from "./prose-rules.mjs";

const BASELINE = "plan/state/prose-baseline.json";
const MAX_BREACH_LINES = 10;

// Copied from scripts/prose-check.mjs. Setup copies only the hooks folder,
// so this hook cannot import the script. Keep the two copies in step.
const SCOPE_ROOTS = ["docs/", "ravintio-north-star/", "ravintio-overrides/", "plan/", "src/", ".github/"];
const SCOPE_SKIP = ["plan/_archive/", "ravintio-north-star/tests/", "node_modules/", ".git/", "src/ravintio-north-star/tests/"];
const SCOPE_SKIP_FILES = new Set(["CLAUDE.md", "AGENTS.md"]);

function inScope(rel) {
  const p = rel.split(path.sep).join("/");
  if (!p.endsWith(".md")) return false;
  if (SCOPE_SKIP_FILES.has(p)) return false;
  if (SCOPE_SKIP.some((s) => p.startsWith(s))) return false;
  if (!p.includes("/")) return true;
  return SCOPE_ROOTS.some((r) => p.startsWith(r));
}

function baselineOf(cwd, rel) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(cwd, BASELINE), "utf8"));
    return data?.files?.[rel] ?? {};
  } catch {
    return {};
  }
}

async function main() {
  let input;
  try {
    input = JSON.parse(await readStdin());
  } catch {
    return;
  }

  const cwd = input?.cwd ?? process.cwd();
  const file = input?.tool_input?.file_path;
  if (typeof file !== "string" || file === "") return;

  // Resolve symlinks so a link or linked folder cannot point the hook outside cwd.
  let realCwd;
  let realAbs;
  try {
    realCwd = fs.realpathSync(cwd);
    realAbs = fs.realpathSync(path.resolve(cwd, file));
  } catch {
    return;
  }
  const rel = path.relative(realCwd, realAbs).split(path.sep).join("/");
  if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel) || !rel.endsWith(".md")) return;
  if (!inScope(rel)) return;

  let text;
  try {
    text = fs.readFileSync(realAbs, "utf8");
  } catch {
    return;
  }

  const found = checkText(text);
  const counts = {};
  for (const b of found) counts[b.rule] = (counts[b.rule] ?? 0) + 1;

  const baseline = baselineOf(cwd, rel);
  const lines = [];
  let breachLines = 0;
  for (const rule of RULES) {
    const have = counts[rule] ?? 0;
    const allowed = baseline[rule] ?? 0;
    if (have <= allowed) continue;
    lines.push(`${rel}: ${rule} count ${have} is above the baseline ${allowed}`);
    for (const b of found.filter((x) => x.rule === rule)) {
      if (breachLines >= MAX_BREACH_LINES) break;
      lines.push(`${rel}:${b.line} ${rule}: ${b.detail}`);
      breachLines++;
    }
  }

  if (lines.length === 0) return;
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext: "Prose check after write:\n" + lines.join("\n"),
      },
    }) + "\n",
  );
}

main().catch(() => {});
