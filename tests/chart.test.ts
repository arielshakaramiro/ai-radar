import { describe, expect, it } from 'vitest';
import { latestValues } from '@/lib/chart';
import type { Series } from '@/lib/types';

describe('latestValues', () => {
  it('returns the last number each series has, skipping gaps', () => {
    const data: Series[] = [{ date: '2026-01-01', a: 5, b: 9 }, { date: '2026-01-08', a: 7 }];
    expect(latestValues(data, ['a', 'b', 'c'])).toEqual({ a: 7, b: 9, c: null });
  });
});
