// Runs the research workflow's "Open a pull request" step with stub git and
// gh commands, so the failure message is tested as it will run in Actions.

import {execFile} from 'node:child_process';
import {chmod, mkdir, mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {promisify} from 'node:util';

import {describe, expect, it} from 'vitest';
import {parse} from 'yaml';
import {z} from 'zod';

const run = promisify(execFile);
const WORKFLOW = path.join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  '..',
  '.github',
  'workflows',
  'research.yml',
);

const workflowSchema = z.looseObject({
  jobs: z.looseObject({
    research: z.looseObject({
      steps: z.array(
        z.looseObject({
          name: z.string().optional(),
          run: z.string().optional(),
        }),
      ),
    }),
  }),
});

const execErrorSchema = z.looseObject({code: z.number(), stdout: z.string()});

async function prStepScript(): Promise<string> {
  const workflow = workflowSchema.parse(
    parse(await readFile(WORKFLOW, 'utf8')),
  );
  const step = workflow.jobs.research.steps.find(
    candidate => candidate.name === 'Open a pull request',
  );
  if (step?.run === undefined) {
    throw new Error('research.yml has no "Open a pull request" step');
  }
  return step.run;
}

interface StepResult {
  readonly code: number;
  readonly stdout: string;
  readonly summary: string;
}

async function runStep(prCreateExit: number): Promise<StepResult> {
  const dir = await mkdtemp(path.join(tmpdir(), 'research-step-'));
  const bin = path.join(dir, 'bin');
  await mkdir(bin);
  await writeFile(path.join(bin, 'git'), '#!/bin/sh\nexit 0\n');
  await writeFile(
    path.join(bin, 'gh'),
    `#!/bin/sh\ncase "$1 $2" in\n  "pr view") exit 1 ;;\n  "pr create") exit ${prCreateExit} ;;\nesac\nexit 0\n`,
  );
  await chmod(path.join(bin, 'git'), 0o755);
  await chmod(path.join(bin, 'gh'), 0o755);
  const summary = path.join(dir, 'summary.md');
  await writeFile(summary, '');
  const script = path.join(dir, 'step.sh');
  await writeFile(script, `set -e\n${await prStepScript()}`);
  const env = {
    PATH: `${bin}:${process.env['PATH'] ?? ''}`,
    DATE: '2027-01-04',
    EXIT_CODE: '0',
    RUNNER_TEMP: dir,
    GITHUB_STEP_SUMMARY: summary,
    GITHUB_SERVER_URL: 'https://github.com',
    GITHUB_REPOSITORY: 'owner/repo',
  };
  try {
    const {stdout} = await run('bash', [script], {env});
    return {code: 0, stdout, summary: await readFile(summary, 'utf8')};
  } catch (error) {
    const failed = execErrorSchema.parse(error);
    return {
      code: failed.code,
      stdout: failed.stdout,
      summary: await readFile(summary, 'utf8'),
    };
  }
}

describe('req-001-research-failure-message: the weekly pull request step', () => {
  it('AC-1: names the setting and links the branch when the pull request fails', async () => {
    const result = await runStep(1);
    expect(result.code).toBe(1);
    expect(result.stdout).toContain(
      '::error::Could not open the pull request. An admin can turn on Settings > Actions > General > Allow GitHub Actions to create and approve pull requests.',
    );
    const compare =
      'https://github.com/owner/repo/compare/main...research/2027-01-04?expand=1';
    expect(result.stdout).toContain(compare);
    expect(result.summary).toContain(`[Open the pull request](${compare})`);
  });

  it('AC-2: exits 0 with no error when the pull request opens', async () => {
    const result = await runStep(0);
    expect(result.code).toBe(0);
    expect(result.stdout).not.toContain('::error::');
    expect(result.summary).toBe('');
  });
});
