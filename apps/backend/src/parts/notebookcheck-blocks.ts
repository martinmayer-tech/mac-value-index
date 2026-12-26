// Reads the benchmark blocks of a Notebookcheck part page (ADR-0007).
//
// Shared by the CPU and PC GPU part parsers. The block-reading approach is the
// same as chips/notebookcheck.ts: a heading per benchmark id, and a data form
// per benchmark whose hidden JSON holds the figures.

import {load} from 'cheerio';
import {z} from 'zod';

import {normaliseText} from '../collect/parse.js';

const dataSchema = z.looseObject({
  fullname: z.string(),
  min_value: z.string(),
  avg_value: z.string(),
  max_value: z.string(),
});

export interface NotebookcheckBlock {
  readonly heading: string;
  readonly avg: number | null;
  readonly min: number | null;
  readonly max: number | null;
}

export interface NotebookcheckBlocks {
  /** The part name as Notebookcheck writes it, from the first data block. */
  readonly name: string | null;
  readonly blocks: readonly NotebookcheckBlock[];
}

function figure(value: string): number | null {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

/** Reads every benchmark block on a part page, in page order. */
export function readNotebookcheckBlocks(html: string): NotebookcheckBlocks {
  const $ = load(html);

  // Benchmark headings, keyed by benchmark id ("2370" in "b768_s2370").
  const headings = new Map<string, string>();
  $('div.gpubench_div').each((_index, element) => {
    const id = /\bb\d+_s(\d+)\b/.exec($(element).attr('class') ?? '')?.[1];
    const heading = normaliseText(
      $(element).find('.gpubench_benchmark').first().text(),
    );
    if (id !== undefined && heading !== '') {
      headings.set(id, heading);
    }
  });

  let name: string | null = null;
  const blocks: NotebookcheckBlock[] = [];
  for (const element of $('form.gpusingle_sform').toArray()) {
    const id = /get_benchmark_chart\('\d+','\d+','(\d+)'\)/.exec(
      $(element).attr('onsubmit') ?? '',
    )?.[1];
    let raw: unknown;
    try {
      raw = JSON.parse(
        $(element).find('span[id^="get_benchmark_chart_data_"]').text(),
      );
    } catch {
      continue;
    }
    const data = dataSchema.safeParse(raw);
    if (id === undefined || !data.success) {
      continue;
    }
    name ??= normaliseText(data.data.fullname) || null;
    blocks.push({
      heading: headings.get(id) ?? '',
      avg: figure(data.data.avg_value),
      min: figure(data.data.min_value),
      max: figure(data.data.max_value),
    });
  }
  return {name, blocks};
}
