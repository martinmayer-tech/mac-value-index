// Parses EveryMac.com model pages for chip specifications and Geekbench 6
// CPU scores.
//
// EveryMac publishes, for every Mac model, "an independently calculated
// average of user provided results as submitted to the Geekbench website".
// That gives one consistent source of Geekbench 6 single-core and
// multi-core figures for every Apple silicon chip, old and new. Its GPU
// (Metal) fields are empty, so Metal scores are entered by hand instead.
// robots.txt allows these pages.

import {load} from 'cheerio';

import {canonicalChipFamily, normaliseText} from '../collect/parse.js';

export const EVERYMAC_ORIGIN = 'https://everymac.com';

/** Index pages that list every model of each Mac family. */
export const EVERYMAC_INDEXES: readonly string[] = [
  '/systems/apple/mac_mini/index-macmini.html',
  '/systems/apple/mac-studio/index-macstudio.html',
  '/systems/apple/imac/index-imac.html',
  '/systems/apple/macbook-air/index-macbook-air.html',
  '/systems/apple/macbook_pro/index-macbookpro.html',
  '/systems/apple/mac_pro/index-macpro.html',
];

/** Paths of Apple silicon model pages linked from an index page. */
export function parseEveryMacIndex(html: string): readonly string[] {
  const paths = new Set<string>();
  for (const match of html.matchAll(
    /href="(\/systems\/apple\/[^"]*\/specs\/[^"]*-m\d[^"]*\.html)"/g,
  )) {
    if (match[1] !== undefined) {
      paths.add(match[1]);
    }
  }
  return [...paths].sort();
}

export interface EveryMacModel {
  readonly url: string;
  /** The model as EveryMac names it, for example 'Mac mini'. */
  readonly model: string;
  readonly year: number | null;
  readonly chipFamily: string;
  readonly cpuCores: number;
  readonly gpuCores: number;
  readonly performanceCores: number | null;
  readonly efficiencyCores: number | null;
  /** The sentence the split was read from. */
  readonly coreSplitText: string | null;
  readonly singleCore: number | null;
  readonly multiCore: number | null;
  readonly memoryBandwidthGbPerSec: number | null;
  readonly bandwidthText: string | null;
  readonly maxMemoryGb: number | null;
}

const UNITS: readonly string[] = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS: readonly string[] = ['', '', 'twenty', 'thirty', 'forty'];

/** "12", "twelve" or "twenty four" as a number; NaN when not a number. */
export function cardinal(text: string): number {
  const value = text.trim().toLowerCase();
  if (/^\d+$/.test(value)) {
    return Number(value);
  }
  const [first = '', second] = value.split(/[ -]/);
  const unit = UNITS.indexOf(first);
  if (unit >= 0 && second === undefined) {
    return unit;
  }
  const tens = TENS.indexOf(first);
  const rest = second === undefined ? 0 : UNITS.indexOf(second);
  return tens >= 2 && rest >= 0 && rest < 10 ? tens * 10 + rest : Number.NaN;
}

/** Page text as a list of non-empty lines, one per text node. */
function lines(html: string): readonly string[] {
  const $ = load(html);
  $('script, style, noscript').remove();
  const result: string[] = [];
  $('body *')
    .contents()
    .each((_index, node) => {
      // nodeType 3 is a text node.
      if (node.nodeType === 3 && 'data' in node) {
        const value = normaliseText(node.data);
        if (value !== '') {
          result.push(value);
        }
      }
    });
  return result;
}

/** The line after a label line, such as "Geekbench 6 (SC):". */
function valueAfter(
  textLines: readonly string[],
  label: string,
): string | null {
  const index = textLines.findIndex(line => line === label);
  return index < 0 ? null : (textLines[index + 1] ?? null);
}

/**
 * The leading whole number of a value such as "2419", "35,894*" or
 * "3791 (3277 GB 7)". The bracketed figure is a Geekbench 7 score and is
 * deliberately ignored: one Geekbench version is used throughout.
 */
function integer(value: string | null): number | null {
  const match = /^([\d,]+)\*?(?:\s*\([^)]*\))?$/.exec((value ?? '').trim());
  return match?.[1] === undefined ? null : Number(match[1].replace(/,/g, ''));
}

const TITLE =
  /^(.*?)\s+"(M\d+(?:\s+(?:Pro|Max|Ultra))?)"\s+(\d+)\s+CPU\/(\d+)\s+GPU\b.*?\((?:[^()]*\([^()]*\))*[^()]*?\b(20\d{2})\b/i;

/** Reads one EveryMac model page. Returns null when it is not Apple silicon. */
export function parseEveryMacPage(
  html: string,
  url: string,
): EveryMacModel | null {
  const $ = load(html);
  const title = normaliseText(
    $('title')
      .text()
      .replace(/&quot;/g, '"'),
  );
  const match = TITLE.exec(title);
  const chipFamily = canonicalChipFamily(match?.[2] ?? '');
  if (match === null || chipFamily === null) {
    return null;
  }
  const [, model = '', , cpu = '', gpu = '', year] = match;
  const cpuCores = Number(cpu);
  const textLines = lines(html);
  const text = textLines.join(' ');

  // "with ten cores (8 performance cores, 2 efficiency cores)" or, for
  // newer chips, "(6 super cores, 12 performance cores)".
  const split = /\(([^()]*\bcores?\b[^()]*)\)/i.exec(
    text.slice(Math.max(0, text.indexOf('processor (SoC)'))),
  );
  let performanceCores: number | null = null;
  let efficiencyCores: number | null = null;
  let coreSplitText: string | null = null;
  if (split?.[1] !== undefined) {
    const inside = split[1];
    const count = (kind: string): number =>
      [
        ...inside.matchAll(
          new RegExp(
            `(\\d+|[a-z]+(?:[ -][a-z]+)?)\\s+"?${kind}"?\\s+cores?`,
            'gi',
          ),
        ),
      ].reduce((sum, item) => sum + cardinal(item[1] ?? ''), 0);
    const fast = count('super') + count('performance');
    const efficient = count('efficiency');
    if (
      fast > 0 &&
      Number.isFinite(fast + efficient) &&
      fast + efficient === cpuCores
    ) {
      performanceCores = fast;
      efficiencyCores = efficient;
      coreSplitText = split[0];
    }
  }

  // Apple's stated memory bandwidth, quoted in the model description.
  const bandwidths = new Map<number, string>();
  for (const item of text.matchAll(
    /([\d.]+)\s*(GB|TB)\/s of (?:unified )?memory bandwidth/gi,
  )) {
    const value =
      Number(item[1]) * ((item[2] ?? '').toUpperCase() === 'TB' ? 1000 : 1);
    bandwidths.set(value, item[0]);
  }
  const [onlyBandwidth] = bandwidths;

  const maxMemory = /^(\d+)\s*(GB|TB)/i.exec(
    valueAfter(textLines, 'Maximum RAM:') ?? '',
  );
  return {
    url,
    model: model.trim(),
    year: year === undefined ? null : Number(year),
    chipFamily,
    cpuCores,
    gpuCores: Number(gpu),
    performanceCores,
    efficiencyCores,
    coreSplitText,
    singleCore: integer(valueAfter(textLines, 'Geekbench 6 (SC):')),
    multiCore: integer(valueAfter(textLines, 'Geekbench 6 (MC):')),
    memoryBandwidthGbPerSec:
      bandwidths.size === 1 && onlyBandwidth !== undefined
        ? onlyBandwidth[0]
        : null,
    bandwidthText:
      bandwidths.size === 1 && onlyBandwidth !== undefined
        ? onlyBandwidth[1]
        : null,
    maxMemoryGb:
      maxMemory?.[1] === undefined
        ? null
        : Number(maxMemory[1]) *
          ((maxMemory[2] ?? '').toUpperCase() === 'TB' ? 1000 : 1),
  };
}
