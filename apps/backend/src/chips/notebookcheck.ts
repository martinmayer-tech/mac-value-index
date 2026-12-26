// Parses Notebookcheck GPU pages for Geekbench 6 Metal and OpenCL scores.
//
// Geekbench does not allow automated collection, and EveryMac does not
// publish GPU scores. Notebookcheck publishes, for every Apple GPU variant,
// the Geekbench 6 "GPU Metal" results of the machines it has tested, with
// their minimum, average and maximum. The average is used. robots.txt
// allows these pages.
//
// Each benchmark block on a GPU page has a heading such as
//   "Geekbench 6.7 - Geekbench 6.7.1 GPU Metal"
// and a form whose hidden data block holds the figures, for example
//   {"fullname":"Apple M4 Pro 20-Core GPU","min_value":"113258",
//    "avg_value":"113768","max_value":"114278",...}

import {load} from 'cheerio';
import {z} from 'zod';

import {canonicalChipFamily, normaliseText} from '../collect/parse.js';

export const NOTEBOOKCHECK_ORIGIN = 'https://www.notebookcheck.net';

/** The GPU benchmark list, including desktop GPUs such as the Ultra chips. */
export const NOTEBOOKCHECK_LIST_URL = `${NOTEBOOKCHECK_ORIGIN}/Mobile-Graphics-Cards-Benchmark-List.844.0.html?deskornote=2`;

/** Links to Apple M-series GPU pages in the benchmark list. */
export function parseNotebookcheckList(html: string): readonly string[] {
  const urls = new Set<string>();
  for (const match of html.matchAll(
    /href="(https:\/\/www\.notebookcheck\.net\/Apple-M\d[^"]*GPU[^"]*Benchmarks-and-Specs\.\d+\.0\.html)"/g,
  )) {
    if (match[1] !== undefined) {
      urls.add(match[1]);
    }
  }
  return [...urls].sort();
}

const dataSchema = z.looseObject({
  fullname: z.string(),
  min_value: z.string(),
  avg_value: z.string(),
  max_value: z.string(),
});

export interface NotebookcheckGpu {
  readonly url: string;
  /** The GPU as Notebookcheck names it, for example "Apple M1 Max 32-Core GPU". */
  readonly name: string;
  readonly chipFamily: string;
  readonly gpuCores: number;
  /** Geekbench 6 Metal average; null when the page has no such result. */
  readonly metal: number | null;
  readonly metalMin: number | null;
  readonly metalMax: number | null;
  /** The benchmark heading the figure was read from. */
  readonly benchmark: string | null;
  /** Geekbench 6 OpenCL average; null when the page has no such result (ADR-0010). */
  readonly openCl: number | null;
  readonly openClMin: number | null;
  readonly openClMax: number | null;
  readonly openClBenchmark: string | null;
}

const NAME = /^Apple\s+(M\d+(?:\s+(?:Pro|Max|Ultra))?)\s+(\d+)-Core\s+GPU$/i;

function whole(value: string): number | null {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

/** Reads one GPU page. Returns null when it is not an Apple M-series GPU. */
export function parseNotebookcheckGpu(
  html: string,
  url: string,
): NotebookcheckGpu | null {
  const $ = load(html);

  // Benchmark headings, keyed by benchmark id ("s2922" in "b967_s2922").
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

  // Every benchmark's data block, with the benchmark heading it belongs to.
  const blocks: {heading: string; data: z.infer<typeof dataSchema>}[] = [];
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
    if (id !== undefined && data.success) {
      blocks.push({heading: headings.get(id) ?? '', data: data.data});
    }
  }
  const name =
    blocks[0] === undefined ? null : normaliseText(blocks[0].data.fullname);
  // Geekbench 6 only: Geekbench 7 results sit beside them on newer pages.
  const metalBlock = blocks.find(
    block =>
      /\bGeekbench 6[\d.]*\b.*\bGPU Metal\b/i.test(block.heading) &&
      !/Geekbench 7/i.test(block.heading),
  );
  const metal: Pick<
    NotebookcheckGpu,
    'metal' | 'metalMin' | 'metalMax' | 'benchmark'
  > =
    metalBlock === undefined
      ? {metal: null, metalMin: null, metalMax: null, benchmark: null}
      : {
          metal: whole(metalBlock.data.avg_value),
          metalMin: whole(metalBlock.data.min_value),
          metalMax: whole(metalBlock.data.max_value),
          benchmark: metalBlock.heading,
        };

  const openClBlock = blocks.find(
    block =>
      /\bGeekbench 6[\d.]*\b.*\bGPU OpenCL\b/i.test(block.heading) &&
      !/Geekbench 7/i.test(block.heading),
  );
  const openCl: Pick<
    NotebookcheckGpu,
    'openCl' | 'openClMin' | 'openClMax' | 'openClBenchmark'
  > =
    openClBlock === undefined
      ? {openCl: null, openClMin: null, openClMax: null, openClBenchmark: null}
      : {
          openCl: whole(openClBlock.data.avg_value),
          openClMin: whole(openClBlock.data.min_value),
          openClMax: whole(openClBlock.data.max_value),
          openClBenchmark: openClBlock.heading,
        };

  const match = NAME.exec(name ?? '');
  const chipFamily = canonicalChipFamily(match?.[1] ?? '');
  if (name === null || match?.[2] === undefined || chipFamily === null) {
    return null;
  }
  const gpuCores = Number(match[2]);
  // Cross-check the core count with the specification table.
  const pipelines = /^(\d+)/.exec(
    normaliseText(
      $('td.caption')
        .filter((_index, element) => $(element).text().trim() === 'Pipelines')
        .first()
        .next()
        .text(),
    ),
  )?.[1];
  if (pipelines !== undefined && Number(pipelines) !== gpuCores) {
    return null;
  }
  return {url, name, chipFamily, gpuCores, ...metal, ...openCl};
}
