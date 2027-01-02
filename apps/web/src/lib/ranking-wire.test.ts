import {describe, expect, it} from 'vitest';

import {
  buildRankingData,
  decodeRankingData,
  encodeRankingData,
} from './ranking-data.js';
import {fixtureHistory, fixtureResults} from './test-fixture.js';

describe('ranking wire format (ADR-0024)', () => {
  it('round-trips every row and shrinks the figures', async () => {
    const data = buildRankingData(
      await fixtureResults(),
      await fixtureHistory(),
    );
    const wire = encodeRankingData(data);
    expect(wire.rows.every(row => typeof row.figures === 'string')).toBe(true);
    expect(decodeRankingData(wire)).toEqual(data);
    const packed = JSON.stringify(wire.rows.map(row => row.figures)).length;
    const plain = JSON.stringify(data.rows.map(row => row.figures)).length;
    expect(packed).toBeLessThan(plain / 3);
  });
});
