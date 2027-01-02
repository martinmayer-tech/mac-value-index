import {beforeAll, describe, expect, it} from 'vitest';

import {buildRankingData} from './ranking-data.js';
import type {RankingData, RankingRow} from './ranking-data.js';
import {newPriceIndex, savingFor} from './saving.js';
import type {NewPriceIndex} from './saving.js';
import {fixtureResults} from './test-fixture.js';

// Apple refurbished MacBook Air 15-inch 16GB 512GB at £1,269. The same
// configuration sells new at Apple UK for £1,499 in the same snapshot.
const TWIN = '2523bdf66f2f5832';

let data: RankingData;
let index: NewPriceIndex;

beforeAll(async () => {
  data = buildRankingData(await fixtureResults());
  index = newPriceIndex(data.rows);
});

function row(id: string): RankingRow {
  const found = data.rows.find(candidate => candidate.id === id);
  if (found === undefined) throw new Error(`no row ${id}`);
  return found;
}

describe('req-001-saving: saving against new', () => {
  it('AC-1: uses the same-snapshot new twin first', () => {
    const saving = savingFor(row(TWIN), index);
    expect(saving).toEqual({
      referenceGbp: 1499,
      source: 'new-listing',
      savingGbp: 230,
      savingPercent: (230 / 1499) * 100,
    });
  });

  it('AC-2: falls back to the stated original price, else gives nothing', () => {
    const refurbished = data.rows.find(
      candidate =>
        candidate.condition !== 'new' && savingFor(candidate, index) === null,
    );
    if (refurbished === undefined)
      throw new Error('no refurbished row without a twin');
    expect(
      savingFor({...refurbished, rrpGbp: refurbished.priceGbp + 300}, index),
    ).toMatchObject({source: 'stated-original', savingGbp: 300});
    expect(savingFor({...refurbished, rrpGbp: null}, index)).toBeNull();
    const fresh = data.rows.find(candidate => candidate.condition === 'new');
    if (fresh === undefined) throw new Error('no new row');
    expect(savingFor(fresh, index)).toBeNull();
  });
});
