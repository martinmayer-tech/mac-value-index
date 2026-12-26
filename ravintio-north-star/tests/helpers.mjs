// Shared helpers for the pack tests. Node built-ins only.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const PACK = join(dirname(fileURLToPath(import.meta.url)), "..");

// True when root holds the pack's own product.yml. A repo that imports the pack
// has another id or no product.yml (ADR-0064).
export function isSourceRepo(root) {
  const file = join(root, "product.yml");
  return existsSync(file) && /^id:\s*"?ravintio-north-star"?\s*$/m.test(readFileSync(file, "utf8"));
}

// Tests that read the source repo's docs, product.yml, or workflow pass this as
// their options, so they skip in a repo that imports the pack.
export const SOURCE_REPO = isSourceRepo(join(PACK, ".."));
export const SOURCE_ONLY = { skip: SOURCE_REPO ? false : "reads a file of the pack's source repo" };

// Runs a hook script with a JSON payload on stdin.
export function runHook(script, payload, opts = {}) {
  return spawnSync(process.execPath, [join(PACK, script)], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    cwd: opts.cwd,
    env: { ...process.env, ...(opts.env ?? {}) },
  });
}

// Runs a pack script with arguments.
export function runScript(script, args, opts = {}) {
  return spawnSync(process.execPath, [join(PACK, script), ...args], {
    encoding: "utf8",
    cwd: opts.cwd,
    env: { ...process.env, ...(opts.env ?? {}) },
  });
}

// Makes a temp folder and returns it with a cleanup function.
export function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), "rns-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
