#!/usr/bin/env node
// Checks governed living docs against their manifests (0000644, ADR-0378, ADR-0380).
//
// Usage:
//   node docs-check.mjs check [--files f...] [--staged]
//   node docs-check.mjs ship --base <ref>
//   node docs-check.mjs init
//   Add --root <dir> to work in another folder. The default is the current folder.
//
// check  Fails a doc with no manifest, an invalid manifest, or a breach. With --files
//        or --staged it checks the content of those docs only.
// ship   Fails a doc that an update_when glob triggers and the branch leaves unchanged.
//        Fails a rewrite, a deletion, or a rename of an ADR of the base.
// init   Writes the schema, the README, and a starter manifest for each doc that has
//        none. It never overwrites a manifest.
// Exit codes: 0 = ok, 1 = a breach, 2 = bad usage or input.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

import {
  ADR_DIR, ADR_MANIFEST_REL, README_REL, SCHEMA_REL, TYPES,
  checkDocument, countWords, globToRegex, headingsOf, longestList, manifestRelFor, parseManifest, stripFrontmatter,
} from "../hooks/enforcement/docs-rules.mjs";

function fail(message) {
  process.stderr.write(`docs-check: ${message}\n`);
  process.exit(2);
}

function git(root, args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 });
}

// Repo-relative files under a folder. Links are listed and never followed.
function walk(root, rel) {
  let entries;
  try {
    entries = fs.readdirSync(path.join(root, rel), { withFileTypes: true });
  } catch {
    return [];
  }
  return entries
    .filter((e) => e.name !== ".DS_Store")
    .flatMap((e) => (e.isDirectory() ? walk(root, `${rel}/${e.name}`) : [`${rel}/${e.name}`]))
    .sort();
}

const docFiles = (root) => walk(root, "docs").filter((f) => manifestRelFor(f) !== null);

const isMarkdown = (rel) => /\.md$/i.test(rel);

// The staged text of a file, or null when the index lacks it.
function readIndex(root, rel) {
  try {
    return git(root, ["show", `:${rel}`]);
  } catch {
    return null;
  }
}

// The text of a regular file, or null. A link is never read.
function read(root, rel) {
  try {
    const full = path.join(root, rel);
    return fs.lstatSync(full).isFile() ? fs.readFileSync(full, "utf8") : null;
  } catch {
    return null;
  }
}

const docOfManifest = (rel) => (rel === ADR_MANIFEST_REL ? ADR_DIR : `docs/${rel.slice("docs/manifest/".length, -".yml".length)}`);

function loadManifests(root, textOf = read) {
  return walk(root, "docs/manifest")
    .filter((f) => f.endsWith(".yml"))
    .map((rel) => {
      const doc = docOfManifest(rel);
      const text = textOf(root, rel);
      const { value, errors } = parseManifest(text ?? "");
      if (value.doc && value.doc !== doc) errors.push(`doc must be ${doc}`);
      return { rel, doc, value, errors };
    });
}

function enabled(root) {
  if (fs.existsSync(path.join(root, SCHEMA_REL))) return true;
  console.log(`docs-check: not enabled, because ${SCHEMA_REL} is absent`);
  return false;
}

function runCheck(root, opts) {
  if (!enabled(root)) return 0;
  // Accept any form of a path, such as ./docs/a.md or an absolute path.
  let only = opts.files?.map((f) => path.relative(root, path.resolve(root, f)).split(path.sep).join("/"));
  // A staged check reads what the commit holds.
  const textOf = opts.staged ? (r, rel) => readIndex(r, rel) ?? read(r, rel) : read;
  if (opts.staged) {
    try {
      only = git(root, ["diff", "--cached", "--name-only", "--no-renames", "-z"]).split("\0").filter(Boolean);
    } catch {
      fail("could not read the staged files");
    }
  }
  const manifests = loadManifests(root, textOf);
  const byRel = new Map(manifests.map((m) => [m.rel, m]));
  const readme = read(root, README_REL) ?? "";
  const lines = [];
  let breaches = 0;
  let warnings = 0;
  const report = (m, text) => {
    if (m?.value.mode === "starter" && !m.errors.length) {
      warnings++;
      lines.push(`warning ${text}`);
    } else {
      breaches++;
      lines.push(text);
    }
  };
  for (const m of manifests) {
    for (const e of m.errors) report(m, `${m.rel} invalid-manifest: ${e}`);
    // The ADR folder may not exist until the first decision.
    if (m.doc !== ADR_DIR && !fs.existsSync(path.join(root, m.doc))) report(null, `${m.rel} manifest-without-doc: ${m.doc} is absent`);
    else if (fs.existsSync(path.join(root, m.doc)) && !readme.includes(`\`${m.doc}\``)) {
      report(null, `${README_REL} readme-missing-doc: list \`${m.doc}\``);
    }
  }
  // A staged manifest rechecks the doc that it governs.
  const files = docFiles(root).filter((f) => !only || only.includes(f) || only.includes(manifestRelFor(f)));
  for (const file of files) {
    const rel = manifestRelFor(file);
    const m = byRel.get(rel);
    if (!m) {
      report(null, `${file} missing-manifest: add ${rel}`);
      continue;
    }
    if (m.errors.length || !isMarkdown(file)) continue;
    const text = textOf(root, file);
    if (text === null) {
      report(null, `${file} not-a-file: a doc must be a regular file`);
      continue;
    }
    for (const b of checkDocument(text, m.value)) report(m, `${file}:${b.line} ${b.rule}: ${b.detail}`);
  }
  for (const line of lines) console.log(line);
  const tail = warnings ? `, ${warnings} warning(s) from starter manifests` : "";
  if (breaches) {
    console.log(`docs-check: ${breaches} breach(es)${tail}`);
    return 1;
  }
  console.log(`docs-check: ok (${files.length} files)${tail}`);
  return 0;
}

// An ADR keeps its original text. Frontmatter may change, and later text sits
// under a Revision heading.
function appendOnly(before, after) {
  const body = (t) => stripFrontmatter(t.replace(/\r\n/g, "\n")).trimEnd();
  const old = body(before);
  const now = body(after);
  if (!now.startsWith(old)) return false;
  const added = now.slice(old.length);
  return added === "" || /^\n\s*## Revision\b/.test(added);
}

function runShip(root, opts) {
  if (!opts.base) fail("ship needs --base <ref>");
  if (opts.base.startsWith("-")) fail("the base ref must not start with a dash");
  let mergeBase;
  let changes;
  try {
    mergeBase = git(root, ["merge-base", opts.base, "HEAD"]).trim();
    // Rename detection is off, so a rename reads as a deletion and an addition.
    // The diff reads commits, so an uncommitted edit changes nothing.
    const fields = git(root, ["diff", "--no-renames", "--name-status", "-z", mergeBase, "HEAD", "--"]).split("\0");
    changes = [];
    for (let i = 0; i + 1 < fields.length; i += 2) changes.push({ status: fields[i], file: fields[i + 1] });
  } catch {
    fail(`could not diff against ${opts.base}`);
  }
  if (changes.some((c) => c.file === SCHEMA_REL && c.status === "D")) {
    console.log(`${SCHEMA_REL} schema-removed: the branch turns the doc rules off`);
    return 1;
  }
  if (!enabled(root)) return 0;
  let bad = 0;
  let triggered = 0;
  const manifests = loadManifests(root);
  for (const m of manifests) {
    if (m.errors.length) {
      bad++;
      console.log(`${m.rel} invalid-manifest: ${m.errors[0]}`);
      continue;
    }
    const inDoc = (f) => (m.doc.endsWith("/") ? f.startsWith(m.doc) : f === m.doc);
    const globs = m.value.update_when.map(globToRegex);
    const causes = changes.map((c) => c.file).filter((f) => !inDoc(f) && globs.some((g) => g.test(f)));
    if (!causes.length) continue;
    triggered++;
    const updated = changes.some((c) => c.status !== "D" && inDoc(c.file));
    if (!updated) bad++;
    const more = causes.length > 1 ? ` and ${causes.length - 1} more` : "";
    console.log(`docs-check: ${m.doc} ${updated ? "updated" : "NOT updated"}, triggered by ${causes[0]}${more}`);
  }
  if (!triggered) console.log("docs-check: no doc is triggered");
  for (const { status, file } of changes) {
    if (!file.startsWith(ADR_DIR) || !isMarkdown(file) || status === "A") continue;
    let before;
    try {
      before = git(root, ["show", `${mergeBase}:${file}`]);
    } catch {
      continue; // not in the base
    }
    // A type change, such as a file that becomes a link, is a rewrite.
    const after = status === "D" ? null : git(root, ["show", `HEAD:${file}`]);
    if (after === null) {
      bad++;
      console.log(`${file} adr-removed: an ADR is never deleted or renamed`);
    } else if (status === "T" || !appendOnly(before, after)) {
      bad++;
      console.log(`${file} adr-rewritten: keep the original text and add a "## Revision" section`);
    }
  }
  if (bad) {
    console.log(`docs-check: ${bad} ship breach(es)`);
    return 1;
  }
  console.log("docs-check: ship ok");
  return 0;
}

const SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "Living doc manifest",
  type: "object",
  additionalProperties: false,
  required: ["doc", "type", "scope", "out_of_scope", "sections", "limits", "owner", "update_when"],
  properties: {
    doc: { type: "string", description: "The path of the doc that the manifest governs" },
    type: { enum: TYPES },
    scope: { type: "string", description: "One sentence that says what the doc covers" },
    out_of_scope: { type: "array", items: { type: "string" }, description: "Topics the doc must not hold, and where each belongs" },
    sections: { type: "array", items: { type: "string" }, description: "The only headings below the title, in order" },
    limits: {
      type: "object",
      additionalProperties: false,
      required: ["words", "list_items"],
      properties: { words: { type: "integer", minimum: 1 }, list_items: { type: "integer", minimum: 1 } },
    },
    owner: { type: "string", description: "The step or skill that keeps the doc current" },
    update_when: { type: "array", items: { type: "string" }, description: "Path globs. A matching change requires a doc update." },
    mode: { enum: ["starter"], description: "Breaches are warnings until you remove this key" },
  },
};

const README_HEAD = `# Doc manifests

Each file under \`docs/\` has one manifest in this folder. The manifest fixes the scope and rules of the doc.
Read the manifest before you edit a doc. \`manifest.schema.json\` describes each field.
A manifest with \`mode: starter\` reports breaches as warnings. Rewrite the doc, then remove that key.

## Docs

`;

function starter(doc, text) {
  const adr = doc === ADR_DIR;
  const list = (key, items) => (items.length ? `${key}:\n${items.map((i) => `  - ${JSON.stringify(i)}\n`).join("")}` : `${key}: []\n`);
  const markdown = !adr && isMarkdown(doc);
  return [
    `doc: ${doc}\n`,
    `type: ${adr ? "decision record" : "reference"}\n`,
    `scope: ${adr ? "Each file records one decision." : "Write one sentence that says what this doc covers."}\n`,
    list("out_of_scope", adr ? ["The current state of the system belongs in the other docs."] : ["History and plans belong in plan/."]),
    list("sections", markdown ? headingsOf(text) : []),
    "limits:\n",
    `  words: ${Math.max(500, markdown ? Math.ceil(countWords(text) * 1.2) : 0)}\n`,
    `  list_items: ${Math.max(10, markdown ? longestList(text) : 0)}\n`,
    "owner: ravintio-ship\n",
    "update_when: []\n",
    adr ? "" : "mode: starter\n",
  ].join("");
}

// Writes a file that does not exist yet. Returns false when the path is taken.
function create(root, rel, content) {
  // Walk the folders one at a time, so init never writes through a link.
  const parts = rel.split("/").slice(0, -1);
  for (let i = 1; i <= parts.length; i++) {
    const dir = path.join(root, ...parts.slice(0, i));
    try {
      fs.mkdirSync(dir);
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
    if (!fs.lstatSync(dir).isDirectory()) fail(`${parts.slice(0, i).join("/")} is a link or a file, so init stops`);
  }
  try {
    fs.writeFileSync(path.join(root, rel), content, { flag: "wx" });
    return true;
  } catch (e) {
    if (e.code === "EEXIST") return false;
    throw e;
  }
}

function runInit(root) {
  for (const dir of ["docs", "docs/manifest"]) {
    let stat = null;
    try {
      stat = fs.lstatSync(path.join(root, dir));
    } catch {
      continue;
    }
    if (!stat.isDirectory()) fail(`${dir} is a link or a file, so init writes nothing`);
  }
  create(root, SCHEMA_REL, `${JSON.stringify(SCHEMA, null, 2)}\n`);
  const docs = new Map([[ADR_MANIFEST_REL, ADR_DIR]]);
  for (const file of docFiles(root)) {
    const rel = manifestRelFor(file);
    if (rel !== ADR_MANIFEST_REL) docs.set(rel, file);
  }
  let written = 0;
  for (const [rel, doc] of docs) {
    if (create(root, rel, starter(doc, doc === ADR_DIR ? "" : read(root, doc) ?? ""))) written++;
  }
  create(root, README_REL, README_HEAD);
  const readme = read(root, README_REL);
  if (readme !== null) {
    const missing = loadManifests(root)
      .filter((m) => fs.existsSync(path.join(root, m.doc)) && !readme.includes(`\`${m.doc}\``))
      .map((m) => `- \`${m.doc}\`\n`);
    if (missing.length) fs.appendFileSync(path.join(root, README_REL), missing.join(""));
  }
  console.log(`docs-check: init wrote ${written} manifest(s)`);
  return 0;
}

function parseArgs(argv) {
  const opts = { files: null, staged: false, base: null, root: process.cwd() };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--staged") opts.staged = true;
    else if (a === "--base") opts.base = argv[++i] ?? fail("--base needs a ref");
    else if (a === "--root") opts.root = path.resolve(argv[++i] ?? fail("--root needs a folder"));
    else if (a === "--files") {
      opts.files = [];
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) opts.files.push(argv[++i]);
    } else fail(`unknown option ${a}`);
  }
  return opts;
}

const [command, ...rest] = process.argv.slice(2);
const run = { check: runCheck, ship: runShip, init: runInit }[command];
if (!run) fail("usage: docs-check.mjs check|ship|init [options]");
const opts = parseArgs(rest);
process.exitCode = run(opts.root, opts);
