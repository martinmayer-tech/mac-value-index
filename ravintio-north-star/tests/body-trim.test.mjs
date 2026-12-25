// req-001-body-trim: the skill bodies and the boot template stay under a size cap.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";

const BODY_CAP = 62100;
const BOOT_CAP = 4100;

test("req-001-body-trim: the skill bodies stay under the cap", () => {
  const dir = join(PACK, "skills");
  const total = readdirSync(dir)
    .map((s) => join(dir, s, "SKILL.md"))
    .filter((f) => existsSync(f))
    .reduce((n, f) => n + readFileSync(f, "utf8").length, 0);
  assert.ok(total <= BODY_CAP, `bodies hold ${total} characters, cap ${BODY_CAP}`);
});

test("req-001-body-trim: the boot template stays under the cap", () => {
  const n = readFileSync(join(PACK, "templates/standard-boot.md"), "utf8").length;
  assert.ok(n <= BOOT_CAP, `boot template holds ${n} characters, cap ${BOOT_CAP}`);
});
