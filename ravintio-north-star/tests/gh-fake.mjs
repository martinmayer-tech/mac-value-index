// A fake `gh` for script tests (feature 0000030). Tests set RAVINTIO_GH to the
// program this module writes. The fake serves responses from a JSON file:
//   { "<api path>": [response, ...] }
// Each call takes the next response for its path and keeps the last one.
// A response is { "json": ... } to print, or { "exit": n } to fail.
// The fake appends each api path to calls.log beside the file, and each full
// argument list as one JSON line to args.log (feature 0000036).
import { writeFileSync, mkdtempSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const PROGRAM = `#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const file = process.env.FAKE_GH_FILE;
const args = process.argv.slice(2);
if (args[0] !== "api") { process.stderr.write("fake gh: only api\\n"); process.exit(4); }
const p = args[args.length - 1];
fs.appendFileSync(path.join(path.dirname(file), "calls.log"), p + "\\n");
fs.appendFileSync(path.join(path.dirname(file), "args.log"), JSON.stringify(args) + "\\n");
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const list = data[p];
if (!list || list.length === 0) { process.stderr.write("fake gh: no response for " + p + "\\n"); process.exit(4); }
const r = list.length > 1 ? list.shift() : list[0];
fs.writeFileSync(file, JSON.stringify(data));
if (r.exit) { process.stderr.write("fake gh: failed\\n"); process.exit(r.exit); }
process.stdout.write(JSON.stringify(r.json));
`;

// Returns { env, dir } for a fake gh with the given responses.
export function fakeGh(responses) {
  const dir = mkdtempSync(join(tmpdir(), "gh-fake-"));
  const program = join(dir, "gh");
  writeFileSync(program, PROGRAM);
  chmodSync(program, 0o755);
  const file = join(dir, "responses.json");
  writeFileSync(file, JSON.stringify(responses));
  writeFileSync(join(dir, "calls.log"), "");
  writeFileSync(join(dir, "args.log"), "");
  return { dir, env: { ...process.env, RAVINTIO_GH: program, FAKE_GH_FILE: file } };
}
