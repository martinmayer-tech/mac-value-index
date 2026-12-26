// Parses Notebookcheck CPU and PC GPU pages for Geekbench 6 scores (ADR-0007).
//
// Each benchmark heading names the Geekbench version twice, for example
//   "Geekbench 6.7 - Geekbench 6.7.1 Single-Core"
// When a page lists several Geekbench 6 versions, the highest version wins.

import {readNotebookcheckBlocks} from './notebookcheck-blocks.js';
import type {NotebookcheckBlock} from './notebookcheck-blocks.js';

const CPU_SINGLE = /\bGeekbench 6(?:\.\d+)*\b.*\bSingle-Core\b/;
const CPU_MULTI = /\bGeekbench 6(?:\.\d+)*\b.*\bMulti-Core\b/;
const GPU_OPENCL = /\bGeekbench 6(?:\.\d+)*\b.*\bGPU OpenCL\b/;

const VERSION = /\bGeekbench (6(?:\.\d+)*)\b/;

/** The version of the second heading part, as numbers: "6.7.1" gives [6, 7, 1]. */
function version(heading: string): number[] {
  const part = heading.split(' - ')[1] ?? heading;
  return (VERSION.exec(part)?.[1] ?? '0').split('.').map(Number);
}

function compareVersions(a: number[], b: number[]): number {
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }
  return 0;
}

/** The block with the matching heading and the highest Geekbench 6 version. */
function newest(
  blocks: readonly NotebookcheckBlock[],
  pattern: RegExp,
): NotebookcheckBlock | undefined {
  let best: NotebookcheckBlock | undefined;
  for (const block of blocks) {
    if (!pattern.test(block.heading)) {
      continue;
    }
    if (
      best === undefined ||
      compareVersions(version(block.heading), version(best.heading)) > 0
    ) {
      best = block;
    }
  }
  return best;
}

export interface NotebookcheckCpu {
  readonly name: string | null;
  readonly singleCore: number | null;
  readonly multiCore: number | null;
  /** The benchmark heading the scores were read from. */
  readonly benchmark: string | null;
}

export interface NotebookcheckPcGpu {
  readonly name: string | null;
  readonly openCl: number | null;
  /** The benchmark heading the score was read from. */
  readonly benchmark: string | null;
}

export function parseNotebookcheckCpu(html: string): NotebookcheckCpu {
  const {name, blocks} = readNotebookcheckBlocks(html);
  const single = newest(blocks, CPU_SINGLE);
  const multi = newest(blocks, CPU_MULTI);
  return {
    name,
    singleCore: single?.avg ?? null,
    multiCore: multi?.avg ?? null,
    benchmark: single?.heading ?? multi?.heading ?? null,
  };
}

export function parseNotebookcheckPcGpu(html: string): NotebookcheckPcGpu {
  const {name, blocks} = readNotebookcheckBlocks(html);
  const opencl = newest(blocks, GPU_OPENCL);
  return {
    name,
    openCl: opencl?.avg ?? null,
    benchmark: opencl?.heading ?? null,
  };
}
