#!/usr/bin/env node
// Prints the baseline command for P0, P2, and P3 (0000634, ADR-0365).
//
// Usage: node baseline-command.mjs [--file path]
//   --file  the manifest to read. Default product.yml in the current folder.
//
// If the manifest holds a `baselineCommand` key, the script prints its value and
// exits 0. If the file or the key is absent, it prints one line to stderr and
// exits 3, so the caller asks the human for the command. A blank value, or a value over 1000 characters, prints one line
// to stderr and exits 1. The script prints the value and runs nothing.

import fs from 'node:fs';

const MAX = 1000;

function fail(message) {
  process.stderr.write(`baseline-command: ${message}\n`);
  process.exit(1);
}

const args = process.argv.slice(2);
let file = 'product.yml';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--file' && i + 1 < args.length) file = args[++i];
  else { process.stderr.write(`baseline-command: unknown argument ${args[i]}\n`); process.exit(2); }
}

let text = '';
try { text = fs.readFileSync(file, 'utf8'); } catch { /* an absent file means no key */ }

const match = text.match(/^baselineCommand:[ \t]*(.*)$/m);
if (!match) {
  process.stderr.write(`baseline-command: no baselineCommand key in ${file}\n`);
  process.exit(3);
}

let value = match[1].replace(/\r$/, '').trim();
const quoted = value.match(/^"(.*)"\s*(#.*)?$/) || value.match(/^'(.*)'\s*(#.*)?$/);
if (quoted) value = quoted[1];
else value = value.replace(/\s+#.*$/, '').trim();

if (value === '') fail('baselineCommand holds a blank value');
if (value.length > MAX) fail(`baselineCommand is over ${MAX} characters`);
console.log(value);
