import {describe, expect, it} from 'vitest';

import {fixture} from '../collect/test-helpers.js';

import {
  parseNotebookcheckCpu,
  parseNotebookcheckPcGpu,
} from './notebookcheck-parts.js';

describe('req-002-notebookcheck-part-parser: notebookcheck part parser', () => {
  it('AC-1: CPU page returns the Geekbench 6.7.1 single-core and multi-core averages', async () => {
    const html = await fixture(
      'notebookcheck-parts/intel-core-ultra-7-155h.html',
    );

    expect(parseNotebookcheckCpu(html)).toEqual({
      name: 'Intel Core Ultra 7 155H',
      singleCore: 2377,
      multiCore: 12275,
      benchmark: 'Geekbench 6.7 - Geekbench 6.7.1 Single-Core',
    });
  });

  it('AC-2: GPU page returns the Geekbench 6.7.1 OpenCL average, not Vulkan', async () => {
    const html = await fixture(
      'notebookcheck-parts/nvidia-geforce-rtx-4060-laptop.html',
    );

    const part = parseNotebookcheckPcGpu(html);

    expect(part.name).toBe('NVIDIA GeForce RTX 4060 Laptop GPU');
    expect(part.openCl).toBe(92316);
    expect(part.benchmark).toContain('GPU OpenCL');
  });

  it('AC-3: a page with no Geekbench 6 block has null scores and still reads the name', async () => {
    const cpuHtml = (
      await fixture('notebookcheck-parts/intel-core-ultra-7-155h.html')
    ).replaceAll('Geekbench 6', 'Geekbench 9');

    expect(parseNotebookcheckCpu(cpuHtml)).toEqual({
      name: 'Intel Core Ultra 7 155H',
      singleCore: null,
      multiCore: null,
      benchmark: null,
    });

    const gpuFromCpuPage = parseNotebookcheckPcGpu(cpuHtml);
    expect(gpuFromCpuPage.name).toBe('Intel Core Ultra 7 155H');
    expect(gpuFromCpuPage.openCl).toBeNull();
    expect(gpuFromCpuPage.benchmark).toBeNull();
  });
});
