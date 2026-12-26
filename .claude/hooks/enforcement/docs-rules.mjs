// Rules for governed living docs (0000644, ADR-0378). gate-write.mjs and
// scripts/docs-check.mjs share this module.
//
// A manifest sits at docs/manifest/{path under docs}.yml. docs/manifest/adr.yml
// governs the whole docs/adr/ folder. The rules are on only in a repo that holds
// docs/manifest/manifest.schema.json.

export const SCHEMA_REL = "docs/manifest/manifest.schema.json";
export const README_REL = "docs/manifest/README.md";
export const ADR_DIR = "docs/adr/";
export const ADR_MANIFEST_REL = "docs/manifest/adr.yml";
export const TYPES = ["tutorial", "how-to", "reference", "explanation", "decision record"];

const SCALARS = ["doc", "type", "scope", "owner", "mode"];
const LISTS = ["out_of_scope", "sections", "update_when"];
const LIMITS = ["words", "list_items"];
const MAX_WILDCARDS = 4;
const REQUIRED = ["doc", "type", "scope", "out_of_scope", "sections", "limits", "owner", "update_when"];

/** The manifest path for a repo-relative doc path, or null when the path needs none. */
export function manifestRelFor(rel) {
  const lower = rel.toLowerCase();
  // The manifest folder exemption matches case, so a look-alike folder still needs a manifest.
  if (!lower.startsWith("docs/") || rel.startsWith("docs/manifest/")) return null;
  if (/(^|\/)\.(gitkeep|ds_store)$/.test(lower)) return null; // folder markers hold no text
  if (lower.startsWith(ADR_DIR)) return ADR_MANIFEST_REL;
  return `docs/manifest/${rel.slice(5)}.yml`;
}

function scalar(raw) {
  const v = raw.trim();
  if (v.startsWith('"')) {
    const parsed = JSON.parse(v);
    if (typeof parsed !== "string") throw new Error("not a string");
    return parsed;
  }
  if (v.startsWith("'")) {
    if (v.length < 2 || !v.endsWith("'")) throw new Error("unclosed quote");
    return v.slice(1, -1);
  }
  if (/^[&*!|>{[%@`]/.test(v)) throw new Error("unsupported YAML syntax");
  return v;
}

/** Parses the strict YAML subset. Returns { value, errors }. */
export function parseManifest(text) {
  const value = Object.create(null);
  const errors = [];
  let open = null; // the key whose indented block is being read
  text.split(/\r?\n/).forEach((line, i) => {
    const at = `line ${i + 1}`;
    if (!line.trim() || line.trimStart().startsWith("#")) return;
    try {
      let m;
      if ((m = line.match(/^ {2}- +(.*)$/)) && LISTS.includes(open)) {
        value[open].push(scalar(m[1]));
      } else if ((m = line.match(/^ {2}([a-z_]+): +(\d{1,7})\s*$/)) && open === "limits") {
        if (!LIMITS.includes(m[1])) throw new Error(`unknown limit ${m[1]}`);
        value.limits[m[1]] = Number(m[2]);
      } else if ((m = line.match(/^([a-z_]+):(?: +(.*))?$/))) {
        const [, key, rest = ""] = m;
        if (![...SCALARS, ...LISTS, "limits"].includes(key)) throw new Error(`unknown key ${key}`);
        if (key in value) throw new Error(`${key} appears twice`);
        open = null;
        if (LISTS.includes(key)) {
          value[key] = [];
          if (rest.trim() === "") open = key;
          else if (rest.trim() !== "[]") throw new Error(`${key} needs a list`);
        } else if (key === "limits") {
          if (rest.trim() !== "") throw new Error("limits needs a map");
          value.limits = {};
          open = key;
        } else {
          value[key] = scalar(rest);
          if (!value[key]) throw new Error(`${key} is empty`);
        }
      } else {
        throw new Error("unsupported YAML syntax");
      }
    } catch (e) {
      errors.push(`${at}: ${e.message}`);
    }
  });
  for (const key of REQUIRED) if (!(key in value)) errors.push(`missing ${key}`);
  if (value.type && !TYPES.includes(value.type)) errors.push(`type must be one of: ${TYPES.join(", ")}`);
  if (value.limits) for (const key of LIMITS) if (!(value.limits[key] > 0)) errors.push(`missing limits.${key}`);
  if (value.mode && value.mode !== "starter") errors.push("mode must be starter");
  // Each wildcard multiplies the work of a failed match.
  if (value.update_when?.some((g) => (g.match(/\*+/g)?.length ?? 0) > MAX_WILDCARDS)) {
    errors.push(`update_when holds a glob with too many wildcards, limit ${MAX_WILDCARDS}`);
    value.update_when = [];
  }
  return { value, errors };
}

/** A path glob: `**` spans folders, `*` stays in one. */
export function globToRegex(glob) {
  const body = glob
    .split(/(\*\*\/|\*\*|\*)/)
    .map((part) => {
      if (part === "**/") return "(?:.*/)?";
      if (part === "**") return ".*";
      if (part === "*") return "[^/]*";
      return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
  return new RegExp(`^${body}$`);
}

export function stripFrontmatter(text) {
  const m = text.match(/^﻿?---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/);
  return m ? text.slice(m[0].length) : text.replace(/^﻿/, "");
}

const ADR_ROW = /^\[ADR-\d{1,7}\]\((?:[^()\s]*\/)?adr\/[^()\s]+\)$/;
const LIST_ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;

// Drops a closing run of # signs. A loop avoids a backtracking pattern.
function headingText(raw) {
  const text = raw.trim();
  let end = text.length;
  while (end > 0 && text[end - 1] === "#") end--;
  return end === 0 || /\s/.test(text[end - 1]) ? text.slice(0, end).trimEnd() : text;
}

// Splits a doc into blocks: heading, para, item, and cell. Each holds its first
// line number. Frontmatter, fenced code, and HTML comments hold literal text.
function blocksOf(text) {
  const body = stripFrontmatter(text);
  const offset = text.split("\n").length - body.split("\n").length;
  const visible = body.replace(/<!--[\s\S]*?(-->|$)/g, (c) => c.replace(/[^\n]/g, ""));
  const blocks = [];
  const lists = [];
  let open = null;
  let fence = null;
  let stack = []; // open lists, by indent
  const endLists = () => {
    lists.push(...stack);
    stack = [];
  };
  visible.split(/\r?\n/).forEach((line, i) => {
    const n = i + 1 + offset;
    const mark = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length) fence = null;
      return;
    }
    if (mark) {
      fence = mark[1];
      open = null;
      return;
    }
    if (!line.trim()) {
      open = null;
      return;
    }
    let m;
    if ((m = line.match(/^(#{1,6})\s(.*)$/))) {
      endLists();
      blocks.push({ kind: "heading", level: m[1].length, line: n, text: headingText(m[2]) });
      open = null;
    } else if (/^\s*\|/.test(line)) {
      endLists();
      open = null;
      if (/^[\s|:-]+$/.test(line)) return;
      const cells = line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim());
      // A row that starts with an ADR link quotes that record, so its words only count.
      const quoted = ADR_ROW.test(cells[0]);
      for (const cell of cells) blocks.push({ kind: "cell", line: n, text: cell, quoted });
    } else if ((m = line.match(LIST_ITEM))) {
      const indent = m[1].length;
      while (stack.length && stack.at(-1).indent > indent) lists.push(stack.pop());
      if (!stack.length || stack.at(-1).indent < indent) stack.push({ indent, line: n, count: 0 });
      stack.at(-1).count++;
      open = { kind: "item", ordered: /\d/.test(m[2]), line: n, text: m[3] };
      blocks.push(open);
    } else if (open) {
      open.text += `\n${line.trim()}`;
    } else {
      if (!/^\s/.test(line)) endLists();
      open = { kind: "para", line: n, text: line.trim().replace(/^>\s?/, "") };
      blocks.push(open);
    }
  });
  endLists();
  return { blocks, lists };
}

// Replaces literal values with one placeholder word. A link into adr/ holds an
// ADR title, which is an append-only record.
function clean(text) {
  return text
    .replace(/(`+)[\s\S]*?\1/g, "CODE")
    .replace(/!?\[((?:[^\[\]]|\[[^\]]*\])*)\]\(([^()\s]*(?:\([^()]*\))?)[^)]*\)/g, (_, label, target) =>
      /(^|\/)adr\//.test(target) ? "LINK" : label)
    .replace(/<?\bhttps?:\/\/[^\s>)]*[^\s>).,]>?/g, "LINK")
    .replace(/[*_]{1,3}(?=\S)|(?<=\S)[*_]{1,3}/g, "");
}

const MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*";
const HISTORY = [
  /last updated:/i,
  /\b\d{4}-\d{2}-\d{2}\b/,
  new RegExp(`\\b\\d{1,2} ${MONTH} \\d{4}\\b`),
  new RegExp(`\\b${MONTH} \\d{1,2}, \\d{4}\\b`),
  /(?<![\d.])v?\d+\.\d+\.\d+(?![\d]|\.\d)/,
  /\b000\d{4}\b/,
];
const CHANGE_WORD = /\b(previously|no longer|new|changed|since|will)\b/i;

const IRREGULAR = "written|rewritten|set|run|read|held|kept|sent|built|rebuilt|made|done|given|taken|found|shown|" +
  "known|chosen|broken|put|cut|split|left|lost|met|paid|said|sold|told|thrown|drawn|driven|hidden|bound|" +
  "brought|bought|caught|taught|thought|seen|begun|got|gotten|hit|shut|spent|stood|understood|overwritten";
const NOT_PARTICIPLES = new Set(["need", "red", "bed", "feed", "speed", "seed", "embed", "shed", "hundred",
  "sacred", "indeed", "proceed", "exceed", "succeed", "bleed", "breed", "unused", "kindred", "naked", "wicked"]);
const PASSIVE = new RegExp(
  `\\b(?:am|is|are|was|were|be|been|being)\\s+(?:(?:not|also|never|always|only|then|still|\\w+ly)\\s+)?(\\w+ed|${IRREGULAR})\\b`, "gi");

function passiveIn(sentence) {
  for (const m of sentence.matchAll(PASSIVE)) if (!NOT_PARTICIPLES.has(m[1].toLowerCase())) return m[0];
  return null;
}

const wordsIn = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentencesOf = (s) => s.split(/(?<=[.!?])["')\]]*\s+(?=["'(\[]*[A-Z0-9])/).filter((x) => x.trim());
const short = (s) => (s.length > 60 ? `${s.slice(0, 57)}...` : s);

/** The headings below the title, in order, as a manifest lists them. */
export function headingsOf(text) {
  return blocksOf(text).blocks.filter((b) => b.kind === "heading" && b.level > 1).map((b) => b.text);
}

export function countWords(text) {
  return blocksOf(text).blocks.reduce((n, b) => n + wordsIn(clean(b.text)), 0);
}

export function longestList(text) {
  return blocksOf(text).lists.reduce((n, l) => Math.max(n, l.count), 0);
}

/** Breaches of one Markdown doc against its manifest: [{ line, rule, detail }]. */
export function checkDocument(text, manifest) {
  if (manifest.type === "decision record") return [];
  const found = [];
  const add = (line, rule, detail) => found.push({ line, rule, detail });
  const { blocks, lists } = blocksOf(text);
  let next = 0; // the position in sections that the next heading may start at
  let total = 0;
  for (const block of blocks) {
    const cleaned = clean(block.text);
    total += wordsIn(cleaned);
    if (block.quoted) continue;
    const lineAt = (re) => {
      const k = block.text.split("\n").findIndex((l) => re.test(clean(l)));
      return block.line + Math.max(k, 0);
    };
    if (block.kind === "heading" && block.level > 1) {
      const at = manifest.sections.indexOf(block.text, next);
      if (at >= 0) next = at + 1;
      else if (manifest.sections.includes(block.text)) add(block.line, "heading-order", `"${block.text}" is out of order`);
      else add(block.line, "heading-not-listed", `the manifest does not list "${block.text}"`);
    }
    for (const re of HISTORY) {
      const m = cleaned.match(re);
      if (m) {
        add(lineAt(re), "history-marker", `"${m[0]}"`);
        break;
      }
    }
    const change = cleaned.match(CHANGE_WORD);
    if (change) add(lineAt(CHANGE_WORD), "change-word", `"${change[0]}"`);
    if (block.kind === "heading") continue;
    const limit = block.kind === "item" && block.ordered ? 20 : 25;
    for (const sentence of sentencesOf(cleaned.replace(/\s+/g, " "))) {
      const n = wordsIn(sentence);
      if (n > limit) add(block.line, "sentence-too-long", `${n} words, limit ${limit}: "${short(sentence)}"`);
      const passive = passiveIn(sentence);
      if (passive) add(block.line, "passive-voice", `"${passive}"`);
    }
  }
  if (total > manifest.limits.words) add(1, "words-over-limit", `${total} words, limit ${manifest.limits.words}`);
  for (const list of lists) {
    if (list.count > manifest.limits.list_items) {
      add(list.line, "list-over-limit", `${list.count} items, limit ${manifest.limits.list_items}`);
    }
  }
  return found.sort((a, b) => a.line - b.line);
}
